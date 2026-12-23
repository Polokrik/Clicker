import { describe, expect, it } from 'vitest'
import { Rating } from 'ts-fsrs'
import { loadPacks } from '../../content'
import { exercises } from '../../civic'
import { readingTexts } from '../../reading'
import { listeningDocs } from '../../oral'
import { applyReview, newItemState } from '../scheduler'
import type { ItemState } from '../types'
import { buildToday, countSteps, isResumable, pace, type TodayContext } from '../today'
import { daysUntil, dayKey, lastWeek, planStage, withActivity } from '../activity'
import { seededOrder } from '../shuffle'
import { readiness } from '../readiness'
import { buildIcs, googleCalendarUrl } from '../reminder'

const packs = loadPacks()
const pack = packs['en-fr']
const now = new Date(2026, 11, 23, 10, 0)
const base: TodayContext = {
  pack,
  player: { items: {}, completedVeins: [] },
  civic: exercises,
  texts: readingTexts,
  docs: listeningDocs,
  goal: 'french',
  minutes: 12,
  now,
}

/** Beaucoup de retard : 80 éléments ratés, tous à revoir. */
const late: Record<string, ItemState> = {}
for (const id of Object.keys(pack.items).slice(0, 80)) late[id] = applyReview(newItemState(now), Rating.Again, new Date(2026, 11, 1))

describe('séance du jour', () => {
  for (const goal of ['french', 'civic'] as const)
    for (const [name, items] of [['débutant', {}], ['très en retard', late]] as const)
      for (const minutes of [3, 12]) {
        it(`${goal}, ${name}, ${minutes} min : tient dans la durée et mélange français et civique`, () => {
          for (let i = 0; i < 20; i++) {
            const run = buildToday({ ...base, goal, minutes, player: { ...base.player, items } })
            expect(run.planned).toBeGreaterThanOrEqual(minutes * 0.75)
            expect(run.planned).toBeLessThanOrEqual(minutes * 1.15)
            const n = countSteps(run.steps)
            expect(n.reviews).toBeGreaterThan(0)
            expect(n.civic).toBeGreaterThan(0)
            expect(n.read + n.listen).toBe(minutes === 12 ? 1 : 0)
            // L'objectif principal ouvre la séance.
            expect(run.steps[0].kind === 'civic').toBe(goal === 'civic')
          }
        })
      }

  it('un nouvel élément est toujours présenté avant d’être demandé', () => {
    const { steps } = buildToday(base)
    const cards = steps.flatMap((s, i) => (s.kind === 'card' ? [[s.id, i] as const] : []))
    expect(cards.length).toBeGreaterThan(0)
    for (const [id, at] of cards) {
      const asked = steps.flatMap((s, i) => (s.kind === 'fr' && s.id === id ? [i] : []))
      expect(asked).toHaveLength(2)
      expect(Math.min(...asked)).toBeGreaterThan(at)
    }
  })

  it('jamais deux fois le même élément en révision, et pas de civique quand on apprend l’anglais', () => {
    const run = buildToday({ ...base, player: { ...base.player, items: late } })
    const fresh = new Set(run.steps.filter((s) => s.kind === 'card').map((s) => s.id))
    const ids = run.steps.filter((s) => s.kind === 'fr' && !fresh.has(s.id)).map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    const en = buildToday({ ...base, pack: packs['fr-en'], civic: [], texts: [], docs: [] })
    expect(en.steps.every((s) => s.kind === 'fr' || s.kind === 'card')).toBe(true)
    expect(en.steps.length).toBeGreaterThan(4)
  })

  it('s’adapte au rythme réel : deux fois plus lent, séance plus courte sur le papier', () => {
    const slow = Array.from({ length: 5 }, () => ({ date: '2026-12-20', planned: 12, minutes: 20, correct: 1, total: 1 }))
    expect(pace(slow)).toBeCloseTo(1.67, 1)
    expect(pace([])).toBe(1)
    const run = buildToday({ ...base, player: { ...base.player, sessions: slow } })
    expect(run.planned).toBeLessThan(9)
  })

  it('un jour on lit, un jour on écoute', () => {
    const one = [{ date: '2026-12-22', planned: 12, minutes: 12, correct: 1, total: 1 }]
    expect(countSteps(buildToday(base).steps).read).toBe(1)
    expect(countSteps(buildToday({ ...base, player: { ...base.player, sessions: one } }).steps).listen).toBe(1)
  })

  it('reprise : le jour même seulement, et si tous les contenus existent', () => {
    const run = { ...buildToday(base), index: 3 }
    expect(isResumable(run, () => true, now)).toBe(true)
    expect(isResumable(run, () => true, new Date(2026, 11, 24, 8))).toBe(false)
    expect(isResumable(run, (s) => s.kind !== 'fr', now)).toBe(false)
    expect(isResumable({ ...run, index: run.steps.length }, () => true, now)).toBe(false)
  })
})

