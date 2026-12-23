import type { Pack } from '../content/schema'
import type { CivicExercise, Notion } from '../civic'
import type { ItemState, PlayerState } from './types'
import { itemStatus } from './mastery'

/**
 * Rapport de statistiques téléchargeable (JSON) : erreurs par question, par notion
 * civique et par règle de français, épreuves passées. Il sert à repérer les questions
 * trop difficiles ou ambiguës et à enrichir les banques. Aucune donnée personnelle
 * n'y figure, à part les textes rédigés en expression écrite (inclus seulement si demandé).
 */
export const REPORT_VERSION = 2

const rate = (errors: number, attempts: number) => (attempts === 0 ? null : Math.round((100 * errors) / attempts) / 100)

function itemStats(s: ItemState, now: Date) {
  return {
    attempts: s.totalReps,
    errors: s.lapses,
    error_rate: rate(s.lapses, s.totalReps),
    status: itemStatus(s, now),
    last_review: s.fsrs.last_review ? new Date(s.fsrs.last_review).toISOString() : null,
  }
}

export interface ReportContext {
  build: string
  mode: string
  goal: string
  pack: Pack
  civicExercises: CivicExercise[]
  notions: Notion[]
  includeTexts?: boolean
  /** Question posée et réponse attendue, pour relire un doute sans ouvrir l'app. */
  describe?: (id: string) => { kind: string; question: string; answer: string } | null
  now?: Date
}

export function buildStatsReport(player: PlayerState, ctx: ReportContext) {
  const now = ctx.now ?? new Date()
  const civicItems = player.civic?.items ?? {}

  const civicQuestions = ctx.civicExercises
    .filter((e) => civicItems[e.id])
    .map((e) => ({
      id: e.id,
      notion: e.notion,
      domain: e.domain,
      type: e.type,
      official_ref: e.official_ref,
      question: e.question,
      ...itemStats(civicItems[e.id], now),
    }))
    .sort((a, b) => (b.error_rate ?? 0) - (a.error_rate ?? 0))

  const civicByNotion = ctx.notions.map((n) => {
    const qs = civicQuestions.filter((q) => q.notion === n.id)
    const attempts = qs.reduce((s, q) => s + q.attempts, 0)
    const errors = qs.reduce((s, q) => s + q.errors, 0)
    return { notion: n.id, title: n.title, exercises_seen: qs.length, attempts, errors, error_rate: rate(errors, attempts) }
  })

  const frenchItems = Object.entries(player.items)
    .filter(([id]) => ctx.pack.items[id])
    .map(([id, s]) => {
      const it = ctx.pack.items[id]
      return { id, rule: it.vein, level: ctx.pack.veins[it.vein]?.cefr ?? null, form: it.word, sentence: it.example, tier: s.tier, ...itemStats(s, now) }
    })
    .sort((a, b) => (b.error_rate ?? 0) - (a.error_rate ?? 0))

  const frenchByRule = Object.values(ctx.pack.veins).map((v) => {
    const qs = frenchItems.filter((q) => q.rule === v.id)
    const attempts = qs.reduce((s, q) => s + q.attempts, 0)
    const errors = qs.reduce((s, q) => s + q.errors, 0)
    return { rule: v.id, name: v.name, level: v.cefr, items_seen: qs.length, attempts, errors, error_rate: rate(errors, attempts) }
  })

  return {
    report_version: REPORT_VERSION,
    generated_at: now.toISOString(),
    app: { build: ctx.build, mode: ctx.mode, goal: ctx.goal, pack: ctx.pack.id },
    summary: {
      french_answers: player.stats.reviewsTotal,
      french_correct: player.stats.reviewsCorrect,
      civic_mock_exams: player.civic?.mocks.length ?? 0,
      reading_tests: player.reading?.tests.length ?? 0,
      writing_submissions: player.writing?.attempts.length ?? 0,
      speaking_attempts: player.speaking?.length ?? 0,
      days_worked: Object.keys(player.activity ?? {}).length,
    },
    /** Questions que la personne juge douteuses : à relire en premier. */
    doubts: Object.entries(player.doubts ?? {}).map(([id, d]) => ({
      id,
      ...ctx.describe?.(id),
      ...(d.given !== undefined && { given: d.given }),
      at: new Date(d.at).toISOString(),
    })),
    placement: player.placement ?? null,
    sessions: player.sessions ?? [],
    civic: { by_notion: civicByNotion, mock_exams: player.civic?.mocks ?? [], questions: civicQuestions },
    french: { by_rule: frenchByRule, items: frenchItems },
    reading: {
      tests: player.reading?.tests ?? [],
      answers: Object.entries(player.reading?.results ?? {}).map(([id, r]) => ({ id, correct: r.correct, at: new Date(r.at).toISOString() })),
    },
    writing: (player.writing?.attempts ?? []).map((a) => ({
      prompt: a.promptId,
      date: new Date(a.date).toISOString(),
      words: a.words,
      self_assessment: a.self,
      ...(ctx.includeTexts ? { text: a.text } : {}),
    })),
  }
}
