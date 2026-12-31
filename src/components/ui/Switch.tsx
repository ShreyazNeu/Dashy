// Hairline UI · switch · MIT License
// Copyright (c) 2026 Hairline UI · https://hairlineui.com/license#components

// Adapted from https://hairlineui.com/r/switch.json for synchronous Studio drafts.
// Track stretch, thumb geometry and timing follow Hairline UI. Motion is gated in CSS.
import * as React from 'react'

export function Switch({checked:on,label,disabled,onCheckedChange}:{
  checked:boolean;label:string;disabled?:boolean;onCheckedChange:(next:boolean)=>void
}){
  const switchId = React.useId()
  const [pressed, setPressed] = React.useState(false)
  const s = {w:40,h:24,pad:4}
  const thumb = s.h - s.pad * 2;
  const travel = s.w - thumb - s.pad * 2;
  const stretch = pressed ? 4 : 0;

  return <div className="overview-switch">
    <label htmlFor={switchId}>{label}</label>
    <button id={switchId} type="button" role="switch" aria-checked={on} disabled={disabled}
      onClick={()=>onCheckedChange(!on)}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onBlur={() => setPressed(false)}
      style={{ width: s.w, height: s.h }}>
      <span style={{
          top: s.pad,
          left: s.pad,
          height: thumb,
          width: thumb + stretch,
          // Stretching toward where it's going: grow from the far edge when on.
          transform: `translateX(${on ? travel - stretch : 0}px)`,
      }}/>
    </button>
  </div>
}