describe('activité et échéance', () => {
  it('compte les jours travaillés en date locale', () => {
    const p = withActivity(withActivity({ activity: {} } as never, 2, now), 1, now)
    expect(p.activity).toEqual({ '2026-12-23': 3 })
    const week = lastWeek(p.activity, now)
    expect(week).toHaveLength(7)
    expect(week.map((d) => d.worked)).toEqual([false, false, false, false, false, false, true])
    expect(dayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
  it('compte à rebours, y compris au changement d’heure', () => {
    expect(daysUntil('2026-12-24', now)).toBe(1)
    expect(daysUntil('2027-04-01', new Date(2027, 2, 20, 23))).toBe(12)
    expect([-1, 0, 7, 21, 60, 61].map(planStage)).toEqual(['past', 'today', 'final', 'near', 'mid', 'far'])
  })
})

it('ordre des propositions : stable pour une graine, bonne réponse répartie sur les 4 places', () => {
  const c = ['a', 'b', 'c', 'd']
  expect(seededOrder(c, 7)).toEqual(seededOrder(c, 7))
  const at = [0, 0, 0, 0]
  exercises.forEach((e) => {
    for (let s = 0; s < 20; s++) at[seededOrder(e.choices, s * 7919 + 13).indexOf(e.answer)]++
  })
  const total = at.reduce((a, b) => a + b)
  for (const n of at) expect(Math.abs(n / total - 0.25)).toBeLessThan(0.03)
})

describe('état de préparation', () => {
  const mock = (correct: number) => ({ date: 1, correct, total: 40, passed: correct >= 32, durationMs: 1, byDomain: {} })
  const civic = (...c: number[]) => readiness({ civic: { items: {}, mocks: c.map(mock) } })[0].state
  it('civique : prêt seulement avec une marge trois fois de suite', () => {
    expect(civic()).toBe('none')
    expect(civic(30)).toBe('working')
    expect(civic(33)).toBe('close')
    expect(civic(36, 36)).toBe('close')
    expect(civic(34, 36, 35)).toBe('ready')
    expect(civic(38, 38, 31)).toBe('working')
  })
  it('compréhension : un bon total sans B2 ne suffit pas', () => {
    const t = (correct: number, b2: number) => ({ date: 1, format: 'tcf' as const, correct, total: 25, durationMs: 1, byLevel: { B2: { correct: b2, total: 10 } } })
    const state = (...x: ReturnType<typeof t>[]) => readiness({ reading: { results: {}, tests: x } })[1].state
    expect(state(t(20, 4), t(20, 4))).toBe('close')
    expect(state(t(20, 7), t(21, 7))).toBe('ready')
  })
  it('écrit, oral, entretien : jamais déclarés prêts par l’app', () => {
    const rows = readiness({ speaking: [{ id: 'interview-1', date: 1 }, { id: 'tcf-eo1', date: 1 }] })
    expect(rows.slice(3).map((r) => [r.id, r.state, r.count])).toEqual([['writing', 'none', 0], ['speaking', 'human', 1], ['interview', 'human', 1]])
  })
})

describe('rappel dans l’agenda', () => {
  const r = { time: '19:05', minutes: 12, title: 'Français, 12 min', description: 'Séance du jour', url: 'https://example.org/app/', until: '2027-03-01' }
  it('fichier .ics valide : CRLF, lignes ≤ 75 octets, répétition quotidienne jusqu’à l’examen', () => {
    const ics = buildIcs(r, now)
    const lines = ics.split('\r\n')
    expect(lines.every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true)
    expect(ics).toContain('DTSTART:20261223T190500')
    expect(ics).toContain('DTEND:20261223T191700')
    expect(ics).toContain('RRULE:FREQ=DAILY;UNTIL=20270301T235959')
    expect(ics).toContain('SUMMARY:Français\\, 12 min')
    expect(lines.filter((l) => l.startsWith('BEGIN:')).length).toBe(lines.filter((l) => l.startsWith('END:')).length)
  })
  it('heure déjà passée : commence demain ; lien Google Agenda équivalent', () => {
    expect(buildIcs({ ...r, time: '08:00' }, now)).toContain('DTSTART:20261224T080000')
    const u = new URL(googleCalendarUrl(r, 'Europe/Paris', now))
    expect(u.searchParams.get('dates')).toBe('20261223T190500/20261223T191700')
    expect(u.searchParams.get('recur')).toBe('RRULE:FREQ=DAILY;UNTIL=20270301T235959')
  })
})
