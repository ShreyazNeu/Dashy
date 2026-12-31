export const validMinutes=(value:number)=>Number.isSafeInteger(value)&&value>0
export class InvalidEstimate extends Error {
  constructor(){super('Enter a positive whole number of minutes or clear the estimate in Task defaults.')}
}

export type Task = {
  id:string
  title:string
  notes?:string
  dueAt?:string
  plannedFor?:string
  completedAt?:string
  createdAt:string
  updatedAt:string
  custom?:Record<string,string[]>
  areaId?:string
  stageId?:string
  category?:string
  color?:string
  priority?:'Low'|'Normal'|'High'
  minutes?:number
  pinned?:boolean
  tags?:string[]
  steps?:{id:string;title:string;done:boolean}[]
}
