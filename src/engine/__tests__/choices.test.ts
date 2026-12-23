import { describe, expect, it } from 'vitest'
import { exercises } from '../../civic'
import { listeningDocs } from '../../oral'
import { readingTexts } from '../../reading'

/**
 * Un QCM ne doit pas se deviner à la longueur des propositions : avec quatre choix,
 * « toujours la plus longue » ou « toujours la plus courte » doit rester proche du hasard (25 %).
 */
const banks: Record<string, { choices: string[]; answer: string }[]> = {
  'civique, connaissances': exercises.filter((e) => e.type === 'official_stem'),
  'civique, situations': exercises.filter((e) => e.type === 'original_situation'),
  'compréhension écrite': readingTexts.flatMap((t) => t.questions),
  'compréhension orale': listeningDocs.flatMap((d) => d.questions),
}

/** Réussite attendue en choisissant toujours la proposition la plus longue (ou la plus courte) ; égalité = tirage au sort. */
function guessRate(bank: { choices: string[]; answer: string }[], pick: (lengths: number[]) => number) {
  const wins = bank.map(({ choices, answer }) => {
    const target = pick(choices.map((c) => c.length))
    const tied = choices.filter((c) => c.length === target)
    return tied.includes(answer) ? 1 / tied.length : 0
  })
  return wins.reduce((a, b) => a + b, 0) / bank.length
}

describe.each(Object.entries(banks))('QCM non devinables — %s', (_, bank) => {
  it('la longueur ne trahit pas la bonne réponse', () => {
    expect(guessRate(bank, (l) => Math.max(...l))).toBeLessThan(0.36)
    expect(guessRate(bank, (l) => Math.min(...l))).toBeLessThan(0.36)
  })

  it('la bonne réponse a en moyenne la longueur des autres', () => {
    const ratios = bank.map(({ choices, answer }) => {
      const others = choices.filter((c) => c !== answer)
      return answer.length / (others.reduce((n, c) => n + c.length, 0) / others.length)
    })
    const mean = ratios.reduce((a, b) => a + b, 0) / ratios.length
    expect(mean).toBeGreaterThan(0.85)
    expect(mean).toBeLessThan(1.15)
  })
})
