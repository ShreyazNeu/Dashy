import {TaskBatch} from './TaskBatch'
import {useTaskWrite} from './useTaskWrite'
import {taskDay,inBacklog} from '../calendar/reschedule'
import {usePreferences} from '../settings/preferences'
import {useLayoutEffect,useRef,useState} from 'react'
import {Trash2,CalendarClock,CalendarDays,CalendarRange,Check,CheckCheck,Circle,Clock,Inbox,ListChecks,ListFilter,Pin,PinOff,Plus,RotateCcw,SlidersHorizontal,Tag,Timer,TriangleAlert} from 'lucide-react'
import {Card} from '../../components/ui/card'
import {day} from '../../lib/date'
import {useToday} from '../../lib/useToday'
import {useWeek} from '../settings/week'
import {useAreas,moveTask,unassigned} from './areas'
import {TaskEditor} from './TaskEditor'
import {useFields} from './fields'
import {deleteTask,byDueDate,categoriesOf,filterTasks,patchTask,setStepCompleted,toggleTask,useTasks} from './queries'
import type {Task} from './model'
import {TaskChoice} from './TaskChoice'
import {TaskDateLink} from './TaskDateLink'

const stateOptions=[
  {value:'All states',label:'All states',icon:ListFilter},
  {value:'Open',label:'Open',icon:Circle,tone:'blue' as const},
  {value:'Completed',label:'Completed',icon:CheckCheck},
  {value:'Pinned',label:'Pinned',icon:Pin,tone:'rose' as const},
]
const sortOptions=[
  {value:'Newest',label:'Newest',icon:Clock},
  {value:'Due date',label:'Due date',icon:CalendarClock,tone:'blue' as const},
  {value:'Priority',label:'Priority',icon:TriangleAlert,tone:'rose' as const},
  {value:'Estimate',label:'Estimate',icon:Timer,tone:'gold' as const},
]
const rangeOptions=[
  {key:'All',label:'All',title:'All tasks',icon:ListChecks},
  {key:'Today',label:'Today',title:'Planned for today',icon:CalendarDays},
  {key:'Week',label:'Week',title:'Due this workweek',icon:CalendarRange},
  {key:'Backlog',label:'Backlog',title:'Open unscheduled and overdue tasks',icon:Inbox},
  {key:'Someday',label:'Someday',title:'No due date',icon:Inbox},
]

