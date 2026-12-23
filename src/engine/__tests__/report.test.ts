import { describe, expect, it } from 'vitest'
import { Rating } from 'ts-fsrs'
import { loadPacks } from '../../content'
import { exercises, notions } from '../../civic'
import { applyReview, newItemState } from '../scheduler'
import { buildStatsReport } from '../report'
import type { PlayerState } from '../types'

const now = new Date('2026-12-21T10:00:00Z')
const pack = loadPacks()['en-fr']

function player(): PlayerState {
  const fail = applyReview(newItemState(now), Rating.Again, now)
  const ok = applyReview(newItemState(now), Rating.Good, now)
  const itemId = pack.veins.gender_traps.items[0].id
  return {
    sparks: 0, upgrades: { bellows: 0, anvil: 0, chimney: 0 }, unlockedVeins: [], completedVeins: [],
    items: { [itemId]: fail }, alloys: [], settings: { newPerDay: 10 }, lastSeen: 0,
    newIntroducedToday: { date: '', count: 0 }, stats: { reviewsTotal: 1, reviewsCorrect: 0, sessionStart: 0 },
    civic: { items: { [exercises[0].id]: fail, [exercises[1].id]: ok }, mocks: [] },
    writing: { drafts: {}, attempts: [{ promptId: 'p', date: 0, words: 10, text: 'secret', self: { task: 2 } }] },
  }
}

describe('rapport de statistiques', () => {
  const ctx = { build: 'test', mode: 'study', goal: 'civic', pack, civicExercises: exercises, notions, now }

  it('erreurs par question, triées de la plus échouée à la moins échouée', () => {
    const r = buildStatsReport(player(), ctx)
    expect(r.civic.questions).toHaveLength(2)
    expect(r.civic.questions[0]).toMatchObject({ id: exercises[0].id, attempts: 1, errors: 1, error_rate: 1 })
    expect(r.civic.questions[1]).toMatchObject({ errors: 0, error_rate: 0 })
  })

  it('agrège par notion et par règle', () => {
    const r = buildStatsReport(player(), ctx)
    const n = r.civic.by_notion.find((x) => x.notion === exercises[0].notion)!
    expect(n.errors).toBeGreaterThanOrEqual(1)
    expect(r.french.by_rule.find((x) => x.rule === 'gender_traps')).toMatchObject({ items_seen: 1, errors: 1 })
  })

  it('compte les séances, les jours travaillés et les essais oraux', () => {
    const p = { ...player(), activity: { '2026-12-20': 3, '2026-12-21': 5 }, speaking: [{ id: 'interview-parcours', date: 0 }] }
    const r = buildStatsReport(p, ctx)
    expect(r.summary).toMatchObject({ days_worked: 2, speaking_attempts: 1 })
    expect(r.sessions).toEqual([])
  })

  it('n’inclut les textes rédigés que si on le demande', () => {
    expect(JSON.stringify(buildStatsReport(player(), ctx))).not.toContain('secret')
    expect(JSON.stringify(buildStatsReport(player(), { ...ctx, includeTexts: true }))).toContain('secret')
  })
})
