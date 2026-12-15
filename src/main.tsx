import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import './styles/fonts.css'
import './styles/base.css'
import './styles/hud.css'
import './styles/settings.css'
import './styles/menus.css'
import './styles/gallery.css'
import './styles/polish.css'
import './styles/stage11.css'
import './styles/stage12.css'

const root = document.getElementById('root')
if (!root) throw new Error('Missing app root')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
