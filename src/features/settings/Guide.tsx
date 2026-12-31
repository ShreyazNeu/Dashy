import {Card} from '../../components/ui/card'
import {chapters} from './guideChapters'

export function Guide(){
  return <Card className="workspace-guide">
    <h2>Workspace guide</h2>
    {chapters.map(([title,paragraphs])=><details key={title}>
      <summary>{title}</summary>
      {paragraphs.map(text=><p key={text}>{text}</p>)}
    </details>)}
  </Card>
}
