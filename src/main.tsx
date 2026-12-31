import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app/App.tsx'
import {NativeWorkspace} from './NativeWorkspace'
import {desktop} from './lib/db'

import './app/tokens.css'
import './app/controls.css'
import './app/components.css'
import './app/frame.css'
import './features/daily/daily.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {desktop?<NativeWorkspace/>:<App/>}
  </StrictMode>,
)
