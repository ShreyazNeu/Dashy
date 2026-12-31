import {useId, useState, useRef} from 'react'
import {ArrowUp, Check, ChevronLeft, ChevronRight, Flag, Sunrise, CalendarClock, Inbox} from 'lucide-react'
import {inBacklog,taskDay} from '../calendar/reschedule'
import {weekDates} from '../settings/week'
import {UnavailableTime} from '../calendar/schedule'
import {useScheduler} from '../calendar/useScheduler'
import {day} from '../../lib/date'
import {all, useAreas, UnavailableAssignment} from '../tasks/areas'
import {InvalidEstimate,type Task} from '../tasks/model'
import {byDueDate, categoriesOf, saveTask, setTaskCompleted, useTasks} from '../tasks/queries'
import {TaskEditor} from '../tasks/TaskEditor'
import {usePreferences} from '../settings/preferences'
import {Timer} from '../home/Timer'
import {nextFocusTask} from '../home/selectNextFocus'

function shift(date:Date, offset:number){
  return new Date(date.getFullYear(),date.getMonth(),date.getDate()+offset,12)
}

function Capture({date}:{date:string}){
  const {active}=useAreas()
  const prefs=usePreferences()
  const input=useRef<HTMLInputElement>(null)
  const [busy,setBusy]=useState(false)
  const errorId=useId()
  const [error,fail]=useState<{field?:'title'|'time';date?:string;message:string}>()
  const invalidTitle=error?.field==='title'
  const invalidTime=error?.field==='time'&&error.date===date
  return <>
    <form aria-busy={busy} className="day-capture" onSubmit={async event=>{
      event.preventDefault()
      const form=event.currentTarget
      const data=new FormData(form)
      if(busy)return
      if(!String(data.get('title')).trim()){fail({field:'title',message:'Enter a task title.'});input.current?.focus();return}
      const due=date&&data.get('time')?date+'T'+data.get('time'):''
      if(due)data.set('due',due)
      else if(date)data.set('plannedFor',date)
      if(prefs.autoPin==='Yes')data.set('pinned','on')
      if(active.id!==all)data.set('areaId',active.id)
      for(const field of ['priority','color','category'] as const)data.set(field,prefs[field])
      data.set('minutes',prefs.estimate)
      data.set('notes','')
      setBusy(true);fail(undefined)
      try{await saveTask(data);form.reset();input.current?.focus()}
      catch(error){
        if(error instanceof UnavailableTime){
          fail({field:'time',date,message:error.message})
          form.querySelector<HTMLInputElement>('input[name=time]')?.focus()
        }else fail({message:error instanceof InvalidEstimate||error instanceof UnavailableAssignment?
          error.message:'Could not save this task. Your draft is here. Try again.'})
      }
      finally{setBusy(false)}
    }}>
      <input ref={input} name="title" aria-label="New task" readOnly={busy}
        aria-invalid={invalidTitle||undefined} aria-describedby={invalidTitle?errorId:undefined}
        onChange={e=>{if(invalidTitle&&e.target.value.trim())fail(undefined)}}
        placeholder={date?'Add a task':'Add to backlog'}/>
      {date&&<input name="time" type="time" aria-label="Due time" readOnly={busy} key={date}
        aria-invalid={invalidTime||undefined} aria-describedby={invalidTime?errorId:undefined}
        onChange={()=>{if(invalidTime)fail(undefined)}}/>}
      <button disabled={busy} aria-label={date?"Add to plan":"Add to backlog"}><ArrowUp size={19}/></button>
    </form>
    {error&&(error.field!=='time'||invalidTime)&&<p role="alert" id={errorId}>{error.message}</p>}
  </>
}

