import {useLayoutEffect,useRef,useState} from 'react'
import {db,writeCore} from '../../lib/db'
import {useAllTasks} from '../tasks/queries'
import {Card} from '../../components/ui/card'

export function Management(){
  const tasks=useAllTasks()??[]
  const [mode,set]=useState('Categories')
  const tags=mode==='Tags'
  const counts=new Map<string,number>()
  for(const task of tasks){
    const labels=tags?new Set(task.tags):task.category?[task.category]:[]
    for(const label of labels)counts.set(label,(counts.get(label)??0)+1)
  }
  const items=[...counts.keys()].sort()
  const [edit,open]=useState<{old:string;remove:boolean}>()
  const [name,change]=useState('')
  const [busy,saving]=useState(false)
  const [error,fail]=useState('')
  const modal=useRef<HTMLDialogElement>(null)
  const type=useRef<HTMLSelectElement>(null)
  useLayoutEffect(()=>{if(edit)modal.current?.showModal()},[edit])
  function start(old:string,remove=false){
    change(remove?'':old)
    fail('')
    open({old,remove})
  }
  async function rename(){
    if(!edit||busy)return
    const {old,remove}=edit
    const next=name.trim()
    if(!remove&&(!next||next===old))return
    saving(true)
    try{
      await writeCore(()=>db.transaction('rw',db.tasks,db.settings,async()=>{
        const affected=tags?db.tasks.where('tags').equals(old):db.tasks.where('category').equals(old)
        await affected.modify(t=>{
          if(tags)t.tags=[...new Set(t.tags?.map(x=>x===old?next:x).filter(Boolean))]
          else t.category=next||undefined
          t.updatedAt=new Date().toISOString()
        })
        if(!tags&&(await db.settings.get('category'))?.value===old)await db.settings.put({key:'category',value:next})
      }))
      modal.current?.close()
      type.current?.focus()
    }catch{fail('Could not update this label. Try again.')}
    finally{saving(false)}
  }
  return <Card><div className="bar"><h2>Manage labels</h2>
    <select ref={type} aria-label="Label type" value={mode} onChange={e=>set(e.target.value)}><option>Categories</option><option>Tags</option></select></div>
    {items.map(item=><div key={item} className="item"><b className="grow">{item}</b>
      <small>{counts.get(item)} {counts.get(item)===1?'task':'tasks'}</small>
      <button onClick={()=>start(item)}>Rename</button>
      <button className="danger" onClick={()=>start(item,true)}>Remove</button></div>)}
    {edit&&<dialog className="action-dialog" ref={modal} aria-labelledby="label-action"
      onCancel={event=>{if(busy)event.preventDefault()}} onClose={()=>open(undefined)}>
      <form onSubmit={event=>{event.preventDefault();void rename()}}>
        <h2 id="label-action">{edit.remove?'Remove':'Rename'} “{edit.old}” across all tasks?</h2>
        {!edit.remove&&<label>New name<input required value={name} onChange={event=>change(event.target.value)}/></label>}
        {!edit.remove&&name.trim()!==edit.old&&items.includes(name.trim())&&<p role="status">This will merge both labels.</p>}
        {error&&<p role="alert">{error}</p>}
        <div className="bar">
          <button type="button" className="control" disabled={busy} onClick={()=>modal.current?.close()}>Cancel</button>
          <button className={edit.remove?'danger':'add'} disabled={busy||(!edit.remove&&(!name.trim()||name.trim()===edit.old))}>{edit.remove?'Remove':'Save'}</button>
        </div>
      </form>
    </dialog>}
  </Card>
}
