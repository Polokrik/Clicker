import { describe, expect, it } from 'vitest'
import { itemNotes, loadPacks, ruleSheets } from '../../content'
import { civicExplanationsEn, domains, exercises, notions } from '../../civic'
import { readingExplanationsEn, readingTexts } from '../../reading'
import { listeningDocs, listeningExplanationsEn } from '../../oral'
import { buildMock } from '../civic'
import { buildGroupedTest } from '../reading'
import { readiness } from '../readiness'
import { buildStatsReport } from '../report'
import type { PlayerState } from '../types'

const pack = loadPacks()['en-fr']

const blank = (): PlayerState => ({
  sparks: 0, upgrades: { bellows: 0, anvil: 0, chimney: 0 }, unlockedVeins: [], completedVeins: [],
  items: {}, alloys: [], settings: { newPerDay: 10 }, lastSeen: 0,
  newIntroducedToday: { date: '', count: 0 }, stats: { reviewsTotal: 0, reviewsCorrect: 0, sessionStart: 0 },
})

describe('explications en français et en anglais', () => {
  it('chaque règle a sa fiche complète dans les deux langues', () => {
    const sheets = ruleSheets('en-fr')
    expect(Object.keys(sheets).sort()).toEqual(Object.keys(pack.veins).sort())
    for (const [id, s] of Object.entries(sheets)) {
      expect(s.fr, id).toBeDefined()
      expect(s.en, id).toBeDefined()
      expect(s.fr!.how.length, id).toBe(s.en!.how.length)
      expect(s.fr!.watch.length, id).toBe(s.en!.watch.length)
    }
  })

  it('chaque carte a sa note dans les deux langues', () => {
    const missing = Object.keys(pack.items).filter((id) => {
      const n = itemNotes('en-fr', id)
      return !!n.fr !== !!n.en
    })
    expect(missing).toEqual([])
  })

  it('chaque question civique, de lecture et d’écoute est expliquée dans les deux langues', () => {
    const same = (questions: { id: string; explanation: string }[], en: Record<string, string>) => {
      expect(Object.keys(en).sort()).toEqual(questions.map((q) => q.id).sort())
      for (const q of questions) {
        expect(en[q.id].length, q.id).toBeGreaterThan(20)
        expect(en[q.id], q.id).not.toBe(q.explanation)
      }
    }
    same(exercises, civicExplanationsEn)
    same(readingTexts.flatMap((t) => t.questions), readingExplanationsEn)
    same(listeningDocs.flatMap((d) => d.questions), listeningExplanationsEn)
  })

  it('une explication civique dit pourquoi, pas seulement la réponse', () => {
    expect(exercises.filter((e) => e.explanation.length < 70).map((e) => e.id)).toEqual([])
  })
})

describe('épreuves refaites', () => {
  const mock = (correct: number, repeat?: boolean) => ({ date: 1, correct, total: 40, passed: correct >= 32, byDomain: {}, durationMs: 0, ...(repeat && { repeat }) })

  it('refaire le même examen ne compte pas dans le niveau de préparation', () => {
    const civic = (mocks: ReturnType<typeof mock>[]) => readiness({ ...blank(), civic: { items: {}, mocks } }).find((r) => r.id === 'civic')!
    expect(civic([mock(20), mock(40, true), mock(40, true), mock(40, true)])).toEqual(civic([mock(20)]))
    expect(civic([mock(36), mock(36), mock(36)]).state).toBe('ready')
  })

  it('un nouvel examen blanc évite les questions du précédent', () => {
    const first = buildMock(exercises, notions, domains).questions.map((q) => q.id)
    const second = buildMock(exercises, notions, domains, Math.random, new Set(first)).questions.map((q) => q.id)
    expect(second).toHaveLength(40)
    expect(second.filter((id) => first.includes(id))).toEqual([])
  })

  it('une nouvelle épreuve de lecture prend d’abord les textes pas encore vus', () => {
    const ids = (recent?: Set<string>) => buildGroupedTest(readingTexts, 25, Math.random, recent).map((i) => i.question.id)
    const first = ids()
    const second = ids(new Set(first))
    expect(second).toHaveLength(25)
    expect(second.filter((id) => first.includes(id)).length).toBeLessThan(10)
  })
})

it('les doutes figurent dans le fichier de statistiques', () => {
  const r = buildStatsReport(
    { ...blank(), doubts: { [exercises[0].id]: { at: 0, given: 'x' }, disparue: { at: 0 } } },
    {
      build: 't', mode: 'study', goal: 'civic', pack, civicExercises: exercises, notions,
      describe: (id) => (id === exercises[0].id ? { kind: 'civic', question: exercises[0].question, answer: exercises[0].answer } : null),
    },
  )
  expect(r.doubts[0]).toMatchObject({ id: exercises[0].id, question: exercises[0].question, given: 'x' })
  expect(r.doubts[1]).toMatchObject({ id: 'disparue' })
})
