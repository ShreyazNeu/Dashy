import {useId,useLayoutEffect,useState,type ReactNode} from 'react'

const batchSize=30

// Only limit rendering. Filtering, selection and totals use the complete collection.
export function TaskBatch<T>({tasks,label,children,asList=false}:{
  tasks:T[]
  asList?:boolean
  label:string
  children:(task:T,firstId?:string)=>ReactNode
}){
  const [limit,setLimit]=useState(batchSize)
  const firstId=useId()
  useLayoutEffect(()=>{
    if(limit===batchSize)return
    const row=document.getElementById(firstId)
    const target=row?.matches('button,input')?row:row?.querySelector<HTMLElement>('input,button')
    target?.focus()
  },[limit,firstId])
  const rows=tasks.slice(0,limit).map((task,index)=>children(task,
    limit>batchSize&&index===limit-batchSize?firstId:undefined))
  const more=tasks.length>limit&&<button type="button" className="mini-action" aria-description={label}
    onClick={()=>setLimit(limit+batchSize)}>Show more tasks · {limit} of {tasks.length} shown</button>
  return asList?<ul>{rows}{more&&<li>{more}</li>}</ul>:<>{rows}{more}</>
}
