import {useState} from 'react'
import {UnavailableAssignment} from './areas'
import {FieldFeedback} from '../../components/ui/FieldFeedback'

// Keep rapid toggles independent. Dexie serializes mutations on the live task.
export function useTaskWrite(){
  const [failure,setFailure]=useState('')
  async function write(operation:PromiseLike<unknown>){
    setFailure('')
    try{await operation}
    catch(error){setFailure(error instanceof UnavailableAssignment?error.message:'Could not save the task change. Check storage and try again.')}
  }
  const feedback=failure&&<FieldFeedback>{failure}</FieldFeedback>
  return {write,feedback}
}
