import type { CivicExercise } from '../civic'
import type { Pack } from '../content/schema'
import type { ListeningDoc } from '../oral'
import type { ReadingText } from '../reading'
import type { ExerciseType, PlayerState, SessionLog, TodayRun, TodayStep } from './types'
import { buildDailySession } from './civic'
import { buildFrenchSession, startLevel } from './frenchSession'
import { pickExercise } from './exercise'
import { dayKey } from './activity'

export const TODAY_MINUTES = [3, 12] as const

/** Durée moyenne d'une étape, correction lue comprise (secondes). */
const COST = { card: 25, fr: 20, civic: 35, question: 25 }
const WORDS_PER_SECOND = { read: 2.2, listen: 2.5 }

export interface TodayContext {
  pack: Pack
  player: Pick<PlayerState, 'items' | 'placement' | 'completedVeins' | 'civic' | 'reading' | 'sessions'>
  /** Vides quand la langue apprise n'est pas le français : la séance ne contient alors que des exercices de langue. */
  civic: CivicExercise[]
  texts: ReadingText[]
  docs: ListeningDoc[]
  goal: 'french' | 'civic'
  minutes: number
  now?: Date
  rng?: () => number
}

const words = (s: string) => s.split(/\s+/).length
export const readSeconds = (t: ReadingText) => words(t.body) / WORDS_PER_SECOND.read + t.questions.length * COST.question
export const listenSeconds = (d: ListeningDoc) =>
  words(d.segments.map((s) => s.text).join(' ')) / WORDS_PER_SECOND.listen + d.questions.length * COST.question

/** Rythme réel : durée constatée ÷ durée estimée, sur les 5 dernières séances (1 = rythme standard). */
export function pace(sessions: SessionLog[] | undefined): number {
  const last = (sessions ?? []).slice(-5)
  const planned = last.reduce((s, x) => s + x.planned, 0)
  if (last.length < 2 || planned === 0) return 1
  return Math.min(1.8, Math.max(0.6, last.reduce((s, x) => s + x.minutes, 0) / planned))
}

/**
 * Texte ou document sonore du jour : au niveau visé, jamais fait d'abord, puis raté,
 * puis le plus ancien ; seulement s'il tient dans le temps disponible.
 */
function pickSupport<S extends { id: string; level: string; questions: { id: string }[] }>(
  sources: S[],
  seconds: (s: S) => number,
  budget: number,
  level: string,
  results: NonNullable<PlayerState['reading']>['results'],
  rng: () => number,
): S | null {
  const order = ['A1', 'A2', 'B1', 'B2']
  const rank = (s: S) => {
    const seen = s.questions.map((q) => results[q.id]).filter(Boolean)
    const state = seen.length === 0 ? 0 : seen.some((r) => !r.correct) ? 1 : 2
    return state * 1e15 + Math.max(0, ...seen.map((r) => r.at))
  }
  return (
    sources
      .filter((s) => seconds(s) <= budget)
      .map((s) => ({ s, rank: rank(s), gap: Math.abs(order.indexOf(s.level) - order.indexOf(level)), r: rng() }))
      .sort((a, b) => a.gap - b.gap || a.rank - b.rank || a.r - b.r)[0]?.s ?? null
  )
}

/**
 * Séance du jour : un seul enchaînement prêt à suivre, qui mélange français et examen
 * civique et qui tient dans la durée choisie, au rythme constaté de la personne.
 * L'objectif principal passe en premier : si on s'arrête en route, l'essentiel est fait.
 */
