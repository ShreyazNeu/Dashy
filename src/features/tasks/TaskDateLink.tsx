import {CalendarDays} from 'lucide-react'
import {usePreferences} from '../settings/preferences'
import {dateOf} from '../../lib/date'
import './taskDateLink.css'

export function TaskDateLink({title,dueAt,openCalendar}:{title:string;dueAt:string;openCalendar:(day:string)=>void}){
  const untimed=dueAt.length===10
  const {clock}=usePreferences()
  const formatted=untimed?new Date(dueAt+'T12:00').toLocaleDateString([],{dateStyle:'medium'}):
    new Date(dueAt).toLocaleString([],{dateStyle:'medium',timeStyle:'short',hour12:clock==='12 hour'})
  return <button type="button" className="task-date-link" aria-label={formatted+' · Open Calendar for '+title}
    title={'Open '+formatted+' in Calendar'} onClick={()=>openCalendar(untimed?dueAt:dateOf(dueAt))}>
    <CalendarDays size={13} aria-hidden="true"/><time dateTime={dueAt}>{formatted}</time>
  </button>
}
