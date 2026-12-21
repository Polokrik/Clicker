/**
 * Parcours de l'app : « game » (Word Forge, gamifié) ou « study » (préparation
 * sérieuse, sans étincelles, mascotte ni déblocages payants). Lu une fois au
 * chargement ; en changer recharge l'app, comme pour la langue.
 */
export type AppMode = 'game' | 'study'

const MODE_KEY = 'forge-mode'
const PACK_KEY = 'forge-pack'

function storedMode(): AppMode {
  try {
    return localStorage.getItem(MODE_KEY) === 'study' ? 'study' : 'game'
  } catch {
    return 'game'
  }
}

export const appMode: AppMode = storedMode()
export const isStudy = appMode === 'study'

/** Mémorise le parcours (et éventuellement le pack) puis recharge. */
export function chooseMode(mode: AppMode, packId?: string): void {
  try {
    localStorage.setItem(MODE_KEY, mode)
    if (packId) localStorage.setItem(PACK_KEY, packId)
  } catch {
    // stockage indisponible : le choix ne survivra pas au rechargement
  }
  location.reload()
}
