import {ViewSkeleton} from './ViewSkeleton'
import {desktop} from '../lib/db'
import {WindowBar} from './WindowBar'
import {Daily,type DailyDrafts} from '../features/daily/Daily'
import {EditorHost} from '../components/ui/Editor'
import {DailyBar} from '../features/daily/DailyBar'
import {day} from '../lib/date'
import {DayStrip} from '../features/home/DayStrip'
import {Component,lazy,Suspense,type ReactNode,useId,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {Moon,Sun,SlidersHorizontal,ChevronDown} from 'lucide-react'
import {useToday} from '../lib/useToday'

import {TaskContext,useTaskData,categoriesOf} from '../features/tasks/queries'
import {Folder} from '../features/backup/Folder'
import {useTheme,setTheme} from '../features/settings/queries'
import {useAreaData,AreasContext} from '../features/tasks/areas'
import {usePreferenceData,PreferencesContext} from '../features/settings/preferences'
import {LayoutEditor} from '../features/home/LayoutEditor'
import {useLayouts,storeLayouts,type Layouts} from '../features/home/layout'
import {AreaSelect} from '../features/tasks/AreaControls'
import '../forms.css'
import './workspace.css'
import '../features/home/home.css'
import {AppearanceMenu,Wallpaper} from '../features/settings/Appearance'
import './themes.css'
import {capture,useDesign,defaultOverview,type Design} from '../features/settings/studioModel'
import type {Id} from '../features/home/layout'
import {Paintbrush} from 'lucide-react'
import './studio.css'
import './depth.css'
import './toolbar.css'
import {revealTheme,themeIsLight} from './themeReveal'
import {FieldFeedback} from '../components/ui/FieldFeedback'

const Calendar=lazy(()=>import('../features/calendar/Calendar').then(m=>({default:m.Calendar})))
const History=lazy(()=>import('../features/history/History').then(m=>({default:m.History})))
const Home=lazy(()=>import('../features/home/Home').then(m=>({default:m.Home})))
const TaskSpace=lazy(()=>import('../features/tasks/TaskSpace').then(m=>({default:m.TaskSpace})))
const SettingsPanel=lazy(()=>import('../features/settings/Settings').then(m=>({default:m.SettingsPanel})))
const Studio=lazy(()=>import('../features/settings/Studio').then(m=>({default:m.Studio})))

class ViewBoundary extends Component<{view:string;children:ReactNode;exit?:()=>void}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){
    if(this.state.failed)return <section role="alert" className={this.props.exit?'studio':'day-note'}>
      <p>Couldn’t open this view. Check your connection and reload vOS.</p>
      {this.props.exit&&<button className="control" onClick={this.props.exit}>Back to dashboard</button>}
      <button className="control" onClick={()=>location.reload()}>Reload vOS</button>
    </section>
    return <Suspense fallback={<ViewSkeleton view={this.props.view}/>}>{this.props.children}</Suspense>
  }
}

type Route={page:string;taskId?:string;focusAgenda?:boolean}
type WorkspaceView={route:Route;selectedDate:string;backlog:boolean;picked?:Date}

function initialView():WorkspaceView{
  return {route:{page:'Today'},selectedDate:day(),backlog:false}
}

