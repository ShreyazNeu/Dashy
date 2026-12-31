import {CalendarIcon} from '../../components/ui/Iconaut'
import {usePreferences} from '../settings/preferences'
import {Assignment} from './AreaControls'
import {CustomInputs} from './FieldControls'
import {lazy,Suspense,useId,useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {Plus,X,ChevronUp,ChevronDown} from 'lucide-react'
import {Details} from '../../components/ui/Details'
import {Editor} from '../../components/ui/Editor'
import {FieldFeedback} from '../../components/ui/FieldFeedback'
import {UnavailableAssignment} from './areas'
import {UnavailableTime} from '../calendar/schedule'
import {ScheduleChangedError,deleteTask,saveTask,taskDueInput,TaskAssignmentChangedError,TaskConflictError,TaskUnavailableError} from './queries'
import {InvalidEstimate,type Task} from './model'

const DatePicker=lazy(()=>import('../calendar/DatePicker'))

function Steps({task}:{task?:Task}){
  const [rows,set]=useState(task?.steps??[])
  const focusNext=useRef<string|null>(null)
  const stepInputs=useRef(new Map<string,HTMLInputElement>())
  const addButton=useRef<HTMLButtonElement>(null)
  useLayoutEffect(()=>{
    if(focusNext.current===null)return
    const target=focusNext.current?stepInputs.current.get(focusNext.current):addButton.current
    target?.focus()
    focusNext.current=null
  },[rows])
  function move(i:number,by:number){
    const next=rows.slice()
    next.splice(i+by,0,...next.splice(i,1))
    set(next)
  }
  return <fieldset className="steps"><legend>Subtasks · {rows.filter(s=>s.done).length}/{rows.length}</legend>
    {rows.map((s,i)=><div key={s.id} className="flex items-center gap-2">
      <input type="checkbox" aria-label={'Complete subtask '+(i+1)} checked={s.done} onChange={()=>set(rows.map(r=>r===s?{...r,done:!r.done}:r))}/>
      <input ref={el=>{if(el)stepInputs.current.set(s.id,el);else stepInputs.current.delete(s.id)}} aria-label={'Subtask '+(i+1)} placeholder="Next step" value={s.title} onChange={e=>set(rows.map(r=>r===s?{...r,title:e.target.value}:r))}/>
      <button type="button" disabled={!i} aria-label="Move step up" onClick={()=>move(i,-1)}><ChevronUp size={16}/></button>
      <button type="button" disabled={i===rows.length-1} aria-label="Move step down" onClick={()=>move(i,1)}><ChevronDown size={16}/></button>
      <button type="button" aria-label="Remove subtask" onClick={()=>{
        focusNext.current=rows[i+1]?.id??rows[i-1]?.id??''
        set(rows.filter(r=>r!==s))
      }}><X size={16}/></button>
    </div>)}
    <input type="hidden" name="steps" value={JSON.stringify(rows.map(r=>({...r,title:r.title.trim()})).filter(r=>r.title))}/>
    <button type="button" className="flex gap-1 items-center" ref={addButton} onClick={()=>{
      const id=crypto.randomUUID()
      focusNext.current=id
      set(current=>[...current,{id,title:'',done:false}])
    }}><Plus size={14}/>Add subtask</button>
  </fieldset>
}
function DueField({value}:{value:string}){
  const id=useId()
  const [error,fail]=useState('')
  const [due,change]=useState(value)
  const [picking,show]=useState(false)
  const [initial,setInitial]=useState('')
  const input=useRef<HTMLInputElement>(null)
  return <div className="task-due-field">
    <label htmlFor={id+'-due'}>Due date and time</label>
    <div className="due-control">
      <input id={id+'-due'} ref={input} name="due" value={due} placeholder="YYYY-MM-DD HH:MM"
        pattern="[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}[T ]([01][0-9]|2[0-3]):[0-5][0-9]"
        aria-invalid={error?true:undefined} aria-describedby={error?id:undefined}
        onInvalid={event=>{
          event.preventDefault()
          const field=event.currentTarget
          fail(/^0/.test(due)?'Choose a due date between the years 1000 and 9999.':'Use YYYY-MM-DD HH:MM or choose a date and time.')
          if(!field.form?.querySelector('input[name=title]:invalid'))requestAnimationFrame(()=>field.focus())
        }}
        onChange={event=>{change(event.target.value);fail('')}}/>
      <button type="button" aria-haspopup="dialog" aria-label="Choose due date and time" onClick={()=>{setInitial(input.current?.validity.valid&&Number.isFinite(Date.parse(due.slice(0,10)+'T12:00'))?due:'');show(true)}}>
        <CalendarIcon/>
      </button>
    </div>
    {picking&&<Suspense fallback={<span role="status">Opening calendar…</span>}>
      <DatePicker timed value={initial} close={()=>show(false)}
        select={next=>{change(next);fail('')}}/>
    </Suspense>}
    <FieldFeedback id={id}>{error}</FieldFeedback>
  </div>
}
export function TaskEditor({task,categories=[],trigger,pinned=false,defaultDate,defaultPlan,removeTask}:{defaultPlan?:string;defaultDate?:string;task?:Task;categories?:string[];trigger?:ReactNode;pinned?:boolean;removeTask?:()=>Promise<unknown>}){
  const prefs=usePreferences()
  return <Editor kind="task" title={task?.title} trigger={trigger} save={data=>saveTask(data,task)}
    describeFailure={error=>{
      if(error instanceof InvalidEstimate||error instanceof UnavailableTime||error instanceof UnavailableAssignment)return error.message
      if(error instanceof TaskConflictError)return 'This task changed elsewhere. Copy your edits and reopen the task to compare them.'
      if(error instanceof ScheduleChangedError)return 'The schedule changed elsewhere. Reopen this task before changing its date.'
      if(error instanceof TaskUnavailableError)return 'This task no longer exists. Your draft is still open so you can copy your changes.'
      if(error instanceof TaskAssignmentChangedError)return 'This task moved to another work area. Your draft is still open. Reopen the task to choose a stage there.'
    }}
    remove={task?(removeTask??(()=>deleteTask(task.id))):undefined}>
    <section>
      {defaultPlan&&<label className="inline-check"><input type="checkbox" name="plannedFor" value={defaultPlan} defaultChecked/>Plan for {defaultPlan} if no deadline is set</label>}
      {task?.plannedFor&&<p>Planned for {task.plannedFor}. Adding a deadline replaces this date.</p>}
      <Assignment task={task}/>
      <Details item={task??{category:prefs.category,color:prefs.color}} categories={categories}/>
      <div className="pair">
        <label>Priority<select name="priority" defaultValue={task?.priority??(task?'Normal':prefs.priority)}>
          {['High','Normal','Low'].map(p=><option key={p}>{p}</option>)}</select></label>
        <label>Estimate (minutes)<input type="number" min="1" max={Number.MAX_SAFE_INTEGER} name="minutes" placeholder="30" defaultValue={task?task.minutes:prefs.estimate}/></label>
      </div>
      <div className="pair">
        <DueField value={taskDueInput(task?.dueAt)||(defaultDate?defaultDate+'T09:00':'')}/>
        <label>Tags<input name="tags" placeholder="Separate with commas" defaultValue={task?.tags?.join(', ')}/></label>
      </div>
      <label className="inline-check"><input type="checkbox" name="pinned" defaultChecked={task?!!task.pinned:pinned||prefs.autoPin==='Yes'}/>Pin to today’s focus</label>
    </section>
    <details className="task-extras" open={!!(task?.notes||task?.steps?.length||Object.keys(task?.custom??{}).length)}>
      <summary>Subtasks, notes and custom fields</summary>
      <div>
        <Steps task={task}/>
        <label>Notes<textarea name="notes" rows={2} placeholder="Add context or a link" defaultValue={task?.notes}/></label>
        <CustomInputs task={task}/>
      </div>
    </details>
  </Editor>
}
