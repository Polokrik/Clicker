import { describe, expect, it } from 'vitest'
import { Rating } from 'ts-fsrs'
import { domains, exam, exercises, notions, officialQuestions, sources } from '../../civic'
import { buildDailySession, buildMock, notionMastery, scoreMock } from '../civic'
import { applyReview, newItemState } from '../scheduler'

describe('référentiel civique', () => {
  it('14 notions officielles, réparties dans les 5 domaines', () => {
    expect(notions).toHaveLength(14)
    expect(new Set(notions.map((n) => n.domain)).size).toBe(5)
  })

  it('connaissances de l’annexe I importées pour chaque notion', () => {
    for (const n of notions) {
      expect(n.knowledge_status, n.id).toBe('imported')
      expect(n.knowledge.length, n.id).toBeGreaterThan(0)
    }
  })

  it('répartition réglementaire : 28 connaissances + 12 situations = 40, réussite à 32', () => {
    expect(notions.reduce((s, n) => s + n.quota_knowledge, 0)).toBe(exam.knowledge)
    for (const d of domains) {
      expect(notions.filter((n) => n.domain === d.id).reduce((s, n) => s + n.quota_knowledge, 0), d.id).toBe(d.knowledge)
    }
    expect(domains.reduce((s, d) => s + d.knowledge, 0)).toBe(exam.knowledge)
    expect(domains.reduce((s, d) => s + d.situations, 0)).toBe(exam.situations)
    expect(exam.knowledge + exam.situations).toBe(exam.questions)
    expect(exam).toMatchObject({ questions: 40, duration_minutes: 45, pass_mark: 32 })
  })

  it('chaque source a une date de vérification et un niveau d’acquisition ; un PDF validé a son empreinte', () => {
    for (const s of sources) {
      expect(s.checked_at, s.id).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      if (s.acquisition === 'validated') expect(s.sha256, s.id).toMatch(/^[0-9a-f]{64}$/)
    }
  })

  it('aucun exercice n’est présenté comme officiel : origine application, intitulé officiel référencé', () => {
    const officialIds = new Set(officialQuestions.map((q) => q.id))
    const byId = Object.fromEntries(officialQuestions.map((q) => [q.id, q]))
    for (const e of exercises) {
      expect(e.origin).toBe('application')
      if (e.type === 'official_stem') {
        expect(officialIds.has(e.official_ref!), e.id).toBe(true)
        expect(byId[e.official_ref!].text, e.id).toBe(e.question)
        expect(byId[e.official_ref!].domain, e.id).toBe(e.domain)
      }
    }
  })
})

describe('banque d’exercices', () => {
  it('au moins le double du quota de l’examen pour chaque notion et chaque domaine (limite les répétitions)', () => {
    for (const n of notions) {
      const k = exercises.filter((e) => e.notion === n.id && e.type === 'official_stem').length
      expect(k, n.id).toBeGreaterThanOrEqual(2 * n.quota_knowledge)
    }
    for (const d of domains) {
      const sit = exercises.filter((e) => e.domain === d.id && e.type === 'original_situation').length
      expect(sit, d.id).toBeGreaterThanOrEqual(2 * d.situations)
    }
  })

  it('identifiants uniques', () => {
    expect(new Set(exercises.map((e) => e.id)).size).toBe(exercises.length)
  })
})

describe('examen blanc', () => {
  it('respecte exactement la répartition par notion, par domaine et par type', () => {
    const { questions, shortfalls } = buildMock(exercises, notions, domains)
    expect(shortfalls).toEqual([])
    expect(questions).toHaveLength(40)
    for (const n of notions) {
      expect(questions.filter((q) => q.notion === n.id && q.type === 'official_stem'), n.id).toHaveLength(n.quota_knowledge)
    }
    for (const d of domains) {
      expect(questions.filter((q) => q.domain === d.id && q.type === 'official_stem'), d.id).toHaveLength(d.knowledge)
      expect(questions.filter((q) => q.domain === d.id && q.type === 'original_situation'), d.id).toHaveLength(d.situations)
    }
    expect(new Set(questions.map((q) => q.id)).size).toBe(40)
  })

  it('évite les questions des examens récents tant qu’il en reste d’autres', () => {
    const first = buildMock(exercises, notions, domains).questions.map((q) => q.id)
    const second = buildMock(exercises, notions, domains, Math.random, new Set(first)).questions
    expect(second.filter((q) => first.includes(q.id))).toEqual([])
    expect(second).toHaveLength(40)
  })

  it('signale un quota impossible au lieu de compléter avec autre chose', () => {
    const { shortfalls } = buildMock(exercises.slice(0, 5), notions, domains)
    expect(shortfalls.length).toBeGreaterThan(0)
  })

  it('note sur 40 avec seuil à 32', () => {
    const { questions } = buildMock(exercises, notions, domains)
    const answers = questions.map((q, i) => (i < 32 ? q.answer : null))
    expect(scoreMock(questions, answers, exam.pass_mark)).toMatchObject({ correct: 32, passed: true })
    answers[0] = null
    expect(scoreMock(questions, answers, exam.pass_mark).passed).toBe(false)
  })
})

describe('séance du jour', () => {
  it('remet en tête une erreur récente, puis complète avec du neuf', () => {
    const now = new Date('2026-12-21T10:00:00Z')
    const failed = exercises[3]
    const progress = { [failed.id]: applyReview(newItemState(now), Rating.Again, now) }
    const session = buildDailySession(exercises, progress, 10, now)
    expect(session).toHaveLength(10)
    expect(session[0].id).toBe(failed.id)
    expect(new Set(session.map((e) => e.id)).size).toBe(10)
  })

  it('la maîtrise d’une notion ne compte que les réussites répétées', () => {
    const now = new Date('2026-12-21T10:00:00Z')
    const e = exercises[0]
    let s = applyReview(newItemState(now), Rating.Good, now)
    expect(notionMastery(e.notion, exercises, { [e.id]: s }).solid).toBe(0)
    s = applyReview(s, Rating.Good, new Date(now.getTime() + 3 * 86_400_000))
    expect(notionMastery(e.notion, exercises, { [e.id]: s }).seen).toBe(1)
  })
})
