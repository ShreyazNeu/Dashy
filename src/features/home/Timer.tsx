import {useState,useEffect} from 'react'
import {Pause,Play,RotateCcw} from 'lucide-react'
import {usePreferences,durations} from '../settings/preferences'
import {useChoice} from '../settings/queries'

type State={end:number;left:number;total?:number}
function read():State{
  try{
    const value=JSON.parse(localStorage.getItem('daymark.timer')||'null')
    if(Number.isFinite(value?.end)&&value.end>=0&&Number.isFinite(value?.left)&&value.left>=0){
      // Old sessions did not store their original duration. Preserve their timer
      // without inventing a preset; newly started sessions always keep the total.
      const total=Number.isInteger(value.total)&&value.total>=60&&value.total<=999*60&&value.total%60===0
        ?value.total:undefined
      return {end:value.end,left:value.left,total}
    }
  }catch{ /* Start idle if a previous session was unreadable. */ }
  return {end:0,left:0}
}

export function Timer(){
  const options=durations(usePreferences().sessions)
  const [duration,setDuration]=useChoice('minutes',options)
  const [failed,fail]=useState(false)
  const [timer,set]=useState(read)
  const [now,tick]=useState(()=>Date.now())
  const left=timer.end?Math.max(0,Math.ceil((timer.end-now)/1000)):timer.left
  const finished=!!timer.end&&!left
  const running=!!timer.end&&left>0
  const preset=Number(duration)*60
  const locked=left>0
  const seconds=locked?left:finished?0:preset
  const total=timer.total??Math.max(preset,seconds)
  const currentDuration=locked?(timer.total?String(timer.total/60):'legacy-session'):duration
  useEffect(()=>{
    function sync(event:StorageEvent){
      if(event.key!=='daymark.timer'&&event.key!==null)return
      set(read());tick(Date.now())
    }
    window.addEventListener('storage',sync)
    let id:number|undefined
    function update(){
      clearInterval(id)
      if(running&&!document.hidden){
        tick(Date.now())
        id=window.setInterval(()=>tick(Date.now()),1000)
      }
    }
    document.addEventListener('visibilitychange',update)
    update()
    return ()=>{clearInterval(id);document.removeEventListener('visibilitychange',update);window.removeEventListener('storage',sync)}
  },[running])
  function save(next:State){
    try{localStorage.setItem('daymark.timer',JSON.stringify(next));fail(false)}
    catch{fail(true);return false}
    set(next);tick(Date.now());return true
  }
  function toggle(){
    const time=Date.now()
    if(running){
      const remaining=Math.max(0,Math.ceil((timer.end-time)/1000))
      if(remaining>0)save({end:0,left:remaining,total:timer.total})
      else tick(time)
    }else if(locked)save({end:time+left*1000,left:0,total:timer.total})
    else save({end:time+preset*1000,left:0,total:preset})
  }
  return <>{failed&&<p role="alert">Could not save timer. Check local storage.</p>}<div className="timer">
    <svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32" className="timer-ring" fill="none" strokeWidth="3">
      <circle cx="16" cy="16" r="13" stroke="var(--track)"/>
      <circle cx="16" cy="16" r="13" stroke="var(--accent)" pathLength="1" strokeDasharray="1"
        strokeDashoffset={1-Math.min(1,seconds/total)} transform="rotate(-90 16 16)"/>
    </svg>
    <b role="timer">{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</b>
    <select aria-label="Focus duration" value={currentDuration} disabled={locked} onChange={e=>{if(save({end:0,left:0}))void setDuration(e.target.value).catch(()=>fail(true))}}>
      {locked&&!options.includes(currentDuration)&&<option value={currentDuration}>{timer.total?currentDuration+'m':'Current session'}</option>}
      {options.map(d=><option key={d} value={d}>{d}m</option>)}
    </select>
    <button className="ml-auto" onClick={toggle}>
      {running?<Pause size={13}/>:<Play size={13}/>}{running?'Pause':locked?'Resume':finished?'Restart':'Start session'}
    </button>
    <button aria-label="Reset timer" onClick={()=>save({end:0,left:0})}><RotateCcw size={14}/></button>
  </div></>
}