export default function App(){
  const [draft,setDraft]=useState<Layouts>()
  const [savingLayout,markSavingLayout]=useState(false)
  const [preferenceIssue,reportPreferenceIssue]=useState('')
  const [layoutIssue,reportLayoutIssue]=useState('')
  const layoutMessageId=useId()
  const customizationTrigger=useRef<HTMLButtonElement>(null)
  const cancelArrange=useRef<HTMLButtonElement>(null)
  const saveArrange=useRef<HTMLButtonElement>(null)
  const wasArranging=useRef(false)
  const arranging=!!draft
  useLayoutEffect(()=>{
    if(arranging){wasArranging.current=true;cancelArrange.current?.focus()}
    else if(wasArranging.current){wasArranging.current=false;customizationTrigger.current?.focus()}
  },[arranging])
  useLayoutEffect(()=>{
    if(layoutIssue&&!savingLayout)saveArrange.current?.focus({preventScroll:true})
  },[layoutIssue,savingLayout])
  function adjust(layout?:Layouts){
    setDraft(layout)
    reportLayoutIssue('')
  }
  async function saveAdjustment(){
    if(!draft||savingLayout)return
    markSavingLayout(true)
    reportLayoutIssue('')
    try{await storeLayouts(draft);adjust()}
    catch{reportLayoutIssue('Could not save layout. Your changes are still here. Try again.')}
    finally{markSavingLayout(false)}
  }
  const [view,setView]=useState(initialView)
  const {route,selectedDate,backlog,picked}=view
  const historyFocus=useRef(false)
  const [dailyDrafts]=useState<DailyDrafts>(()=>new Map())
  useLayoutEffect(()=>{
    if(desktop)return
    function restore(event:PopStateEvent){
      const previous:WorkspaceView=event.state?.vosView??initialView()
      historyFocus.current=true
      setView(previous)
    }
    window.addEventListener('popstate',restore)
    return ()=>window.removeEventListener('popstate',restore)
  },[])
  useLayoutEffect(()=>{
    if(desktop)return
    const saved={...view,route:{...view.route,focusAgenda:undefined}}
    history.replaceState({...history.state,vosView:saved},'')
  },[view])
  const setDate=(selectedDate:string)=>setView(current=>({...current,selectedDate}))
  const showBacklog=(backlog:boolean)=>setView(current=>({...current,backlog}))
  const pickDay=(picked?:Date)=>setView(current=>({...current,picked}))
  function navigate(next:WorkspaceView){
    if(!desktop&&(next.route.page!==route.page||next.route.taskId!==route.taskId))history.pushState(null,'')
    setView(next)
  }
  function select(page:string){
    navigate({...view,route:{page},backlog:false,picked:page==='Today'?undefined:picked,
      selectedDate:page==='Calendar'&&picked?day(picked):selectedDate})
    window.scrollTo(0,0)
  }
  function openCalendar(value:string){
    navigate({...view,selectedDate:value,route:{page:'Calendar',focusAgenda:true}})
  }
  const openTask=(taskId:string)=>navigate({...view,route:{page:'Tasks',taskId}})
  const [tab,setTab]=useState('Appearance')
  const savedLight=useTheme()
  const savedPrefs=usePreferenceData()
  // A non-sensitive paint hint only. The saved workspace still owns the theme.
  useLayoutEffect(()=>{
    if(savedLight===undefined)return
    try{
      localStorage.setItem('vos.launch',JSON.stringify({light:savedLight,still:savedPrefs.motionIntensity==='Off'}))
    }catch{/* Private storage can be unavailable. Startup uses its default palette. */}
  },[savedLight,savedPrefs.motionIntensity])
  const active=useDesign(savedPrefs.studioId)
  const [preview,edit]=useState<Design>()
  // The studio uses Home as a preview canvas, not as a navigation action.
  const {page,taskId,focusAgenda}:Route=preview||arranging?{page:'Home'}:route
  const viewName=preview?'Theme Studio':arranging?'Adjust Home':page==='Today'&&backlog?'Backlog':
    page==='Settings'?tab+' settings':page==='Home'?'Custom dashboard':page
  useLayoutEffect(()=>{document.title=viewName+' · vOS'},[viewName])
  const customizationMenu=useRef<HTMLDivElement>(null)
  const studioScroll=useRef<number|null>(null)
  useLayoutEffect(()=>{
    if(preview||studioScroll.current===null)return
    window.scrollTo(0,studioScroll.current)
    studioScroll.current=null
    customizationTrigger.current?.focus({preventScroll:true})
  },[preview])
  const design=preview??active
  const [target,pick]=useState<Id>('focus')
  const prefs=preview?{...savedPrefs,...preview.base}:savedPrefs
  const light=preview?preview.base.theme==='light':savedLight
  const alpine=prefs.look==='Classic'&&prefs.background==='Plain'
  const appearance={
    'data-intensity':prefs.motionIntensity,'data-accent':prefs.accent,'data-corners':prefs.corners,
    'data-look':prefs.look,'data-background':prefs.background,'data-surface':prefs.surface,
    'data-density':prefs.density,'data-size':prefs.size
  }
  const areas=useAreaData()
  const layouts=useLayouts()
  const taskData=useTaskData(areas?.active.id)
  const tasks=taskData.allTasks
  const categories=useMemo(()=>categoriesOf(tasks??[]),[tasks])
  useLayoutEffect(()=>{
    if(!historyFocus.current||preview||arranging||!areas||!tasks||savedLight===undefined)return
    historyFocus.current=false
    document.getElementById('main')?.focus({preventScroll:true})
  },[view,preview,arranging,areas,tasks,savedLight])
  const ThemeIcon=light?Moon:Sun
  const today=useToday()
  const greeting=today.getHours()<12?'Good morning':today.getHours()<18?'Good afternoon':'Good evening'
  const subtitle=prefs.subtitle.trim()
  const customSubtitle=subtitle.toLowerCase()==='work dashboard'?'':subtitle
  if(!areas||!tasks||savedLight===undefined)return null
  const content=<ViewBoundary key={page} view={page}>
      {page==='Calendar'&&<Calendar selected={selectedDate} select={setDate} today={today} openTask={openTask} focusAgenda={focusAgenda}/>}
      {page==='Tasks'&&<TaskSpace key={taskId??'tasks'} openedTask={taskId} openCalendar={openCalendar}/>}
      {page==='History'&&<History/>}
      {page==='Settings'&&<SettingsPanel tab={tab} select={setTab}/>}
  </ViewBoundary>
  const home=page==='Home'
  const tools=page!=='Today'
  return <TaskContext.Provider value={taskData}><AreasContext.Provider value={areas}><PreferencesContext.Provider value={prefs}>
    <div className={light?'shell alpine light':'shell alpine'} data-page={page} {...appearance} data-scenery={alpine&&!light?'':undefined} data-daylight={alpine&&light?'':undefined}
    data-desktop={desktop}>
    {!alpine&&<Wallpaper background={prefs.background} override={design?.wallpaper}/>}
    <a className="skip-link" href="#main" onClick={event=>{
      if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return
      const target=document.getElementById('main')
      if(!target)return
      event.preventDefault()
      target.focus()
    }}>Skip to main content</a>
    {import.meta.env.MODE==='desktop'&&desktop&&<WindowBar/>}
    <span className="sr-only" role="status">{viewName}</span>
    <main id={home?'main':undefined} tabIndex={-1} data-studio={!!preview}><EditorHost>
      {!preview&&!draft&&<DailyBar page={page} select={select} categories={categories} date={page==='Calendar'?selectedDate:undefined} plan={page==='Today'&&!backlog?day(picked??today):undefined}/>}
      {tools&&<header className="workspace-heading" id={home?undefined:'main'} tabIndex={-1}>
        <div className="workspace-title">
          {!home?<h1>{page}</h1>:prefs.greeting==='Show'?<>
            <h1>{greeting}</h1>
            {customSubtitle&&<div className="eyebrow">{customSubtitle.replace(/[.]+$/,'')}</div>}
          </>:<h1 className="sr-only">Home</h1>}
        </div>
      {preview?null:draft?<div className="toolbar adjusting" role="group" aria-label="Adjust Home">
        <strong>Adjust Home</strong><small>Drag corners to resize or use arrow keys. Double-click for auto height.</small>
        <button ref={cancelArrange} className="control ml-auto" disabled={savingLayout} onClick={()=>adjust()}>Cancel</button>
        <button ref={saveArrange} className="add" disabled={savingLayout} aria-describedby={layoutIssue?layoutMessageId:undefined}
          onClick={()=>void saveAdjustment()}>{savingLayout?'Saving…':'Save layout'}</button>
        {layoutIssue&&<FieldFeedback id={layoutMessageId} className="basis-full">{layoutIssue}</FieldFeedback>}
      </div>:<div className="toolbar workspace-actions" role="group" aria-label="Workspace actions">
        {(home||page==='History'||page==='Calendar')&&<div className="workspace-context"><AreaSelect/></div>}
        <button ref={customizationTrigger} className="control customization-trigger" type="button" popoverTarget="workspace-customization">
          <SlidersHorizontal size={16}/><span>Customization</span><ChevronDown size={14} className="customization-chevron"/>
        </button>
        <div id="workspace-customization" className="customization-menu" ref={customizationMenu} role="group" aria-label="Customization options" popover="auto" onKeyDown={event=>{
          if(event.key==='Escape'&&!event.defaultPrevented&&!(event.target as HTMLElement).closest('dialog[open]')){
            event.preventDefault()
            event.currentTarget.hidePopover()
            customizationTrigger.current?.focus({preventScroll:true})
          }
        }}>
          {layouts&&home&&<>
            {layouts.items.length>1&&<select aria-label="Active layout" value={layouts.active} onChange={e=>storeLayouts({...layouts,active:e.target.value})}>
              {layouts.items.map(l=><option key={l.name}>{l.name}</option>)}</select>}
            <LayoutEditor layouts={layouts} adjust={adjust} triggerClassName="customization-item"/>
          </>}
          {layouts&&<button className="control customization-item" type="button" onClick={()=>{
            customizationMenu.current?.hidePopover()
            const layout=layouts.items.find(l=>l.name===layouts.active)!
            pick(layout.tiles.find(t=>!t.hidden)!.id)
            edit({visual:active?.visual,motion:active?.motion,rail:active?.rail,wallpaper:active?.wallpaper,id:active?.id??'',name:active?.name??'',cards:active?.cards??{},base:capture(savedPrefs,!!savedLight)})
            studioScroll.current=window.scrollY
            // A calendar handoff already focused its agenda before the studio opened.
            if(route.focusAgenda)setView(current=>({...current,route:{...current.route,focusAgenda:false}}))
            window.scrollTo(0,0)
          }}><Paintbrush size={16}/>Theme Studio</button>}
          <AppearanceMenu/>
          <button className="control customization-item" type="button" onClick={event=>{
            reportPreferenceIssue('')
            void revealTheme(event.currentTarget,!!light,()=>setTheme(!light),()=>themeIsLight()===!light,event)
              .catch(()=>reportPreferenceIssue('Could not save the theme. Check storage and try again.'))
            customizationMenu.current?.hidePopover()
            customizationTrigger.current?.focus({preventScroll:true})
          }}><ThemeIcon size={17}/>{light?'Use dark theme':'Use light theme'}</button>
        </div>
      </div>}
      </header>}
      {preferenceIssue&&<FieldFeedback>{preferenceIssue}</FieldFeedback>}
      {page==='Today'&&<Daily key={areas.active.id} drafts={dailyDrafts} backlog={backlog} showBacklog={showBacklog} picked={picked} pick={pickDay} today={today} openCalendar={openCalendar}/>}
      {home&&<DayStrip openCalendar={openCalendar} config={design?.rail??defaultOverview} today={today} openTasks={()=>select('Tasks')} inert={!!draft||!!preview}/>}
      {home&&<ViewBoundary view="Home"><Home openTask={!preview&&!draft?openTask:undefined} openCalendar={!preview&&!draft?openCalendar:undefined} saved={layouts} design={preview??active} pick={preview?pick:undefined} selected={target} today={today} draft={draft} adjust={adjust}/></ViewBoundary>}

      {content}
      <Folder visible={page==='Settings'&&tab==='Backup'}/>
    </EditorHost></main>
    {preview&&layouts&&<ViewBoundary view="Studio" exit={()=>edit(undefined)}><Studio value={preview} edit={edit} selected={target} pick={pick}
      tiles={layouts.items.find(l=>l.name===layouts.active)!.tiles} close={()=>{edit(undefined)}}/></ViewBoundary>}
  </div></PreferencesContext.Provider></AreasContext.Provider></TaskContext.Provider>
}