const order={High:0,Normal:1,Low:2}
function Row({task:t,categories,fields,inspect,openCalendar,firstId,active,remove}:{active:boolean;remove:(task:Task)=>void;firstId?:string;openCalendar?:(day:string)=>void;fields:ReturnType<typeof useFields>;task:Task;categories:string[];inspect?:(id:string)=>void}){
  const {write,feedback}=useTaskWrite()
  const {areas}=useAreas()
  const area=areas.find(a=>a.id===(t.areaId??unassigned))??areas[1]
  const prefs=usePreferences()
  const values=fields.filter(f=>prefs.fieldDisplay==='Show'&&f.visible&&t.custom?.[f.id]?.length)
  const scheduled=t.dueAt??t.plannedFor
  const steps=t.steps??[]
  const priority=t.priority==='Normal'?undefined:t.priority
  const tags=prefs.tagDisplay==='Show'?(t.tags??[]):[]
  return <div className="task-row" id={firstId} data-active={active}>
    <div className="item">
      <label className="task-row-title">
        <input type="checkbox" className="task-row-check" aria-label={t.title} checked={!!t.completedAt} onChange={()=>write(toggleTask(t))}/>
        <Check className="task-row-mark" size={12} strokeWidth={3} aria-hidden="true"/>
        <span>{t.title}</span>
      </label>
      <button className="pin" aria-label={(t.pinned?'Unpin ':'Pin ')+t.title} aria-pressed={!!t.pinned}
        onClick={()=>write(patchTask(t.id,{pinned:!t.pinned}))}>{t.pinned?<PinOff size={15}/>:<Pin size={15}/>}</button>
      <TaskEditor task={t} categories={categories}/>
      <button type="button" className="danger row-delete" aria-label={'Delete '+t.title} onClick={()=>remove(t)}><Trash2 size={16}/></button>
    </div>
    {feedback}
    {!!(t.category||scheduled||priority||t.minutes)&&<div className="task-row-meta">
      {t.category&&<span className="chip" title={t.category} style={{'--category-color':t.color} as React.CSSProperties}>{t.category}</span>}
      {scheduled&&(openCalendar?<TaskDateLink title={t.title} dueAt={scheduled} openCalendar={openCalendar}/>:
        <small className="task-date-label"><CalendarDays size={13} aria-hidden="true"/>
          <time dateTime={scheduled}>{!t.dueAt?t.plannedFor:new Date(t.dueAt).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})}</time></small>)}
      {priority&&<small className="task-row-pill" data-priority={priority}>{priority}</small>}
      {!!t.minutes&&<small className="task-row-pill"><Timer size={13} aria-hidden="true"/>{t.minutes}m</small>}
    </div>}
    {inspect&&<div className="row-actions"><small>{area.name}</small>
      <select aria-label={'Stage for '+t.title} value={t.completedAt?'done':t.stageId??'open'} onChange={e=>write(moveTask(t,e.target.value))}>
        <option value="open">Open</option>{area.stages.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}<option value="done">Done</option>
      </select>
      <button aria-controls="task-detail" onClick={()=>inspect(t.id)}>View details</button>
    </div>}
    {!!(tags.length||values.length)&&<div className="metadata">
      {tags.map(tag=><small key={tag}>#{tag}</small>)}
      {values.map(f=><small key={f.id}>{f.name} · {t.custom?.[f.id].join(', ')}</small>)}
    </div>}
    {!!(steps.length||t.notes)&&<details>
      <summary>{steps.length?steps.filter(s=>s.done).length+' / '+steps.length+' steps':''}{steps.length&&t.notes?' · ':''}{t.notes?'Notes':''}</summary>
      {steps.map(s=><label key={s.id} className="inline-check"><input type="checkbox" checked={s.done}
        onChange={()=>write(setStepCompleted(t.id,s.id,!s.done))}/>{s.title}</label>)}
      <p className="whitespace-pre-wrap">{t.notes}</p>
    </details>}
  </div>
}
export function Tasks({compact=false,title='Tasks',inspect,openCalendar,selectedId,onVisible}:{selectedId?:string;onVisible?:(id:string)=>void;compact?:boolean;title?:string;inspect?:(id:string)=>void;openCalendar?:(day:string)=>void}){
  const tasks=useTasks()
  const fields=useFields()
  const today=useToday()
  const week=useWeek(today)
  const prefs=usePreferences()
  const [selected,select]=useState('')
  const range=selected||(compact?prefs.taskView:'All')
  const [status,show]=useState('All states')
  const [filter,setFilter]=useState('')
  const [chosen,setSort]=useState('')
  const sort=chosen||prefs.sort
  const [options,toggle]=useState(false)
  const header=useRef<HTMLDivElement>(null)
  const allRange=useRef<HTMLButtonElement>(null)
  const categories=categoriesOf(tasks??[])
  const effectiveCategory=categories.includes(filter)?filter:''
  // Once a category disappears from loaded records, don't restore its stale selection later.
  if(tasks&&filter&&!effectiveCategory)setFilter('')
  const filterCount=Number(!!effectiveCategory)+Number(status!=='All states')+Number(sort!==prefs.sort)
  const list=(range==='Today'?filterTasks(tasks??[],'Today',day(today)):tasks??[]).filter(t=>
    (range!=='Week'||week.includes(taskDay(t)??''))&&(range!=='Someday'||!taskDay(t))&&
    (range!=='Backlog'||inBacklog(t,day(today)))&&
    (!effectiveCategory||t.category===effectiveCategory)&&(status==='All states'||(status==='Open'?!t.completedAt:status==='Pinned'?t.pinned:!!t.completedAt)))
  if(sort==='Newest')list.sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt))
  if(sort==='Priority')list.sort((a,b)=>order[a.priority??'Normal']-order[b.priority??'Normal'])
  if(sort==='Due date')list.sort(byDueDate)
  if(sort==='Estimate')list.sort((a,b)=>(a.minutes??Infinity)-(b.minutes??Infinity))
  const [pending,remove]=useState<Task>()
  const [deleting,setDeleting]=useState(false)
  const [deleteError,reportDelete]=useState('')
  const confirmation=useRef<HTMLDialogElement>(null)
  const listTitle=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{if(pending)confirmation.current?.showModal()},[pending])
  async function confirmDelete(){
    if(!pending||deleting)return
    setDeleting(true)
    try{
      await deleteTask(pending.id)
      confirmation.current?.close()
      listTitle.current?.focus()
    }catch{reportDelete('Could not delete the task. Try again.')}
    finally{setDeleting(false)}
  }
  const visibleId=list.find(t=>t.id===selectedId)?.id??list[0]?.id??''
  const loaded=tasks!==undefined
  useLayoutEffect(()=>{if(loaded)onVisible?.(visibleId)},[visibleId,onVisible,loaded])
  const filtered=!!effectiveCategory||status!=='All states'
  const EmptyIcon=tasks?.length?ListFilter:Inbox
  return <Card className="tasks" tabIndex={-1} ref={listTitle}>
    <div ref={header} className="bar"><h2><ListChecks size={17}/>{title}</h2><TaskEditor categories={categories} defaultPlan={range==='Today'?day(today):undefined}/></div>
    <div className="tabs" role="group" aria-label="Task date range">
      {rangeOptions.map(({key,label,title,icon:Icon})=><button key={key} type="button" aria-pressed={range===key}
        ref={key==='All'?allRange:undefined} title={title} onClick={()=>select(key)}><Icon size={14} aria-hidden="true"/>{label}</button>)}
      <button type="button" className="ml-auto" aria-description="Filter and sort" aria-expanded={options} onClick={()=>toggle(!options)}>
        <SlidersHorizontal size={15} aria-hidden="true"/>
        <span>Filters</span>
        {!!filterCount&&<span className="task-filter-count" aria-hidden="true">{filterCount}</span>}
      </button>
    </div>
    {options&&<div className="task-filter-panel" role="group" aria-label="Task filters">
      <TaskChoice label="Status" value={status} options={stateOptions} onChange={show}/>
      <TaskChoice label="Category filter" value={effectiveCategory} options={[
        {value:'',label:'All categories',icon:Tag},...categories.map(c=>({value:c,label:c,icon:Tag,tone:'blue' as const}))
      ]} onChange={setFilter}/>
      <TaskChoice label="Sort by" value={sort} options={sortOptions} onChange={setSort}/>
      <button type="button" className="task-filter-reset" onClick={()=>{setFilter('');show('All states');setSort('')}}>
        <RotateCcw size={14} aria-hidden="true"/>Reset
      </button>
    </div>}

    <div className={compact?'scroll':''}>
      {!tasks?'Loading…':!list.length?<div className="task-list-empty" data-compact={compact}>
        <EmptyIcon size={19} className="task-list-empty-icon" aria-hidden="true"/>
        <div role="status">
          <h3>{tasks.length?'No matches in this view.':'No tasks yet.'}</h3>
          <p>{tasks.length
            ?(filtered?'Try clearing the filters to see tasks in this area.':'Try showing all dates to see tasks in this area.')
            :'A title is all you need to add your first task here.'}</p>
        </div>
        {tasks.length>0?<button type="button" className="task-list-empty-recover" onClick={()=>{
          allRange.current?.focus()
          select('All')
          setFilter('')
          show('All states')
        }}><RotateCcw size={14} aria-hidden="true"/>{filtered?'Clear filters':'Show all tasks'}</button>:
          <button type="button" className="add" onClick={()=>{
            const add=header.current?.querySelector<HTMLButtonElement>('button.add')
            add?.focus()
            add?.click()
          }}><Plus size={14} aria-hidden="true"/>Create a task</button>}
      </div>:
      <TaskBatch tasks={list} label={title} key={JSON.stringify([range,status,effectiveCategory,sort])}>
        {(t,firstId)=><Row remove={remove} active={t.id===selectedId} fields={fields} inspect={inspect} key={t.id} task={t} firstId={firstId} categories={categories} openCalendar={openCalendar}/>}
      </TaskBatch>}
    </div>
    {pending&&<dialog className="action-dialog" ref={confirmation} aria-label="Delete task" onCancel={e=>{if(deleting)e.preventDefault()}}
      onClose={()=>{remove(undefined);reportDelete('')}}>
      <h2>Delete “{pending.title}”?</h2>
      {!!pending.steps?.length&&<p>This also deletes its subtasks.</p>}
      {deleteError&&<p role="alert">{deleteError}</p>}
      <div className="bar">
        <button className="control" disabled={deleting} onClick={()=>confirmation.current?.close()}>Cancel</button>
        <button className="danger" disabled={deleting} onClick={()=>void confirmDelete()}>Delete task</button>
      </div>
    </dialog>}
  </Card>
}
