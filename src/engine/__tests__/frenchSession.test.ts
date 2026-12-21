import { describe, expect, it } from 'vitest'
import { Rating } from 'ts-fsrs'
import { loadPacks } from '../../content'
import { buildFrenchSession, startLevel } from '../frenchSession'
import { applyReview, newItemState } from '../scheduler'

const pack = loadPacks()['en-fr']
const now = new Date('2026-12-21T10:00:00Z')

describe('séance quotidienne de français', () => {
  it('niveau de départ : celui au-dessus du niveau atteint, B2 au maximum', () => {
    expect(startLevel(null)).toBe('A2')
    expect(startLevel('A2')).toBe('B1')
    expect(startLevel('B1')).toBe('B2')
    expect(startLevel('B2')).toBe('B2')
  })

  it('sans historique : une règle A2, 4 éléments nouveaux vus deux fois (8 exercices)', () => {
    const plan = buildFrenchSession(pack, {}, { now })
    expect(plan.reviews).toEqual([])
    expect(pack.veins[plan.veinId!].cefr).toBe('A2')
    expect(plan.newItems).toHaveLength(4)
    expect(plan.practice).toHaveLength(8)
    expect(plan.practice.filter((p) => p.round === 2).map((p) => p.id)).toEqual(plan.newItems)
  })

  it('séance pleine : révisions + nouveaux + fragiles ≈ 10 à 18 exercices', () => {
    const items: Record<string, ReturnType<typeof newItemState>> = {}
    for (const it of pack.veins.gender_traps.items) items[it.id] = applyReview(newItemState(now), Rating.Again, now)
    for (const it of pack.veins.irregular_present.items) items[it.id] = applyReview(newItemState(now), Rating.Good, now)
    const plan = buildFrenchSession(pack, items, { now })
    const total = plan.reviews.length + plan.practice.length
    expect(total).toBeGreaterThanOrEqual(10)
    expect(total).toBeLessThanOrEqual(18)
  })

  it('test de niveau B1 atteint : on passe directement aux règles B2', () => {
    const plan = buildFrenchSession(pack, {}, { now, placement: { level: 'B1', results: {} } })
    expect(pack.veins[plan.veinId!].cefr).toBe('B2')
  })

  it('une règle faible du test passe avant tout', () => {
    const plan = buildFrenchSession(pack, {}, {
      now,
      placement: { level: 'B1', results: { partitives: { correct: 0, total: 2 } } },
    })
    expect(plan.veinId).toBe('partitives')
  })

  it('les erreurs passent en révision, au début de la séance', () => {
    const id = pack.veins.gender_traps.items[0].id
    const items = { [id]: applyReview(newItemState(now), Rating.Again, now) }
    const plan = buildFrenchSession(pack, items, { now })
    expect(plan.reviews).toEqual([id])
    expect(plan.newItems).not.toContain(id)
  })
})
