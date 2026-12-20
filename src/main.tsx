import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { ThemeProvider } from './lib/theme-provider'
import { PwaUpdate } from '@/components/pwa-update'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
      <PwaUpdate />
    </ThemeProvider>
  </StrictMode>,
)
