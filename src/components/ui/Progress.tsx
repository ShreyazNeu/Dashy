// Adapted from shadcn/ui Progress (MIT). See public/ui-licenses.txt.
import * as ProgressPrimitive from '@radix-ui/react-progress'

type Props={value:number;className:string;vertical?:boolean;label?:string}

export function Progress({value,className,vertical,label}:Props){
  const fraction=Math.min(1,Math.max(0,value))
  // Inside a day button, its accessible name already describes the fraction.
  return <ProgressPrimitive.Root asChild data-slot="progress" className={className}
    value={fraction*100} aria-label={label} aria-hidden={label?undefined:true}>
    <span>
      <ProgressPrimitive.Indicator asChild data-slot="progress-indicator"
        style={{transform:(vertical?'scaleY(':'scaleX(')+fraction+')'}}>
        <i/>
      </ProgressPrimitive.Indicator>
    </span>
  </ProgressPrimitive.Root>
}
