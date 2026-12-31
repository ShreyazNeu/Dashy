import {useRef,useState} from 'react'
import {day} from '../../lib/date'
import type {Task} from '../tasks/model'
import {ScheduleDialog} from './ScheduleDialog'
import {reschedule} from './reschedule'

// Own the dialog above filtered lists, since a successful move may remove its trigger.
export function useScheduler(today:Date,selected=day(today)){
  const [task,edit]=useState<Task>()
  const [message,announce]=useState('')
  const status=useRef<HTMLParagraphElement>(null)
  const tomorrow=new Date(today.getFullYear(),today.getMonth(),today.getDate()+1,12)
  const feedback=<>
    {message&&<p ref={status} tabIndex={-1} className="day-notice" role="status">{message}
      <button type="button" onClick={()=>announce('')}>Dismiss</button>
    </p>}
    {task&&<ScheduleDialog task={task} selected={selected} today={day(today)} tomorrow={day(tomorrow)}
      save={async(date,time)=>{
        const issue=await reschedule(task,date,time)
        if(!issue)announce(date?'Scheduled for '+date+(time?' at '+time:'')+' · '+task.title:'Moved to backlog · '+task.title)
        return issue
      }}
      close={saved=>{edit(undefined);if(saved)requestAnimationFrame(()=>status.current?.focus())}}/>}
  </>
  return {feedback,move:(value:Task)=>{announce('');edit(value)}}
}
