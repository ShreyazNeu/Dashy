import {taskDay} from '../calendar/reschedule'
import {localSchedule} from '../calendar/schedule'
import {createContext,useContext,useMemo} from 'react'
import {all,belongs,unassigned,checkAssignment} from './areas'
import {customValues} from './fields'
import {db,writeCore} from '../../lib/db'
import {useLiveQuery} from 'dexie-react-hooks'
import {InvalidEstimate,validMinutes,type Task} from './model'
import {day,dateOf} from '../../lib/date'
export const TaskContext=createContext<{allTasks?:Task[];areaTasks?:Task[]}>({})
export function useTaskData(areaId=all){
  const allTasks=useLiveQuery(()=>db.tasks.orderBy('createdAt').reverse().toArray())
  return useMemo(()=>({
    allTasks,
    areaTasks:areaId===all?allTasks:allTasks?.filter(t=>belongs(t,areaId))
  }),[allTasks,areaId])
}
export const useAllTasks=()=>useContext(TaskContext).allTasks
export const useTasks=()=>useContext(TaskContext).areaTasks
export class ScheduleChangedError extends Error {}
export class TaskUnavailableError extends Error {}
export class TaskConflictError extends Error {}
export class TaskAssignmentChangedError extends Error {}
export function taskDueInput(iso?:string){
  if(!iso)return ''
  const local=new Date(iso)
  return day(local)+'T'+local.toTimeString().slice(0,5)
}
function shouldWrite(before:unknown,current:unknown,next:unknown){
  const base=JSON.stringify(before)
  const saved=JSON.stringify(current)
  const draft=JSON.stringify(next)
  if(draft===base||draft===saved)return false
  if(base!==saved)throw new TaskConflictError()
  return true
}

function changedFields(original:Task,live:Task,fields:Partial<Task>){
  // Compare the editor's defaults, so untouched legacy fields stay absent.
  const defaults={priority:'Normal',color:'#6ce6bc',pinned:false,tags:[],steps:[]}
  const before={...defaults,...original}
  const current={...defaults,...live}
  const patch:Partial<Task>={}
  for(const key of Object.keys(fields) as (keyof Task)[]){
    if(shouldWrite(before[key],current[key],fields[key]))Object.assign(patch,{[key]:fields[key]})
  }
  return patch
}

export async function saveTask(data:FormData,original?:Task){
  const due=String(data.get('due')??'').replace(' ','T')
  // The minute-only control cannot represent stored seconds or distinguish a DST fold.
  // Leave an unchanged date outside the patch, including a newer date set by another tab.
  const [date,time='']=due.split('T')
  const dueChange=!original||due!==taskDueInput(original.dueAt)
    ?localSchedule(date||String(data.get('plannedFor')||''),time)
    :{}
  const updatedAt=new Date().toISOString()
  const tags=[...new Set(String(data.get('tags')??'').split(',').map(t=>t.trim().replace(/^#/,'')).filter(Boolean))]
  const area=String(data.get('areaId')||unassigned)
  const stage=String(data.get('stageId')||'open')
  const areaId=area===unassigned?undefined:area
  const done=stage==='done'
  const customStage=stage!=='open'&&!done?stage:undefined
  const minutes=data.get('minutes')?Number(data.get('minutes')):undefined
  if(minutes!==undefined&&!validMinutes(minutes))throw new InvalidEstimate()
  const fields={
    category:String(data.get('category')??'').trim()||undefined,color:String(data.get('color')||original?.color||'#6ce6bc'),
    priority:(data.get('priority')||'Normal') as Task['priority'],minutes,
    pinned:data.has('pinned'),tags,steps:JSON.parse(String(data.get('steps')||'[]')) as Task['steps'],title:String(data.get('title')).trim(),notes:String(data.get('notes')).trim()||undefined,
  }
  const custom=customValues(data)
  // Draft intent is independent of concurrent updates to the same task.
  const areaChanged=data.get('taskAreaChanged')==='true'
  const stageChanged=data.get('taskStageChanged')==='true'
  const completionChanged=data.get('taskCompletionChanged')==='true'
  return writeCore(()=>db.transaction('rw',db.tasks,db.settings,async()=>{
    if(!original){
      await checkAssignment(areaId,customStage)
      return db.tasks.add({...fields,...dueChange,custom,updatedAt,id:crypto.randomUUID(),createdAt:updatedAt,
        areaId,stageId:customStage,completedAt:done?updatedAt:undefined})
    }
    const id=original.id
    const live=await db.tasks.get(id)
    if(!live)throw new TaskUnavailableError()
    if('dueAt' in dueChange&&(live.dueAt!==original?.dueAt||live.plannedFor!==original?.plannedFor)){
      throw new ScheduleChangedError()
    }
    await checkAssignment(areaId,customStage)
    const moved=areaChanged&&areaId!==live.areaId
    const nextArea=moved?areaId:live.areaId
    const assignment:Pick<Task,'areaId'|'stageId'|'completedAt'>={}
    if(moved)assignment.areaId=areaId
    if(stageChanged||moved){
      if(customStage&&nextArea!==areaId)throw new TaskAssignmentChangedError()
      if(!done||moved)assignment.stageId=customStage
    }
    if(completionChanged)assignment.completedAt=done?live.completedAt??updatedAt:undefined
    const patch=changedFields(original,live,fields)
    for(const [key,values] of Object.entries(custom)){
      if(!shouldWrite(original.custom?.[key]??[],live.custom?.[key]??[],values))continue
      patch.custom??={...live.custom}
      patch.custom[key]=values
    }
    await db.tasks.update(id,{...patch,...dueChange,...assignment,updatedAt})
    return id
  }))
}
export const deleteTask=(id:string)=>writeCore(()=>db.tasks.delete(id))
export function byDueDate(a:Task,b:Task){
  if(!a.dueAt)return b.dueAt?1:0
  if(!b.dueAt)return -1
  return Date.parse(a.dueAt)-Date.parse(b.dueAt)
}
export function toggleTask({id}:Pick<Task,'id'>){
  const updatedAt=new Date().toISOString()
  // Dexie runs this callback on the latest record in a read-write transaction.
  return writeCore(()=>db.tasks.update(id,task=>{
    task.completedAt=task.completedAt?undefined:updatedAt
    task.updatedAt=updatedAt
  }))
}
export function setTaskCompleted(id:string,completed:boolean){
  const updatedAt=new Date().toISOString()
  return writeCore(()=>db.tasks.update(id,task=>{
    if(!!task.completedAt===completed)return false
    task.completedAt=completed?updatedAt:undefined
    task.updatedAt=updatedAt
  }))
}
export function filterTasks(tasks:Task[],scope:string,today:string){
  return tasks.filter(t=>scope==='All tasks'||(scope==='Due today'?t.dueAt&&dateOf(t.dueAt)===today:
    scope==='Today'?taskDay(t)===today:
    t.completedAt?dateOf(t.completedAt)===today:(taskDay(t)??'')<=today))
}

export function setStepCompleted(id:string,stepId:string,done:boolean){
  return writeCore(()=>db.tasks.update(id,task=>{
    const step=task.steps?.find(item=>item.id===stepId)
    if(!step)throw new TaskConflictError()
    step.done=done
    task.updatedAt=new Date().toISOString()
  }))
}

export function patchTask(id:string,changes:Pick<Task,'pinned'>){
  return writeCore(()=>db.tasks.update(id,{...changes,updatedAt:new Date().toISOString()}))
}
export function categoriesOf(items:{category?:string}[]){
  return [...new Set(items.flatMap(t=>t.category?[t.category]:[]))].sort()
}
