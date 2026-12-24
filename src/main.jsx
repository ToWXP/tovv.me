import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.jsx'
import './fonts.css'
import './styles.css'

const root = document.getElementById('root')
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// The published page is prerendered; the dev server starts from an empty root.
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
