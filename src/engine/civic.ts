import type { CivicExercise, Domain } from '../civic'
import type { ItemState } from './types'
import { isDue } from './scheduler'

export interface DomainQuota {
  id: Domain
  /** Mises en situation pour ce domaine. */
  situations: number
}

export interface NotionQuota {
  id: string
  domain: Domain
  /** Questions de connaissance pour cette notion. */
  quota_knowledge: number
}

function shuffle<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export interface MockBuild {
  questions: CivicExercise[]
  /** Quotas impossibles à remplir faute d'exercices (vide si l'examen est complet). */
  shortfalls: { scope: string; kind: 'knowledge' | 'situations'; missing: number }[]
}

/**
 * Examen blanc à la répartition réglementaire : questions de connaissance par
 * NOTION (ex. 3 sur « Devise et symboles », 2 sur « Laïcité ») et mises en
 * situation par domaine. Un quota impossible est signalé, jamais comblé autrement.
 * `recent` : questions des derniers examens blancs, tirées seulement s'il n'y a plus rien d'autre.
 */
export function buildMock(
  pool: CivicExercise[],
  notionQuotas: NotionQuota[],
  domainQuotas: DomainQuota[],
  rng: () => number = Math.random,
  recent: ReadonlySet<string> = new Set(),
): MockBuild {
  const questions: CivicExercise[] = []
  const shortfalls: MockBuild['shortfalls'] = []
  const take = (candidates: CivicExercise[], wanted: number, scope: string, kind: 'knowledge' | 'situations') => {
    const shuffled = shuffle(candidates, rng)
    const picked = [...shuffled.filter((e) => !recent.has(e.id)), ...shuffled.filter((e) => recent.has(e.id))].slice(0, wanted)
    questions.push(...picked)
    if (picked.length < wanted) shortfalls.push({ scope, kind, missing: wanted - picked.length })
  }
  for (const n of notionQuotas) {
    if (n.quota_knowledge > 0)
      take(pool.filter((e) => e.notion === n.id && e.type === 'official_stem'), n.quota_knowledge, n.id, 'knowledge')
  }
  for (const d of domainQuotas) {
    if (d.situations > 0)
      take(pool.filter((e) => e.domain === d.id && e.type === 'original_situation'), d.situations, d.id, 'situations')
  }
  return { questions: shuffle(questions, rng), shortfalls }
}

export interface MockScore {
  correct: number
  total: number
  passed: boolean
  byDomain: Record<string, { correct: number; total: number }>
}

export function scoreMock(questions: CivicExercise[], answers: (string | null)[], passMark: number): MockScore {
  const byDomain: MockScore['byDomain'] = {}
  let correct = 0
  questions.forEach((q, i) => {
    const d = (byDomain[q.domain] ??= { correct: 0, total: 0 })
    d.total++
    if (answers[i] === q.answer) {
      d.correct++
      correct++
    }
  })
  return { correct, total: questions.length, passed: correct >= passMark, byDomain }
}

/**
 * Séance du jour (~10 questions) : d'abord les révisions dues et les erreurs
 * récentes, puis des exercices jamais vus, pris dans les notions les plus faibles.
 */
export function buildDailySession(
  pool: CivicExercise[],
  progress: Record<string, ItemState>,
  size = 10,
  now: Date = new Date(),
  rng: () => number = Math.random,
): CivicExercise[] {
  const due = pool.filter((e) => progress[e.id] && isDue(progress[e.id], now))
  const missed = pool.filter((e) => progress[e.id] && !isDue(progress[e.id], now) && progress[e.id].streak === 0)
  const reviews = [...shuffle(due, rng), ...shuffle(missed, rng)].slice(0, Math.ceil(size / 2))

  // Faiblesse d'une notion : part d'erreurs (les notions jamais travaillées comptent comme faibles).
  const weakness = (notion: string) => {
    const seen = pool.filter((e) => e.notion === notion && progress[e.id])
    if (seen.length === 0) return 1
    return seen.reduce((s, e) => s + progress[e.id].lapses / Math.max(1, progress[e.id].totalReps), 0) / seen.length
  }
  const fresh = shuffle(pool.filter((e) => !progress[e.id]), rng).sort((a, b) => weakness(b.notion) - weakness(a.notion))
  const chosen = [...reviews]
  for (const e of fresh) {
    if (chosen.length >= size) break
    if (!chosen.includes(e)) chosen.push(e)
  }
  return chosen
}

/** Maîtrise d'une notion : 0–100 (réussites espacées), et nombre d'exercices vus. */
export function notionMastery(notion: string, pool: CivicExercise[], progress: Record<string, ItemState>) {
  const items = pool.filter((e) => e.notion === notion)
  const seen = items.filter((e) => progress[e.id])
  const solid = seen.filter((e) => progress[e.id].streak >= 2 && progress[e.id].tier >= 1).length
  const fragile = seen.filter((e) => progress[e.id].streak === 0).length
  return {
    total: items.length,
    seen: seen.length,
    solid,
    fragile,
    pct: items.length === 0 ? 0 : Math.round((100 * solid) / items.length),
  }
}
