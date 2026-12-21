import { describe, expect, it } from 'vitest'
import { readingTexts } from '../../reading'
import { buildReadingTest, READING_FORMATS, scoreReading } from '../reading'

describe('compréhension écrite', () => {
  it('chaque réponse est justifiée par un extrait réel du texte', () => {
    for (const t of readingTexts) for (const q of t.questions) expect(t.body, q.id).toContain(q.evidence)
  })

  it('assez de questions pour les formats TCF (25) et TEF (20), des trois niveaux', () => {
    const n = readingTexts.reduce((s, t) => s + t.questions.length, 0)
    expect(n).toBeGreaterThanOrEqual(25)
    expect(new Set(readingTexts.map((t) => t.level))).toEqual(new Set(['A2', 'B1', 'B2']))
  })

  it('épreuve : bon nombre de questions, difficulté croissante, textes groupés', () => {
    for (const f of READING_FORMATS) {
      const items = buildReadingTest(readingTexts, f.questions)
      expect(items).toHaveLength(f.questions)
      const levels = items.map((i) => ['A2', 'B1', 'B2'].indexOf(i.text.level))
      expect([...levels].sort((a, b) => a - b)).toEqual(levels)
      const order = items.map((i) => i.text.id)
      const firstSeen = order.filter((id, i) => order.indexOf(id) === i)
      for (const id of firstSeen) {
        const idx = order.flatMap((x, i) => (x === id ? [i] : []))
        expect(idx[idx.length - 1] - idx[0] + 1, id).toBe(idx.length)
      }
    }
  })

  it('deux épreuves ne reprennent pas les mêmes textes (tirage au hasard, niveaux équilibrés)', () => {
    let seed = 1
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    const a = new Set(buildReadingTest(readingTexts, 25, rng).map((i) => i.text.id))
    const b = new Set(buildReadingTest(readingTexts, 25, rng).map((i) => i.text.id))
    expect([...a].filter((id) => !b.has(id)).length).toBeGreaterThan(0)
    for (const lvl of ['A2', 'B1', 'B2']) expect(buildReadingTest(readingTexts, 25, rng).some((i) => i.text.level === lvl), lvl).toBe(true)
  })

  it('score par niveau et par compétence', () => {
    const items = buildReadingTest(readingTexts, 20)
    const s = scoreReading(items, items.map((i) => i.question.answer))
    expect(s.correct).toBe(20)
    expect(Object.values(s.byLevel).reduce((a, b) => a + b.total, 0)).toBe(20)
  })
})
