import {useLayoutEffect,useRef,useState} from 'react'
import {usePreferences} from '../settings/preferences'
import {localClock} from './schedule'

const number=(n:number)=>String(n).padStart(2,'0')
export const timePattern='([01][0-9]|2[0-3]):[0-5][0-9]'

export function TimeFields({value,change,expanded=false}:{value:string;change:(time:string)=>void;expanded?:boolean}){
  const prefs=usePreferences()
  const [hour,minute]=value.split(':')
  return <>
      <label>Hour<select size={expanded?5:1} value={hour} onChange={e=>change(e.target.value+':'+minute)}>
        {Array.from({length:24},(_,i)=><option key={i} value={number(i)}>{prefs.clock==='12 hour'?(i%12||12)+(i<12?' AM':' PM'):number(i)}</option>)}
      </select></label>
      <label>Minute<select size={expanded?5:1} value={minute} onChange={e=>change(hour+':'+e.target.value)}>
        {Array.from({length:60},(_,i)=><option key={i}>{number(i)}</option>)}
      </select></label>
  </>
}

export function TimePicker({value,select,close}:{value:string;select:(time:string)=>void;close:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [time,setTime]=useState(()=>new RegExp('^'+timePattern+'$').test(value)?value:localClock())
  useLayoutEffect(()=>{dialog.current?.showModal()},[])
  function apply(next:string){
    dialog.current?.close()
    select(next)
  }
  return <dialog ref={dialog} className="action-dialog time-picker" aria-label="Choose time" onClose={close}>
    <h2>Choose time</h2>
    <div className="time-columns"><TimeFields expanded value={time} change={setTime}/></div>
    <div className="bar">
      <button type="button" className="link" onClick={()=>apply('')}>Clear</button>
      <button type="button" className="control ml-auto" onClick={()=>dialog.current?.close()}>Cancel</button>
      <button type="button" className="add" onClick={()=>apply(time)}>Apply</button>
    </div>
  </dialog>
}
