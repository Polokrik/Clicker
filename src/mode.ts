/**
 * Parcours de l'app : « game » (Word Forge, gamifié) ou « study » (préparation
 * sérieuse, sans étincelles, mascotte ni déblocages payants). Lu une fois au
 * chargement ; en changer recharge l'app, comme pour la langue.
 */
export type AppMode = 'game' | 'study'

const MODE_KEY = 'forge-mode'
const GOAL_KEY = 'forge-goal'
const PACK_KEY = 'forge-pack'
const UI_LANG_KEY = 'forge-ui-lang'

/** Langue d'interface choisie, ou null : on suit alors le pack. */
export function chosenUiLang(): string | null {
  try {
    return localStorage.getItem(UI_LANG_KEY)
  } catch {
    return null
  }
}

export function rememberUiLang(lang: string): void {
  try {
    localStorage.setItem(UI_LANG_KEY, lang)
  } catch {
    // stockage indisponible : le choix ne survivra pas au rechargement
  }
}

function storedMode(): AppMode {
  try {
    return localStorage.getItem(MODE_KEY) === 'study' ? 'study' : 'game'
  } catch {
    return 'game'
  }
}

export const appMode: AppMode = storedMode()

/** Objectif principal choisi à l'accueil : il décide de l'écran d'ouverture. */
export type Goal = 'french' | 'civic'

function storedGoal(): Goal {
  try {
    return localStorage.getItem(GOAL_KEY) === 'civic' ? 'civic' : 'french'
  } catch {
    return 'french'
  }
}

export const appGoal: Goal = storedGoal()
export const isStudy = appMode === 'study'

/** Mémorise le parcours (et éventuellement le pack) puis recharge. */
export function chooseMode(mode: AppMode, packId?: string, goal?: Goal): void {
  try {
    if (goal) localStorage.setItem(GOAL_KEY, goal)
    localStorage.setItem(MODE_KEY, mode)
    if (packId) localStorage.setItem(PACK_KEY, packId)
  } catch {
    // stockage indisponible : le choix ne survivra pas au rechargement
  }
  location.reload()
}
