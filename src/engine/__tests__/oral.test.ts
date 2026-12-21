import { describe, expect, it } from 'vitest'
import { listeningDocs, speakingPrompts } from '../../oral'

describe('oral', () => {
  it('compréhension : chaque réponse est justifiée par un passage du script, A2 à B2', () => {
    for (const d of listeningDocs) for (const q of d.questions) expect(d.segments.map((s) => s.text).join(' '), q.id).toContain(q.evidence)
    expect(new Set(listeningDocs.map((d) => d.level))).toEqual(new Set(['A2', 'B1', 'B2']))
  })

  it('expression : durées des formats publiés (TCF 3 / 3,5 / 3,5 min, TEF 5 min, DELF 20 min + 30 de préparation)', () => {
    const tcf = speakingPrompts.filter((p) => p.format === 'tcf').map((p) => p.minutes)
    expect(tcf.reduce((a, b) => a + b, 0)).toBe(10)
    for (const p of speakingPrompts.filter((x) => x.format === 'tef')) expect(p.minutes).toBe(5)
    const delf = speakingPrompts.find((p) => p.format === 'delf')!
    expect([delf.minutes, delf.prep_minutes]).toEqual([20, 30])
  })
})
