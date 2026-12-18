import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Terapkan tema tersimpan sebelum render pertama (anti-flash)
try {
  const savedTheme = JSON.parse(localStorage.getItem('crp-theme') ?? '"light"')
  if (savedTheme === 'dark') document.documentElement.classList.add('dark')
} catch {
  // abaikan
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

