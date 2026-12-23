import type { Card } from 'ts-fsrs'

/** Tiers de maîtrise — paliers cognitifs (§4 de la spec). */
export type Tier = 0 | 1 | 2 | 3 | 4

/** Types d'exercice, un par tier (plus variation occasionnelle vers le bas). */
export type ExerciseType = 'qcm' | 'cloze' | 'type' | 'tiles' | 'audio' | 'spot'

export const TIER_EXERCISE: Record<Tier, ExerciseType> = {
  0: 'qcm',
  1: 'cloze',
  2: 'type',
  3: 'tiles',
  4: 'audio',
}

/** Multiplicateurs d'étincelles par tier (§4). */
export const TIER_MULT: Record<Tier, number> = { 0: 1, 1: 2, 2: 4, 3: 7, 4: 12 }

/** Seuils de stability (jours) pour monter de tier (§4). */
export const TIER_STABILITY_THRESHOLDS: Record<Exclude<Tier, 0>, number> = {
  1: 1,
  2: 3,
  3: 10,
  4: 30,
}

/** Noms des tiers (clé i18n côté UI). */
export const TIER_NAMES: Record<Tier, string> = {
  0: 'Minerai brut',
  1: 'Chauffé',
  2: 'Forgé',
  3: 'Trempé',
  4: 'Maîtrisé',
}

export interface ItemState {
  /** État ts-fsrs sérialisé (dates en ISO string après round-trip JSON). */
  fsrs: Card
  tier: Tier
  streak: number
  totalReps: number
  lapses: number
}

export interface AlloyState {
  id: string
  vein: string
  itemIds: string[]
  createdAt: number
}

/**
 * Copie rendue : chaque question et la réponse donnée (`null` : sans réponse ; absente : épreuve
 * passée avant que les réponses soient gardées, on sait seulement que c'était une erreur).
 */
export interface CopyEntry {
  id: string
  given?: string | null
}

export interface PlayerState {
  sparks: number
  upgrades: { bellows: number; anvil: number; chimney: number }
  unlockedVeins: string[]
  completedVeins: string[]
  items: Record<string, ItemState>
  alloys: AlloyState[]
  settings: { newPerDay: number; ttsVoice?: string; reducedMotion?: boolean }
  lastSeen: number // epoch ms, pour le calcul offline
  /** Historique du jour pour la limite new_per_day. */
  newIntroducedToday: { date: string; count: number }
  stats: { reviewsTotal: number; reviewsCorrect: number; sessionStart: number }
  /** Examen civique (parcours étude) : mémoire par exercice et historique des examens blancs. */
  civic?: {
    items: Record<string, ItemState>
    mocks: {
      date: number
      correct: number
      total: number
      passed: boolean
      durationMs: number
      byDomain: Record<string, { correct: number; total: number }>
      /** Questions posées, pour ne pas les reposer dans les examens suivants. */
      questionIds?: string[]
      copy?: CopyEntry[]
      /** Même examen refait à l'identique : entraîne la mémoire, ne mesure pas le niveau. */
      repeat?: boolean
    }[]
  }
  /** Compréhension écrite : dernière réponse par question et historique des épreuves chronométrées. */
  reading?: {
    results: Record<string, { correct: boolean; at: number }>
    tests: { date: number; format: string; correct: number; total: number; durationMs: number; byLevel: Record<string, { correct: number; total: number }>; copy?: CopyEntry[]; repeat?: boolean }[]
  }
  /** Expression écrite : brouillons en cours et productions rendues (texte conservé). */
  writing?: {
    drafts: Record<string, string>
    attempts: { promptId: string; date: number; words: number; text: string; self: Record<string, number> }[]
  }
  /** Expression orale et entretien : sujets travaillés (l'enregistrement, lui, n'est jamais conservé). */
  speaking?: { id: string; date: number }[]
  /** Épreuves interrompues, par type : on les reprend exactement où on les a laissées. */
  runs?: Record<string, RunState>
  /** Séance du jour en cours, et séances terminées (dates locales AAAA-MM-JJ). */
  today?: TodayRun
  sessions?: SessionLog[]
  /** Nombre de réponses par jour local : la trace des jours travaillés. */
  activity?: Record<string, number>
  /** Prochaine échéance officielle, choisie par la personne. */
  exam?: { date: string; kind: 'civic' | 'french' | 'interview' }
  /** Dernier test de niveau (optionnel : absent sur les anciennes sauvegardes). */
  placement?: {
    date: number
    results: Record<string, { correct: number; total: number }>
    level: string | null
    /** Items ratés pendant le test, à retenir en priorité. */
    missed: string[]
    /** Compréhension écrite et orale mesurées pendant le test (absent sur les anciens tests). */
    skills?: Record<'reading' | 'listening', { correct: number; total: number }>
    /** Vrai si la compréhension a fait baisser le niveau donné par la grammaire. */
    capped?: boolean
    copy?: CopyEntry[]
  }
  /** Questions sur lesquelles la personne a un doute, avec la réponse qu'elle avait donnée. */
  doubts?: Record<string, { at: number; given?: string | null }>
}

/** Épreuve chronométrée en cours : tout ce qu'il faut pour la reprendre à l'identique. */
export interface RunState {
  /** Questions tirées, dans l'ordre. */
  ids: string[]
  answers: (string | null)[]
  index: number
  /** Temps d'épreuve déjà écoulé, hors pauses. */
  elapsedMs: number
  /** Ordre des propositions : le même après une reprise. */
  seed: number
  /** Compréhension orale : documents déjà entendus (une seule écoute). */
  heard?: string[]
  /** Épreuve refaite à l'identique. */
  repeat?: boolean
}

export type TodayStep =
  | { kind: 'card'; id: string }
  | { kind: 'fr'; id: string; exercise: ExerciseType }
  | { kind: 'civic'; id: string }
  | { kind: 'read'; id: string }
  | { kind: 'listen'; id: string }

/** Séance terminée. `planned` et `minutes` comparés donnent le rythme réel de la personne. */
export interface SessionLog {
  date: string
  planned: number
  minutes: number
  correct: number
  total: number
}

export interface TodayRun {
  date: string
  /** Durée choisie : 3 ou 12 minutes. */
  minutes: number
  /** Durée estimée au rythme standard, en minutes. */
  planned: number
  steps: TodayStep[]
  index: number
  results: { kind: TodayStep['kind']; id: string; correct: number; total: number }[]
  elapsedMs: number
}

/** Issue d'une réponse du joueur, avant mapping FSRS. */
export interface AnswerOutcome {
  correct: boolean
  /** Réussite avec tolérance typo (Levenshtein ≤ 1) → forcé Hard. */
  fuzzy?: boolean
  elapsedMs: number
  exercise: ExerciseType
  /** Streak actuel de l'item AVANT cette réponse. */
  streak: number
}
