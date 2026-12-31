import type {ReactNode} from 'react'
import {SearchIcon} from './Iconaut'
import {X} from 'lucide-react'

export function SearchGroup({className,children,clear,label,disabled}:{
  className:string;children:ReactNode;clear?:()=>void;label:string;disabled?:boolean
}){
  return <div className={'search-group '+className}>
    <SearchIcon/>
    {children}
    {clear?<button type="button" aria-label={label} disabled={disabled} onClick={clear}><X size={16} aria-hidden="true"/></button>:
      <span className="search-spacer" aria-hidden="true"/>}
  </div>
}