export function buildToday(ctx: TodayContext): TodayRun {
  const now = ctx.now ?? new Date()
  const rng = ctx.rng ?? Math.random
  const { player, pack, minutes } = ctx
  const long = minutes >= 10
  const withCivic = ctx.civic.length > 0
  const civicFirst = withCivic && ctx.goal === 'civic'
  // Une personne deux fois plus lente reçoit deux fois moins d'étapes, pas une séance deux fois plus longue.
  const budget = (minutes * 60) / pace(player.sessions)

  const french = (maxReviews: number, newCount: number, fragileCount: number) =>
    buildFrenchSession(pack, player.items, {
      placement: player.placement,
      completedVeins: player.completedVeins,
      now,
      maxReviews,
      newCount,
      fragileCount,
    })

  const frenchShare = !withCivic ? 1 : civicFirst ? 0.35 : 0.6
  const slots = Math.max(2, Math.floor((budget * (long ? 0.72 : 1) * frenchShare) / COST.fr))
  // Une règle nouvelle coûte cher (fiche + deux exercices par élément) : pas dans une séance courte qui a déjà des révisions.
  let plan = french(slots, 0, slots)
  const waiting = plan.reviews.length + plan.practice.length
  const perNew = (COST.card + 2 * COST.fr) / COST.fr
  const room = Math.floor((slots - Math.min(waiting, long ? Math.floor(slots * 0.55) : slots)) / perNew)
  // Au tout début, rien n'attend : on présente au moins un élément, même en 3 minutes.
  const newCount = Math.min(long ? 4 : 2, Math.max(room, waiting === 0 ? 1 : 0))
  if (newCount > 0) {
    const left = Math.max(0, Math.floor(slots - newCount * perNew))
    plan = french(left, newCount, 0)
    plan = french(left, newCount, Math.max(0, left - plan.reviews.length))
  }

  const spot = (id: string) => pack.items[id].allowSpot && pack.items[id].wrong.length > 0
  const typeFor = (id: string, round: 1 | 2): ExerciseType => {
    const n = plan.newItems.indexOf(id)
    if (n < 0) return pickExercise(player.items[id]?.tier ?? 0, rng, spot(id))
    // Nouvel élément : d'abord le reconnaître, puis le produire.
    if (round === 1) return n % 2 === 0 ? 'qcm' : 'cloze'
    return spot(id) && n % 2 === 1 ? 'spot' : 'type'
  }
  const frSteps: TodayStep[] = [
    ...plan.reviews.map((id) => ({ kind: 'fr' as const, id, exercise: typeFor(id, 1) })),
    ...plan.newItems.map((id) => ({ kind: 'card' as const, id })),
    ...plan.practice.map((p) => ({ kind: 'fr' as const, id: p.id, exercise: typeFor(p.id, p.round) })),
  ]
  const seconds = (steps: TodayStep[]) =>
    steps.reduce((s, x) => s + (x.kind === 'card' ? COST.card : x.kind === 'fr' ? COST.fr : x.kind === 'civic' ? COST.civic : 0), 0)

  let used = seconds(frSteps)
  const support: TodayStep[] = []
  if (long && (ctx.texts.length > 0 || ctx.docs.length > 0)) {
    const level = startLevel(player.placement?.level)
    const results = player.reading?.results ?? {}
    const room = budget - used - (withCivic ? 4 * COST.civic : 0)
    // Un jour on lit, un jour on écoute.
    const listenToday = (player.sessions?.length ?? 0) % 2 === 1
    const doc = listenToday ? pickSupport(ctx.docs, listenSeconds, room, level, results, rng) : null
    const text = doc ? null : pickSupport(ctx.texts, readSeconds, room, level, results, rng)
    if (doc) {
      support.push({ kind: 'listen', id: doc.id })
      used += listenSeconds(doc)
    } else if (text) {
      support.push({ kind: 'read', id: text.id })
      used += readSeconds(text)
    }
  }
  const civicSteps: TodayStep[] = withCivic
    ? buildDailySession(ctx.civic, player.civic?.items ?? {}, Math.max(1, Math.round((budget - used) / COST.civic)), now, rng).map((e) => ({
        kind: 'civic',
        id: e.id,
      }))
    : []
  used += seconds(civicSteps)

  return {
    date: dayKey(now),
    minutes,
    planned: Math.max(1, Math.round((used / 60) * 10) / 10),
    steps: civicFirst ? [...civicSteps, ...frSteps, ...support] : [...frSteps, ...civicSteps, ...support],
    index: 0,
    results: [],
    elapsedMs: 0,
  }
}

/** Contenu d'une séance, pour l'annoncer avant de commencer. */
export function countSteps(steps: TodayStep[]) {
  const n = { reviews: 0, newItems: 0, civic: 0, read: 0, listen: 0 }
  for (const s of steps) {
    if (s.kind === 'card') n.newItems++
    else if (s.kind === 'fr') n.reviews++
    else n[s.kind]++
  }
  return n
}

/** Séance encore reprenable : commencée aujourd'hui, et dont tous les contenus existent encore. */
export function isResumable(run: TodayRun | undefined, exists: (s: TodayStep) => boolean, now: Date = new Date()): run is TodayRun {
  return !!run && run.date === dayKey(now) && run.index < run.steps.length && run.steps.every(exists)
}
