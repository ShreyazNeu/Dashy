// Stored with earlier Studio themes. Keep legacy fields intact on save and export.
export const objects=['Planet','Crystal','Gyroscope','Knot','Helix','Bloom'] as const
export type Visual={
  object:typeof objects[number]
  body:string; trim:string; light:string
  brightness:number; direction:number; ambient:number; gloss:number
  scale:number; tilt:number; yaw:number
  animation:'Spin'|'Float'|'Pulse'|'Orbit'|'Object-specific'|'Still'; speed:number; reverse:boolean; orbit:boolean
}
