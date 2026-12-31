import {day} from '../../lib/date'

export const calendarMin='1000-01-01'
export const calendarMax='9999-12-31'
export const calendarYear=(date:Date)=>date.getFullYear()>=1000&&date.getFullYear()<=9999

export const localClock=(iso?:string)=>iso?new Date(iso).toTimeString().slice(0,5):'09:00'

export class UnavailableTime extends Error {
  constructor(){super('That local date or time is unavailable. Choose another date or time.')}
}

// Date silently advances through a missing hour. Require the requested local
// minute to survive conversion. A date without a time remains a calendar day.
export function localSchedule(date:string,time:string){
  if(!date&&!time)return {dueAt:undefined,plannedFor:undefined}
  const local=new Date(date+'T'+(time||'12:00'))
  if(!calendarYear(local)||day(local)!==date||(time&&localClock(local.toISOString())!==time)){
    throw new UnavailableTime()
  }
  return {dueAt:time?local.toISOString():undefined,plannedFor:time?undefined:date}
}
