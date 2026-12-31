import {BookOpen,DatabaseBackup,Flag,Folder,LayoutGrid,MonitorCog,Palette,Tags,Target} from 'lucide-react'

export const settingsTabs=[
  {name:'Appearance',icon:Palette,detail:'Theme and finish'},
  {name:'Home cards',icon:LayoutGrid,detail:'Layout and summaries'},
  {name:'Task defaults',icon:Flag,detail:'New task behavior'},
  {name:'Focus & goals',icon:Target,detail:'Timer and weekly targets'},
  {name:'Work areas',icon:Folder,detail:'Areas, stages and charts'},
  {name:'Fields & labels',icon:Tags,detail:'Tags and custom values'},
  {name:'Backup',icon:DatabaseBackup,detail:'Export and restore'},
  {name:'Startup',icon:MonitorCog,detail:'Windows launch'},
  {name:'Guide',icon:BookOpen,detail:'Using vOS and managing local data'},
] as const


const visualTabs=['Home cards','Task defaults','Focus & goals'] as const
export type VisualTab=typeof visualTabs[number]
export const isVisualTab=(tab:string):tab is VisualTab=>visualTabs.some(name=>name===tab)
