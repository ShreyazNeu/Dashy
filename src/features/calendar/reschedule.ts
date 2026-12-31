import {dateOf} from '../../lib/date'
import {db,writeCore} from '../../lib/db'
import type {Task} from '../tasks/model'
import {localClock,localSchedule,UnavailableTime} from './schedule'

export const taskDay=(task:Task)=>task.dueAt?dateOf(task.dueAt):task.plannedFor
export function inBacklog(task:Task,today:string){
  const scheduled=taskDay(task)
  return !task.completedAt&&(!scheduled||scheduled<today)
}

// Empty day clears the schedule. An empty clock is a day commitment without a deadline.
export async function reschedule(task:Task,target:string,clock:string){
  const unchanged=(taskDay(task)??'')===target&&(task.dueAt?localClock(task.dueAt):'')===clock
  try{
    const schedule=localSchedule(target,clock)
    const saved=await writeCore(()=>db.transaction('rw',db.tasks,async()=>{
      const live=await db.tasks.get(task.id)
      if(!live||live.dueAt!==task.dueAt||live.plannedFor!==task.plannedFor)return false
      // Preserve imported seconds and the repeated hour when nothing changed.
      if(unchanged)return true
      return !!await db.tasks.update(task.id,{
        ...schedule,
        updatedAt:new Date().toISOString(),
      })
    }))
    if(!saved)return 'The task date changed elsewhere. Close this dialog and check the latest date.'
  }catch(error){
    return error instanceof UnavailableTime?error.message:'Could not save the schedule. Check available storage and try again.'
  }
}
