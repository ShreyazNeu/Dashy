import {CalendarDays,ChartNoAxesCombined,CheckSquare,House,LayoutDashboard,Plus,Settings} from 'lucide-react'
import {Search} from '../../app/Search'
import {TaskEditor} from '../tasks/TaskEditor'
import {AreaSelect} from '../tasks/AreaControls'
import {usePreferences} from '../settings/preferences'

const links=[['Today',House],['Tasks',CheckSquare],['Calendar',CalendarDays],['History',ChartNoAxesCombined]] as const

export function DailyBar({page,select,categories,date,plan}:{plan?:string;page:string;select:(page:string)=>void;categories:string[];date?:string}){
  const prefs=usePreferences()
  return <div className="day-bar">
    <div className="day-brand"><svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M3 8 14 26 28 4M13 8l4 6" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg><span>{prefs.workspace}</span></div>
    <nav aria-label="Main">{links.map(([name,Icon])=>
      <button key={name} aria-label={name==='Today'?'Today workspace':name} aria-current={page===name?'page':undefined} onClick={()=>select(name)}><Icon size={16}/><span>{name}</span></button>)}</nav>
    <div className="day-tools">
      <Search/>
      <button title={page==='Home'?'Back to Today':'Custom dashboard'} aria-label={page==='Home'?'Back to Today':'Custom dashboard'} aria-pressed={page==='Home'} onClick={()=>select(page==='Home'?'Today':'Home')}><LayoutDashboard size={18}/></button>
      <button title="Settings" aria-label="Settings" aria-current={page==='Settings'?'page':undefined} onClick={()=>select('Settings')}><Settings size={18}/></button>
      <TaskEditor categories={categories} defaultDate={date} defaultPlan={plan} trigger={<><Plus size={17}/><span>Quick add</span></>}/>
    </div>
    {page==='Today'&&<div className="daily-area"><AreaSelect/></div>}
  </div>
}
