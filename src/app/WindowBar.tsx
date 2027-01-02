import {getCurrentWindow} from '@tauri-apps/api/window'
import {useEffect,useState} from 'react'
import './WindowBar.css'

export function WindowBar(){
  const [maximized,setMaximized]=useState<boolean>()
  const [host]=useState(getCurrentWindow)
  const [fallback,setFallback]=useState(false)
  useEffect(()=>{
    // Only Windows grants this capability. Leave the system caption intact
    // during startup, on unsupported platforms and if setup fails.
    if(fallback)return
    let active=true,custom=false,timer:number|undefined
    function refresh(){
      clearTimeout(timer)
      timer=window.setTimeout(()=>{
        void host.isMaximized().then(value=>{if(active)setMaximized(value)}).catch(()=>{})
      },80)
    }
    async function attach(){
      const initial=await host.isMaximized()
      if(!active)return
      custom=true
      await host.setDecorations(false)
      if(!active)return
      setMaximized(initial)
      window.addEventListener('resize',refresh)
      refresh()
    }
    void attach().catch(()=>{if(active)setFallback(true)})
    return ()=>{
      active=false
      clearTimeout(timer)
      window.removeEventListener('resize',refresh)
      if(custom)void host.setDecorations(true).catch(()=>{})
    }
  },[host,fallback])
  if(fallback||maximized===undefined)return null
  const toggle=maximized?'Restore window':'Maximize window'
  async function operate(action:'minimize'|'toggleMaximize'|'close'){
    try{await host[action]()}
    catch{setFallback(true)}
  }
  return <div className="window-bar" role="group" aria-label="Window controls">
    <div data-tauri-drag-region="" />
    <button type="button" aria-label="Minimize window" title="Minimize" onClick={()=>void operate('minimize')}>
      <svg aria-hidden="true" viewBox="0 0 12 12"><path d="M1 6.5H11"/></svg>
    </button>
    <button type="button" aria-label={toggle} title={toggle} onClick={()=>void operate('toggleMaximize')}>
      <svg aria-hidden="true" viewBox="0 0 12 12">
        <path d={maximized?'M3.5 3.5V1.5H10.5V8.5H8.5 M1.5 3.5H8.5V10.5H1.5Z':'M1.5 1.5H10.5V10.5H1.5Z'}/>
      </svg>
    </button>
    <button type="button" aria-label="Close window" title="Close (Alt+F4)" onClick={()=>void operate('close')}>
      <svg aria-hidden="true" viewBox="0 0 12 12"><path d="M1 1L11 11M1 11L11 1"/></svg>
    </button>
  </div>
}
