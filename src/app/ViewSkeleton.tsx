import './skeleton.css'

export function ViewSkeleton({view}:{view:string}){
  const calendar=view==='Calendar'
  const panels=view==='Home'?3:view==='Studio'?1:2
  return <div role="status" className="view-skeleton" data-view={view}>
    <span className="sr-only">Loading {view}…</span>
    {Array.from({length:panels},(_,i)=>
      <div key={i} aria-hidden="true">
        <b/>
        {calendar&&i===0
          ? <div className="skeleton-days">{Array.from({length:35},(_,day)=><i key={day}/>)}</div>
          : Array.from({length:5},(_,row)=><span key={row}><i/><i/></span>)}
      </div>)}
  </div>
}
