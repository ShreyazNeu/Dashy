import {useId, useLayoutEffect, useState, useRef} from 'react'
import {TimePicker,timePattern} from '../calendar/TimePicker'
import {Clock,ArrowUp, ArrowUpRight, Check, ChevronLeft, ChevronRight, Flag, Sunrise, Sun, MoonStar, CalendarClock, Inbox, Plus, Timer as TimerIcon, CalendarDays, Pin} from 'lucide-react'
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
import './today.css'

function shift(date:Date, offset:number){
  return new Date(date.getFullYear(),date.getMonth(),date.getDate()+offset,12)
}

type CaptureDraft={title:string;time:string}
export type DailyDrafts=Map<string,CaptureDraft>
const emptyDraft={title:'',time:''}

// Keep the graduations independent of the shared timer's clock and progress.
const dialMarks=<svg aria-hidden="true" className="day-dial" viewBox="0 0 240 240" strokeLinecap="round">
  {Array.from({length:60},(_,i)=>
    <path key={i} transform={`rotate(${i*6} 120 120)`} d={i%5?'M120 5v5':'M120 5v10'}
      stroke={i%5?'var(--dim)':'var(--accent)'} strokeWidth={i%5?1:1.8} opacity={i%5 ? .62 : 1}/>
  )}
</svg>

function OpenDay({onCalendar}:{onCalendar?:()=>void}){
  return <div className="day-empty">
    <svg width="184" height="60" viewBox="0 0 184 60" fill="none" aria-hidden="true" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="106" cy="23" r="14" fill="var(--accent)" stroke="none"/>
      <path d="M5 46 34 33 49 37 80 12 103 33 122 26 139 37 150 35 179 46" fill="var(--panel)" strokeOpacity=".64"/>
      <path d="m63 26 11-3 5 4 5-7 10 5m-71 22 27-10 32 10 25-15 14 6 9-3 31 12M75 53h38m-27 5h12" strokeOpacity=".55"/>
      <path d="M2 47h180m-150 5h24m69 0h18" strokeOpacity=".24"/>
    </svg>
    <p>{onCalendar?'Your day is open.':'No unscheduled or overdue tasks.'}</p>
    {onCalendar&&<button onClick={onCalendar}>View calendar <ArrowUpRight size={15} aria-hidden="true"/></button>}
  </div>
}

function Capture({date,drafts}:{date:string;drafts:DailyDrafts}){
  const {active}=useAreas()
  // The date picker moves a whole draft. Backlog has no time, so it gets its own.
  const scope=(date?'plan:':'backlog:')+active.id
  const [draft,setDraft]=useState(()=>drafts.get(scope)??emptyDraft)
  function update(next:CaptureDraft){
    if(next.title||next.time)drafts.set(scope,next)
    else drafts.delete(scope)
    setDraft(next)
  }
  const prefs=usePreferences()
  const input=useRef<HTMLInputElement>(null)
  const [busy,setBusy]=useState(false)
  const errorId=useId()
  const [error,fail]=useState<{field?:'title'|'time';date?:string;message:string}>()
  const [picking,showPicker]=useState(false)
  function changeTime(time:string){update({...draft,time});if(invalidTime)fail(undefined)}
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
      try{
        await saveTask(data)
        // A newly mounted form may already have replaced this draft.
        if(drafts.get(scope)===draft)update(emptyDraft)
        input.current?.focus()
      }
      catch(error){
        if(error instanceof UnavailableTime){
          fail({field:'time',date,message:error.message})
          form.querySelector<HTMLInputElement>('input[name=time]')?.focus()
        }else fail({message:error instanceof InvalidEstimate||error instanceof UnavailableAssignment?
          error.message:'Could not save this task. Your draft is here. Try again.'})
      }
      finally{setBusy(false)}
    }}>
      <Plus size={18} aria-hidden="true"/>
      <input ref={input} name="title" aria-label="New task" readOnly={busy} value={draft.title}
        aria-invalid={invalidTitle||undefined} aria-describedby={invalidTitle?errorId:undefined}
        onChange={e=>{
          update({...draft,title:e.target.value})
          if(invalidTitle&&e.target.value.trim())fail(undefined)
        }}
        placeholder={date?'Add a task':'Add to backlog'}/>
      {date&&<><input name="time" onInvalid={e=>{
          e.preventDefault()
          fail({field:'time',date,message:'Choose a time or enter HH:MM in 24-hour format.'})
          e.currentTarget.focus()
        }} pattern={timePattern} placeholder="HH:MM" aria-label="Due time" readOnly={busy} value={draft.time}
        aria-invalid={invalidTime||undefined} aria-describedby={invalidTime?errorId:undefined}
        onChange={e=>changeTime(e.target.value)}/>
        <button type="button" className="clock-trigger" disabled={busy} aria-label="Choose time" aria-haspopup="dialog" onClick={()=>showPicker(true)}><Clock size={16}/></button></>}
      <button disabled={busy} aria-label={date?"Add to plan":"Add to backlog"}><ArrowUp size={19}/></button>
    </form>
    {date&&picking&&<TimePicker value={draft.time} select={changeTime} close={()=>showPicker(false)}/>}
    {error&&(error.field!=='time'||invalidTime)&&<p role="alert" id={errorId}>{error.message}</p>}
  </>
}

