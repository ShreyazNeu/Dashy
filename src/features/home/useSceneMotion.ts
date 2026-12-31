import {useSyncExternalStore} from 'react'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function subscribe(fn:()=>void){reduced.addEventListener('change',fn);return ()=>reduced.removeEventListener('change',fn)}
export function useSceneMotion(setting:string){
  const reduce=useSyncExternalStore(subscribe,()=>reduced.matches)
  const intensity=reduce||setting==='Off'?0:setting==='Expressive'?1.5:setting==='Balanced'?1:.5
  return {reduce,intensity}
}
