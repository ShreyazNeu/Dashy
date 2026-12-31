import {finishContrast} from './finishContrast'
import {useRef,useState} from 'react'
import type {Finish} from './studioModel'

const channels=[['fill','Fill'],['end','Blend'],['text','Text'],['accent','Accent']] as const

export function StudioPalette({finish,change}:{finish:Finish;change:(patch:Partial<Finish>)=>void}){
  const [notice,report]=useState('')
  const summary=useRef<HTMLSpanElement>(null)
  const check=finishContrast(finish)
  const repair=check?.repair
  return <div className="studio-palette" role="group" aria-label="Card colors">
    <div className="colors">
      {channels.map(([key,label])=>key==='end'&&['Plain','Photo'].includes(finish.pattern)?null:
        <div key={key}>
          <label><input type="color" aria-label={'Card '+label.toLowerCase()} value={finish[key]}
            onChange={e=>{report('');change({[key]:e.target.value})}}/>{label}</label>
          <button type="button" aria-label={'Copy '+label.toLowerCase()+' '+finish[key]} onClick={async event=>{
            const button=event.currentTarget
            try{await navigator.clipboard.writeText(finish[key]);report(label+' copied · '+finish[key])}
            catch{
              const selection=window.getSelection()
              selection?.selectAllChildren(button)
              report('Clipboard unavailable. Copy the selected hex code manually.')
            }
          }}>{finish[key]}</button>
        </div>)}
    </div>
    {notice&&<small role="status">{notice}</small>}
    {check&&<div className="studio-contrast">
      <span ref={summary} tabIndex={-1}>{check.variable?'Minimum text contrast':'Minimum text on fill'} · <strong>{(Math.floor(check.ratio*100)/100).toFixed(2)}:1</strong></span>
      {check.ratio<4.5&&<strong>{check.variable?'Contrast at risk':'Low contrast'}</strong>}
      {check.variable&&<small>Estimate for primary, secondary and accent text over any image.</small>}
      {Math.min(check.main,check.secondary)<4.5&&!repair&&<small>Choose closer fill and blend colors to keep text readable.</small>}
      {repair&&<button type="button" className="mini-action" onClick={()=>{
        summary.current?.focus()
        change(repair)
        report('Preview updated. Save the theme to keep this change.')
      }}>{repair.transparency===finish.transparency?'Improve text contrast':'Improve contrast · '+repair.transparency+'% transparency'}</button>}
      {check.accentRatio<4.5&&<small>Accent text may be hard to read. Adjust the accent color or transparency.</small>}
    </div>}
  </div>
}
