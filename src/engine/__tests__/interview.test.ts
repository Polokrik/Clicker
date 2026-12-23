import { describe, expect, it } from 'vitest'
import { buildInterview, interviewQuestions, interviewThemes, SIMULATION_SIZE } from '../../interview'

describe('entretien d’assimilation', () => {
  it('24 questions, tous les thèmes couverts, identifiants uniques', () => {
    expect(interviewQuestions).toHaveLength(24)
    expect(new Set(interviewQuestions.map((q) => q.id)).size).toBe(24)
    for (const t of Object.keys(interviewThemes)) expect(interviewQuestions.filter((q) => q.theme === t).length).toBeGreaterThanOrEqual(2)
    expect(interviewQuestions.every((q) => q.theme in interviewThemes)).toBe(true)
  })
  it('simulation : présentation d’abord, tous les thèmes, sans doublon, questions nouvelles en priorité', () => {
    for (let i = 0; i < 30; i++) {
      const s = buildInterview(interviewQuestions)
      expect(s).toHaveLength(SIMULATION_SIZE)
      expect(s[0].id).toBe('interview-parcours')
      expect(new Set(s.map((q) => q.id)).size).toBe(SIMULATION_SIZE)
      expect(new Set(s.map((q) => q.theme)).size).toBe(Object.keys(interviewThemes).length)
    }
    const seen = new Set(buildInterview(interviewQuestions).map((q) => q.id))
    const again = buildInterview(interviewQuestions, seen).slice(1)
    expect(again.filter((q) => seen.has(q.id)).length).toBeLessThanOrEqual(1)
  })
})
