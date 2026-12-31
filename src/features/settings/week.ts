import {usePreferences} from './preferences'
import {day} from '../../lib/date'
export const weekdays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
export function weekDates(today:Date,start:string){
  const offset=(today.getDay()-Math.max(0,weekdays.indexOf(start))+7)%7
  return Array.from({length:7},(_,i)=>new Date(today.getFullYear(),today.getMonth(),today.getDate()-offset+i,12))
}
export function useWeek(today:Date){
  return weekDates(today,usePreferences().weekStart).map(date=>day(date))
}
