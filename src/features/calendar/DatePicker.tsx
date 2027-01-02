import {useLayoutEffect,useRef,useState} from 'react'
import {DayPicker} from 'react-day-picker'
import {TimeFields} from './TimePicker'
import {weekdays} from '../settings/week'
import {day} from '../../lib/date'
import {usePreferences} from '../settings/preferences'
import {calendarMin,calendarMax,localClock} from './schedule'
import './datePicker.css'

const local=(key:string)=>new Date(key+'T12:00')


type Props={value:string;timed?:boolean;select:(key:string)=>void;close:()=>void}

export default function DatePicker({value,timed,select,close}:Props){
  const prefs=usePreferences()
  const picker=useRef<HTMLDialogElement>(null)
  const [key,choose]=useState(value.slice(0,10)||day())
  const [time,setTime]=useState(value.slice(11,16)||localClock())
  const date=local(key)
  const [month,setMonth]=useState(date)
  useLayoutEffect(()=>{picker.current?.showModal()},[])
  function apply(next:string){
    picker.current?.close()
    select(next)
  }
  function pick(next:string){
    if(timed)choose(next)
    else apply(next)
  }
  return <dialog ref={picker} className="date-picker" aria-label={timed?'Choose due date and time':'Choose date'} onClose={close}>
    <DayPicker mode="single" required autoFocus selected={date} month={month} onMonthChange={setMonth}
          labels={{labelDayButton:(date,modifiers)=>[
            date.toLocaleDateString('en',{dateStyle:'full'}),modifiers.today&&'today',modifiers.selected&&'selected'
          ].filter(Boolean).join(' ')}}
          weekStartsOn={Math.max(0,weekdays.indexOf(prefs.weekStart)) as 0|1|2|3|4|5|6} showOutsideDays
          startMonth={local(calendarMin)} endMonth={local(calendarMax)}
          disabled={{before:local(calendarMin),after:local(calendarMax)}}
          onSelect={value=>pick(day(value))}/>
    {timed&&<div className="bar">
      <TimeFields value={time} change={setTime}/>
      <button type="button" className="add" onClick={()=>apply(key+'T'+time)}>Apply</button>
    </div>}
    <div className="bar">
      <button type="button" className="link" onClick={()=>{setMonth(new Date());pick(day())}}>Today</button>
      {timed&&<button type="button" className="link" onClick={()=>apply('')}>Clear</button>}
      <button type="button" className="control ml-auto" onClick={()=>picker.current?.close()}>Cancel</button>
    </div>
  </dialog>
}
