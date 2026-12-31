import type {Finish} from './studioModel'

function rgb(hex:string){
  return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
}

function luminance(channels:number[]){
  const [r,g,b]=channels.map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4)
  return .2126*r+.7152*g+.0722*b
}

export function finishContrast(f:Finish){
  const blended=f.pattern==='Gradient'||f.pattern==='Mesh'
  const colors=[f.text,f.accent,f.fill,blended?f.end:f.fill]
  if(colors.some(c=>!/^#[0-9a-f]{6}$/i.test(c)))return
  const [text,accent,a,b]=colors.map(rgb)
  // Every sRGB blend lies inside these channel bounds, even over arbitrary
  // photo pixels. This is a conservative floor, not a sampled image average.
  function range(transparency:number){
    const t=transparency/100
    const low=luminance(a.map((c,i)=>Math.min(c,b[i])*(1-t)))
    const high=luminance(a.map((c,i)=>Math.max(c,b[i])*(1-t)+t))
    return (channels:number[])=>{
      const ink=luminance(channels)
      return Math.max(1,(low+.05)/(ink+.05),(ink+.05)/(high+.05))
    }
  }
  // Match the secondary label mix on custom tiles in studio.css.
  const muted=(ink:number[])=>ink.map((c,i)=>c*.8+a[i]*.2)
  const contrast=range(f.transparency)
  const main=contrast(text)
  const secondary=contrast(muted(text))
  const accentRatio=contrast(accent)
  const ratio=Math.min(main,secondary,accentRatio)
  let repair:Pick<Finish,'text'|'transparency'>|undefined
  if(ratio<4.5){
    // Keep the chosen text first. If even an opaque fill fails, try black or white.
    const candidates=[f.text,'#000000','#ffffff']
    const accentPossible=range(0)(accent)>=4.6
    for(const color of candidates){
      const ink=rgb(color)
      const dim=muted(ink)
      for(let transparency=Math.floor(f.transparency);transparency>=0;transparency--){
        const test=range(transparency)
        if(test(ink)<4.6||test(dim)<4.6||(accentPossible&&test(accent)<4.6))continue
        if(color!==f.text||transparency!==f.transparency)repair={transparency,text:color}
        break
      }
      if(repair||Math.min(main,secondary)>=4.5&&!accentPossible)break
    }
  }
  return {ratio,repair,accentRatio,main,secondary,variable:blended||f.transparency>0}
}
