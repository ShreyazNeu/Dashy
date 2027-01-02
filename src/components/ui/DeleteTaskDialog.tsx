import {useId,useLayoutEffect,useRef,useState} from 'react'
import {Trash2} from 'lucide-react'

type Props={title:string;remove:()=>Promise<unknown>;cancel:()=>void;removed?:()=>void}

export function DeleteTaskDialog({title,remove,cancel,removed}:Props){
  const dialog=useRef<HTMLDialogElement>(null)
  const description=useId()
  const [busy,setBusy]=useState(false)
  const [error,fail]=useState(false)
  useLayoutEffect(()=>{dialog.current?.showModal()},[])
  async function confirm(){
    if(busy)return
    setBusy(true)
    fail(false)
    try{await remove()}
    catch{fail(true);setBusy(false);return}
    dialog.current?.close()
    removed?.()
  }
  return <dialog ref={dialog} className="action-dialog" aria-label="Delete task" aria-describedby={description}
    onCancel={event=>{if(busy)event.preventDefault()}} onClose={cancel}>
    <h2><Trash2 size={18} aria-hidden="true"/> Delete task?</h2>
    <div id={description}>
      <p>“{title}” and any subtasks will be permanently deleted.</p>
    </div>
    {error&&<p role="alert">Could not delete this task. Try again.</p>}
    <div className="bar">
      <button type="button" className="control" disabled={busy} onClick={()=>dialog.current?.close()}>Cancel</button>
      <button type="button" className="danger" disabled={busy} onClick={()=>void confirm()}>{busy?'Deleting…':'Delete task'}</button>
    </div>
  </dialog>
}
