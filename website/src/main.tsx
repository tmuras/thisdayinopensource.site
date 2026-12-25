import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App, { anchorOf } from './App'
import { legacyHashHref, parsePath } from './lib/route'
import './styles.css'

// Links from when the site used `#/MM-DD` keep working.
const moved = legacyHashHref(window.location.hash)
if (moved) window.history.replaceState(null, '', moved)

const { pathname, search, hash } = window.location
const route = parsePath(pathname, search) ?? parsePath(import.meta.env.BASE_URL)!

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App initialRoute={route} initialAnchor={anchorOf(hash)} />
  </StrictMode>,
)
