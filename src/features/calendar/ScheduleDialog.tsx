import {lazy,Suspense,useLayoutEffect,useRef,useState} from 'react'
import {TimePicker,timePattern} from './TimePicker'
import {Clock,CalendarClock,X} from 'lucide-react'
import {dateOf} from '../../lib/date'
import type {Task} from '../tasks/model'
import {calendarMax,calendarMin,localClock} from './schedule'

const DatePicker=lazy(()=>import('./DatePicker'))

type Props={
  task:Task;selected:string;today:string;tomorrow:string
  save:(date:string,time:string)=>Promise<string|undefined>
  close:(saved:boolean)=>void
}
export function ScheduleDialog({task,selected,today,tomorrow,save,close}:Props){
  const dialog=useRef<HTMLDialogElement>(null)
  const dateInput=useRef<HTMLInputElement>(null)
  const [picker,show]=useState<'date'|'time'>()
  function changeDate(next:string){setDate(next);fail('')}
  function changeTime(next:string){setClock(next);fail('')}
  const saved=useRef(false)
  const [date,setDate]=useState(task.dueAt?dateOf(task.dueAt):task.plannedFor??selected)
  const [clock,setClock]=useState(task.dueAt?localClock(task.dueAt):'')
  const [busy,setBusy]=useState(false)
  const [error,fail]=useState('')
  const title=task.dueAt||task.plannedFor?'Move task':'Schedule task'
  const shortcuts=[['Today',today],['Tomorrow',tomorrow],['Selected day',selected]]
    .filter((entry,index,list)=>list.findIndex(x=>x[1]===entry[1])===index)
  useLayoutEffect(()=>{
    const el=dialog.current
    if(el&&!el.open)el.showModal()
    dateInput.current?.focus()
  },[])
  function dismiss(){if(!busy)dialog.current?.close()}
  async function submit(clear=false){
    if(busy)return
    setBusy(true)
    fail('')
    try{
      const issue=await save(clear?'':date,clear?'':clock)
      if(issue){fail(issue);return}
      saved.current=true
      dialog.current?.close()
    }catch{fail('Could not save the schedule. Try again.')}
    finally{setBusy(false)}
  }
  return <dialog className="editor cal-schedule" ref={dialog} aria-label={title}
    onClose={e=>{if(e.target===e.currentTarget)close(saved.current)}} onCancel={e=>{if(busy)e.preventDefault()}}>
    <form onInvalid={event=>{
      event.preventDefault()
      const field=event.target as HTMLInputElement
      if(field.form?.querySelector(':invalid')!==field)return
      fail(field===dateInput.current?'Choose a date or enter YYYY-MM-DD.':'Choose a time or enter HH:MM in 24-hour format.')
      field.focus()
    }} onSubmit={e=>{e.preventDefault();void submit()}}>
      <div className="bar"><h2><CalendarClock size={17}/>{title}</h2>
        <button type="button" aria-label="Close" disabled={busy} onClick={dismiss}><X size={19}/></button></div>
      <div className="editor-body">
        <p className="cal-schedule-title">{task.title}</p>
        <div className="cal-shortcuts" role="group" aria-label="Quick dates">
          {shortcuts.map(([label,value])=><button key={label} type="button" disabled={busy} aria-pressed={date===value}
            onClick={()=>{setDate(value);fail('')}}>{label}</button>)}
        </div>
        <div className="pair">
          <div>Date<div className="schedule-field">
            <input aria-label="Date" ref={dateInput} disabled={busy} required placeholder="YYYY-MM-DD"
              pattern="[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}" value={date} onChange={e=>changeDate(e.target.value)}/>
            <button type="button" disabled={busy} aria-label="Choose date" aria-haspopup="dialog" onClick={()=>show('date')}><CalendarClock size={18}/></button>
          </div></div>
          <div>Time<div className="schedule-field">
            <input aria-label="Time" disabled={busy} placeholder="HH:MM" pattern={timePattern} value={clock} onChange={e=>changeTime(e.target.value)}/>
            <button type="button" disabled={busy} aria-label="Choose time" aria-haspopup="dialog" onClick={()=>show('time')}><Clock size={18}/></button>
          </div></div>
        </div>
        <p className="cal-hint">Leave time blank to plan the day without a deadline. Times are local.</p>
        {error&&<p className="cal-error" role="alert">{error}</p>}
      </div>
      <footer>{!task.completedAt&&(task.dueAt||task.plannedFor)&&<button type="button" disabled={busy} onClick={()=>void submit(true)}>Move to backlog</button>}
        <button type="button" className="ml-auto" disabled={busy} onClick={dismiss}>Cancel</button>
        <button className="add" disabled={busy}>{busy?'Saving…':'Save schedule'}</button></footer>
    </form>
    {picker==='date'&&<Suspense fallback={<span role="status">Opening calendar…</span>}>
      <DatePicker value={/^\d{4}-\d{2}-\d{2}$/.test(date)&&date>=calendarMin&&date<=calendarMax&&Number.isFinite(Date.parse(date+'T12:00'))?date:today}
        select={changeDate} close={()=>show(undefined)}/>
    </Suspense>}
    {picker==='time'&&<TimePicker value={clock} select={changeTime} close={()=>show(undefined)}/>}
  </dialog>
}
