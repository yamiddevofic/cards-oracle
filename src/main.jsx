import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { loadPreferences } from './reading/preferences'

loadPreferences().then(initialPreferences => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App initialPreferences={initialPreferences} />
    </StrictMode>,
  )
})