function PlanRow({task,categories,today,move,rememberFocus}:{task:Task;categories:string[];today:string;move:(task:Task)=>void;rememberFocus:(control:HTMLButtonElement,task?:Task)=>void}){
  const [busy,setBusy]=useState(false)
  const writing=useRef(false)
  const [error,fail]=useState(false)
  const due=task.dueAt&&new Date(task.dueAt)
  const scheduled=taskDay(task)
  const overdue=scheduled&&scheduled<today&&!task.completedAt
  const prefs=usePreferences()
  return <li data-done={!!task.completedAt}>
    <button className="day-check" role="checkbox" aria-checked={!!task.completedAt} aria-label={task.title} aria-disabled={busy||undefined}
      onClick={async event=>{
        if(writing.current)return
        writing.current=true
        const control=event.currentTarget
        rememberFocus(control,task)
        setBusy(true);fail(false)
        try{await setTaskCompleted(task.id,!task.completedAt)}
        catch{rememberFocus(control);fail(true)}
        finally{writing.current=false;setBusy(false)}
      }}>{task.completedAt&&<Check size={14}/>}</button>
    <TaskEditor task={task} categories={categories} trigger={<>
      <span>{task.title}</span>
      {task.pinned&&<Pin size={14} aria-hidden="true"/>}
      {task.priority==='High'&&<Flag size={14} aria-label="High priority"/>}
      {task.category&&<small>{task.category}</small>}
      {overdue?<time className="late">Overdue · {scheduled}</time>:due&&<time>{due.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',hour12:prefs.clock==='12 hour'})}</time>}
    </>}/>
    <button className="day-move" title="Reschedule" aria-label={'Reschedule '+task.title} onClick={()=>move(task)}><CalendarClock size={17}/></button>
    {error&&<span role="alert">Could not update. Try again.</span>}
  </li>
}

export function Daily({today,openCalendar,picked,pick,backlog,showBacklog,drafts}:{drafts:DailyDrafts;backlog:boolean;showBacklog:(show:boolean)=>void;picked?:Date;pick:(date?:Date)=>void;today:Date;openCalendar:(date:string)=>void}){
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
  const plan=useRef<HTMLElement>(null)
  const heading=useRef<HTMLHeadingElement>(null)
  const returnFocus=useRef(false)
  const completionFocus=useRef<{control:HTMLButtonElement;id:string;checked:boolean;index:number;view:string}>(null)
  const view=(backlog?'backlog:':'plan:')+date
  useLayoutEffect(()=>{
    if(returnFocus.current&&!picked){
      returnFocus.current=false
      plan.current?.querySelector<HTMLButtonElement>('.daily-week [aria-current=date]')?.focus()
    }
    const pending=completionFocus.current
    if(!pending)return
    if(pending.view!==view){completionFocus.current=null;return}
    const task=tasks?.find(task=>task.id===pending.id)
    if(task&&!!task.completedAt!==pending.checked)return
    completionFocus.current=null
    if(document.activeElement!==document.body)return
    const controls=plan.current?.querySelectorAll<HTMLButtonElement>('.day-check')
    const next=controls?.item(Math.min(pending.index,controls.length-1))
    const target=pending.control.isConnected?pending.control:next??heading.current
    target?.focus()
  })
  function rememberFocus(control:HTMLButtonElement,task?:Task){
    if(!task){
      if(completionFocus.current?.control===control)completionFocus.current=null
    }else if(document.activeElement===control){
      completionFocus.current={control,id:task.id,checked:!task.completedAt,index:rows.indexOf(task),view}
    }
  }
  const completed=planned.filter(t=>t.completedAt).length
  const next=rows.find(t=>t.pinned&&!t.completedAt)??nextFocusTask(rows)?.task??rows.find(t=>!t.completedAt)
  const categories=categoriesOf(tasks??[])
  const period=today.getHours()<12?'morning':today.getHours()<18?'afternoon':'evening'
  const DayIcon=period==='morning'?Sunrise:period==='afternoon'?Sun:MoonStar
  const dates=new Set(tasks?.filter(t=>!t.completedAt).map(taskDay))
  return <>
    <div className="day-intro" id="main" tabIndex={-1}>
      <p><DayIcon size={18}/>{today.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</p>
      <h1>{prefs.greeting==='Show'?<>Good <em>{period}.</em></>:'My day'}</h1>
    </div>
    <div className="day-columns">
      <section ref={plan} className="day-glass day-plan" aria-label="Daily plan">
        <div className="day-head">
          <div className="day-heading">
            <h2 ref={heading} tabIndex={-1}>{backlog?'Backlog':date===current?'Today’s plan':selected.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}</h2>
            {!backlog&&<small aria-live="polite">
              {!!planned.length&&<span className="day-progress" aria-hidden="true"><span style={{transform:`scaleX(${completed/planned.length})`}}/></span>}
              {completed} of {planned.length} done
            </small>}
          </div>
          <button className="day-switch" onClick={()=>{showBacklog(!backlog);show(30)}}>{backlog?<CalendarDays size={16}/>:<Inbox size={16}/>}{backlog?'Day plan':'Backlog · '+pending.length}</button>
          {!backlog&&<>
          {picked&&<button onClick={event=>{returnFocus.current=document.activeElement===event.currentTarget;pick(undefined)}} aria-label="Return to today">Today</button>}
          <div className="day-weeks">
            <button aria-label="Previous week" onClick={()=>pick(shift(selected,-7))}><ChevronLeft size={17}/></button>
            <button aria-label="Next week" onClick={()=>pick(shift(selected,7))}><ChevronRight size={17}/></button>
          </div>
          </>}
        </div>
        {backlog?<p className="day-help">Unscheduled and overdue tasks. Choose a date to plan one.</p>:<div className="daily-week" role="group" aria-label="Plan by day">{week.map(d=><button key={day(d)} aria-pressed={day(d)===date}
          aria-current={day(d)===current?'date':undefined} aria-description={d.toDateString()+(dates.has(day(d))?', scheduled tasks':'')} data-scheduled={dates.has(day(d))} onClick={()=>pick(day(d)===current?undefined:d)}>
          {d.toLocaleDateString('en-US',{weekday:'short'})}<strong>{d.getDate()}</strong>
        </button>)}</div>}
        <Capture key={backlog?'backlog':'plan'} date={backlog?'':date} drafts={drafts}/>
        {feedback}
        {!tasks?<p role="status">Loading plan…</p>:!rows.length?
          <OpenDay onCalendar={backlog?undefined:()=>openCalendar(date)}/>:
          <ul className="day-list">{rows.slice(0,limit).map(task=><PlanRow move={move} rememberFocus={rememberFocus} key={task.id} task={task} today={current} categories={categories}/>)}</ul>}
        {rows.length>limit&&<button className="day-more" onClick={()=>show(limit+30)}>Show more tasks</button>}
      </section>
      {prefs.timer==='Show'&&<section className="day-glass day-focus" aria-label="Focus">
        <h2><TimerIcon size={20} aria-hidden="true"/>Focus</h2>
        <div className="day-focus-dial">{dialMarks}<Timer/></div>
        <p title={next?.title}>{next?'Up next · '+next.title:rows.length?'Plan complete':'Open session'}</p>
      </section>}
    </div>
  </>
}
