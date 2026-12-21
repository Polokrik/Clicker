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

describe('audio de compréhension orale', () => {
  it('chaque document déclaré avec un audio a son fichier MP3 dans public/', () => {
    const files = Object.keys(import.meta.glob('../../../public/audio/co/*.mp3')).map((f) => f.replace('../../../public/', ''))
    for (const d of listeningDocs) if (d.audio) expect(files, d.id).toContain(d.audio)
  })
})

describe('épreuve de compréhension orale (format TCF)', () => {
  it('25 questions, niveaux croissants, documents groupés', async () => {
    const { buildGroupedTest } = await import('../reading')
    const items = buildGroupedTest(listeningDocs, 25)
    expect(items).toHaveLength(25)
    const lv = items.map((i) => ['A2', 'B1', 'B2'].indexOf(i.text.level))
    expect([...lv].sort((a, b) => a - b)).toEqual(lv)
    expect(new Set(items.map((i) => i.text.level))).toEqual(new Set(['A2', 'B1', 'B2']))
  })
})