function PlanRow({task,categories,today,move}:{task:Task;categories:string[];today:string;move:(task:Task)=>void}){
  const [busy,setBusy]=useState(false)
  const [error,fail]=useState(false)
  const due=task.dueAt&&new Date(task.dueAt)
  const scheduled=taskDay(task)
  const overdue=scheduled&&scheduled<today&&!task.completedAt
  const prefs=usePreferences()
  return <li data-done={!!task.completedAt}>
    <button className="day-check" role="checkbox" aria-checked={!!task.completedAt} aria-label={task.title} disabled={busy}
      onClick={async()=>{
        setBusy(true);fail(false)
        try{await setTaskCompleted(task.id,!task.completedAt)}
        catch{fail(true)}
        finally{setBusy(false)}
      }}>{task.completedAt&&<Check size={14}/>}</button>
    <TaskEditor task={task} categories={categories} trigger={<>
      <span>{task.title}</span>
      {task.priority==='High'&&<Flag size={14} aria-label="High priority"/>}
      {task.category&&<small>{task.category}</small>}
      {overdue?<time className="late">Overdue · {scheduled}</time>:due&&<time>{due.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',hour12:prefs.clock==='12 hour'})}</time>}
    </>}/>
    <button className="day-move" title="Reschedule" aria-label={'Reschedule '+task.title} onClick={()=>move(task)}><CalendarClock size={17}/></button>
    {error&&<span role="alert">Could not update. Try again.</span>}
  </li>
}

export function Daily({today,openCalendar,picked,pick,backlog,showBacklog}:{backlog:boolean;showBacklog:(show:boolean)=>void;picked?:Date;pick:(date?:Date)=>void;today:Date;openCalendar:(date:string)=>void}){
  const prefs=usePreferences()
  const tasks=useTasks()
  const [limit,show]=useState(30)
  const selected=picked??today
  const current=day(today),date=day(selected)
  const week=weekDates(selected,prefs.weekStart)
  const {move,feedback}=useScheduler(today,date)
  const planned=(tasks??[]).filter(t=>taskDay(t)===date)
    .sort((a,b)=>Number(!!a.completedAt)-Number(!!b.completedAt)||Number(!!b.pinned)-Number(!!a.pinned)||byDueDate(a,b))
  const pending=(tasks??[]).filter(t=>inBacklog(t,current))
    .sort((a,b)=>(taskDay(a)??'z').localeCompare(taskDay(b)??'z'))
  const rows=backlog?pending:planned
  const completed=planned.filter(t=>t.completedAt).length
  const next=planned.find(t=>t.pinned&&!t.completedAt)??nextFocusTask(planned)?.task??planned.find(t=>!t.completedAt)
  const categories=categoriesOf(tasks??[])
  const period=today.getHours()<12?'morning':today.getHours()<18?'afternoon':'evening'
  const dates=new Set(tasks?.filter(t=>!t.completedAt).map(taskDay))
  return <>
    <div className="day-intro" id="main" tabIndex={-1}>
      <p><Sunrise size={19}/>{today.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</p>
      <h1>{prefs.greeting==='Show'?<>Good <em>{period}.</em></>:'My day'}</h1>
    </div>
    <div className="day-columns">
      <section className="day-glass day-plan" aria-label="Daily plan">
        <div className="day-head">
          <h2>{backlog?'Backlog':date===current?'Today’s plan':selected.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</h2>
          {!backlog&&<small aria-live="polite">{completed} of {planned.length} done</small>}
          <button className="day-switch" onClick={()=>{showBacklog(!backlog);show(30)}}><Inbox size={16}/>{backlog?'Day plan':'Backlog · '+pending.length}</button>
          {!backlog&&<>
          {picked&&<button onClick={()=>pick(undefined)} aria-label="Return to today">Today</button>}
          <button aria-label="Previous week" onClick={()=>pick(shift(selected,-7))}><ChevronLeft size={18}/></button>
          <button aria-label="Next week" onClick={()=>pick(shift(selected,7))}><ChevronRight size={18}/></button>
          </>}
        </div>
        {backlog?<p className="day-help">Unscheduled and overdue tasks. Choose a date to plan one.</p>:<div className="daily-week" role="group" aria-label="Plan by day">{week.map(d=><button key={day(d)} aria-pressed={day(d)===date}
          aria-current={day(d)===current?'date':undefined} aria-description={d.toDateString()+(dates.has(day(d))?', scheduled tasks':'')} data-scheduled={dates.has(day(d))} onClick={()=>pick(day(d)===current?undefined:d)}>
          {d.toLocaleDateString('en-US',{weekday:'short'})}<strong>{d.getDate()}</strong>
        </button>)}</div>}
        <Capture date={backlog?'':date}/>
        {feedback}
        {!tasks?<p role="status">Loading plan…</p>:!rows.length?
          backlog?<p className="day-empty">No unscheduled or overdue tasks.</p>:<p className="day-empty">Your day is open. <button onClick={()=>openCalendar(date)}>View calendar</button></p>:
          <ul className="day-list">{rows.slice(0,limit).map(task=><PlanRow move={move} key={task.id} task={task} today={current} categories={categories}/>)}</ul>}
        {rows.length>limit&&<button className="day-more" onClick={()=>show(limit+30)}>Show more tasks</button>}
      </section>
      {prefs.timer==='Show'&&<section className="day-glass day-focus" aria-label="Focus">
        <h2>Focus</h2>
        <Timer/>
        <p title={next?.title}>{next?'Up next · '+next.title:planned.length?'Plan complete':'Open session'}</p>
      </section>}
    </div>
  </>
}
