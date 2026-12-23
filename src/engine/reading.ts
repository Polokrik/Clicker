import type { ReadingQuestion, ReadingText } from '../reading'

const LEVELS = ['A2', 'B1', 'B2'] as const

export interface TestFormat {
  id: 'tcf' | 'tef'
  questions: number
  minutes: number
}

/** Formats publiés par les certificateurs (nombre de QCM et durée de l'épreuve de compréhension écrite). */
export const READING_FORMATS: TestFormat[] = [
  { id: 'tcf', questions: 25, minutes: 35 },
  { id: 'tef', questions: 20, minutes: 30 },
]

/** Compréhension orale au format TCF. */
export const LISTENING_TEST = { questions: 25, minutes: 20 }

export interface TestItem {
  text: ReadingText
  question: ReadingQuestion
}

/**
 * Épreuve chronométrée : questions de difficulté progressive (A2 → B2, comme au
 * TCF), un texte et ses questions restant groupés. Si la banque dépasse le format,
 * on retire des questions au hasard en gardant au moins une question par texte.
 */
export function buildReadingTest(
  texts: ReadingText[],
  count: number,
  rng: () => number = Math.random,
  recent: ReadonlySet<string> = new Set(),
): TestItem[] {
  return buildGroupedTest(texts, count, rng, recent) as TestItem[]
}

/**
 * Version générique (textes ou documents sonores). Les supports sont tirés AU HASARD,
 * à tour de rôle par niveau (A2, B1, B2) pour garder l'équilibre, jusqu'à atteindre le
 * nombre de questions ; l'excédent est retiré en gardant au moins une question par support.
 * Ainsi deux épreuves ne reprennent pas les mêmes documents. Ordre final : difficulté croissante.
 */
export function buildGroupedTest<S extends { id: string; level: string; questions: Q[] }, Q extends { id: string }>(
  sources: S[],
  count: number,
  rng: () => number = Math.random,
  /** Questions posées récemment : leurs supports passent en dernier. */
  recent: ReadonlySet<string> = new Set(),
): { text: S; question: Q }[] {
  const shuffle = <T,>(a: T[]) => {
    const b = [...a]
    for (let i = b.length - 1; i > 0; i--) {
      const k = Math.floor(rng() * (i + 1))
      ;[b[i], b[k]] = [b[k], b[i]]
    }
    return b
  }
  const seen = (s: S) => Number(s.questions.some((q) => recent.has(q.id)))
  const queues = LEVELS.map((l) => shuffle(sources.filter((s) => s.level === l)).sort((a, b) => seen(a) - seen(b)))
  const picked: S[] = []
  let total = 0
  while (total < count && queues.some((q) => q.length > 0)) {
    for (const q of queues) {
      if (total >= count) break
      const next = q.shift()
      if (next) {
        picked.push(next)
        total += next.questions.length
      }
    }
  }
  const ordered = picked.sort((a, b) => LEVELS.indexOf(a.level as 'A2') - LEVELS.indexOf(b.level as 'A2'))
  const items = ordered.flatMap((text) => text.questions.map((question) => ({ text, question })))
  while (items.length > count) {
    const removable = items
      .map((it, i) => ({ it, i }))
      .filter(({ it }) => items.filter((x) => x.text.id === it.text.id).length > 1)
    const pool = removable.length > 0 ? removable : items.map((it, i) => ({ it, i }))
    items.splice(pool[Math.floor(rng() * pool.length)].i, 1)
  }
  return items
}

export interface ReadingScore {
  correct: number
  total: number
  byLevel: Record<string, { correct: number; total: number }>
  bySkill: Record<string, { correct: number; total: number }>
}

export function scoreReading(
  items: { text: { level: string }; question: { answer: string; skill: string } }[],
  answers: (string | null)[],
): ReadingScore {
  const s: ReadingScore = { correct: 0, total: items.length, byLevel: {}, bySkill: {} }
  items.forEach(({ text, question }, i) => {
    const ok = answers[i] === question.answer
    for (const [bucket, key] of [
      [s.byLevel, text.level],
      [s.bySkill, question.skill],
    ] as const) {
      const b = (bucket[key] ??= { correct: 0, total: 0 })
      b.total++
      if (ok) b.correct++
    }
    if (ok) s.correct++
  })
  return s
}
