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

export interface TestItem {
  text: ReadingText
  question: ReadingQuestion
}

/**
 * Épreuve chronométrée : questions de difficulté progressive (A2 → B2, comme au
 * TCF), un texte et ses questions restant groupés. Si la banque dépasse le format,
 * on retire des questions au hasard en gardant au moins une question par texte.
 */
export function buildReadingTest(texts: ReadingText[], count: number, rng: () => number = Math.random): TestItem[] {
  return buildGroupedTest(texts, count, rng) as TestItem[]
}

/**
 * Version générique (textes ou documents sonores) : supports triés par niveau, questions
 * d'un même support groupées, réduction aléatoire en gardant au moins une question par support.
 */
export function buildGroupedTest<S extends { id: string; level: string; questions: Q[] }, Q>(
  sources: S[],
  count: number,
  rng: () => number = Math.random,
): { text: S; question: Q }[] {
  const ordered = [...sources].sort((a, b) => LEVELS.indexOf(a.level as 'A2') - LEVELS.indexOf(b.level as 'A2'))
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
