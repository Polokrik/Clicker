import { StrictMode } from 'react'
import { appMode } from './mode'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App.tsx'
import { useGame } from './store/gameStore'
import { activePack, packs } from './content'
import { STR } from './i18n/strings'

// Mise à jour automatique : le nouveau service worker prend la main et la page se recharge.
// On vérifie aussi toutes les heures et au retour sur l'app (une PWA installée reste ouverte longtemps).
registerSW({
  immediate: true,
  onRegisteredSW(_url, registration) {
    if (!registration) return
    const check = () => void registration.update().catch(() => undefined)
    setInterval(check, 60 * 60 * 1000)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') check()
    })
  },
})

// Interface de debug minimale (roadmap M1) : état du jeu et contenu en console.
declare global {
  interface Window {
    __forge?: { useGame: typeof useGame; activePack: typeof activePack; packs: typeof packs }
  }
}
document.documentElement.lang = activePack.sourceLang
document.documentElement.dataset.mode = appMode
document.title = STR.appName
window.__forge = { useGame, activePack, packs }

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
