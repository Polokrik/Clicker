import type { PlayerState } from './types'

/** Repère INTERNE de préparation, jamais une note officielle ni une prédiction. */
export type ReadinessState = 'none' | 'working' | 'close' | 'ready' | 'human'
export type ReadinessId = 'civic' | 'reading' | 'listening' | 'writing' | 'speaking' | 'interview'

export interface ReadinessRow {
  id: ReadinessId
  state: ReadinessState
  /** Derniers scores utilisés (en bonnes réponses / total). */
  scores: { correct: number; total: number }[]
  /** Productions réalisées (écrit, oral, entretien). */
  count: number
}

/** Seuils internes : une marge au-dessus du seuil officiel de 32/40, trois fois de suite. */
export const CIVIC_READY = 34
export const CIVIC_PASS = 32
/** Compréhension : aucun seuil officiel « par score brut » n'est publié, 75 % et 60 % sont des repères de l'app. */
const SKILL_READY = 0.75
const SKILL_CLOSE = 0.6

export function readiness(player: Pick<PlayerState, 'civic' | 'reading' | 'writing' | 'speaking'>): ReadinessRow[] {
  // Refaire le même examen mesure la mémoire : seules les épreuves aux questions nouvelles comptent.
  const mocks = (player.civic?.mocks ?? []).filter((m) => !m.repeat).slice(-3)
  const lastMock = mocks[mocks.length - 1]
  const civic: ReadinessRow = {
    id: 'civic',
    scores: mocks.map((m) => ({ correct: m.correct, total: m.total })),
    count: mocks.length,
    state: !lastMock
      ? 'none'
      : mocks.length === 3 && mocks.every((m) => m.correct >= CIVIC_READY)
        ? 'ready'
        : lastMock.correct >= CIVIC_PASS
          ? 'close'
          : 'working',
  }

  const skill = (id: 'reading' | 'listening'): ReadinessRow => {
    const tests = (player.reading?.tests ?? []).filter((t) => !t.repeat && (t.format === 'tcf-co') === (id === 'listening')).slice(-2)
    const last = tests[tests.length - 1]
    const rate = (t: (typeof tests)[number]) => (t.total === 0 ? 0 : t.correct / t.total)
    // Le niveau visé est B2 : un bon total fait de questions A2 et B1 ne suffit pas.
    const b2 = (t: (typeof tests)[number]) => {
      const r = t.byLevel?.B2
      return r && r.total > 0 ? r.correct / r.total : 0
    }
    return {
      id,
      scores: tests.map((t) => ({ correct: t.correct, total: t.total })),
      count: tests.length,
      state: !last
        ? 'none'
        : tests.length === 2 && tests.every((t) => rate(t) >= SKILL_READY && b2(t) >= SKILL_CLOSE)
          ? 'ready'
          : rate(last) >= SKILL_CLOSE
            ? 'close'
            : 'working',
    }
  }

  // Écrit, oral, entretien : l'app ne sait pas les noter. Elle compte les essais et renvoie vers une personne.
  const produced = (id: ReadinessId, count: number): ReadinessRow => ({ id, scores: [], count, state: count === 0 ? 'none' : 'human' })
  const speaking = player.speaking ?? []
  return [
    civic,
    skill('reading'),
    skill('listening'),
    produced('writing', player.writing?.attempts.length ?? 0),
    produced('speaking', speaking.filter((s) => !s.id.startsWith('interview')).length),
    produced('interview', speaking.filter((s) => s.id.startsWith('interview')).length),
  ]
}
