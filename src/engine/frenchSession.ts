import type { Pack } from '../content/schema'
import type { ItemState } from './types'
import { itemStatus, weakVeins, type Cefr, type PlacementScore } from './mastery'

const ORDER: Cefr[] = ['A1', 'A2', 'B1', 'B2']

/**
 * Niveau de départ après le test : le niveau juste au-dessus de celui atteint
 * (B2 reste B2). Sans test, on commence au A2.
 */
export function startLevel(level: string | null | undefined): Cefr {
  if (!level) return 'A2'
  const i = ORDER.indexOf(level as Cefr)
  return i < 0 ? 'A2' : ORDER[Math.min(i + 1, ORDER.length - 1)]
}

export interface FrenchSessionPlan {
  /** Révisions : erreurs et éléments dus, en premier. */
  reviews: string[]
  /** Règle du jour (veine) et ses éléments nouveaux. */
  veinId: string | null
  newItems: string[]
  /**
   * Exercices actifs (≈ 8 à 12) : les nouveaux éléments une 1re fois (reconnaissance),
   * des éléments fragiles d'autres règles, puis les nouveaux une 2e fois (production).
   */
  practice: { id: string; round: 1 | 2 }[]
}

/**
 * Séance quotidienne de français (~12 min, modèle du cahier : révision ciblée,
 * nouvelle notion, exercice actif, correction expliquée). Pure et testable.
 */
export function buildFrenchSession(
  pack: Pack,
  items: Record<string, ItemState>,
  opts: {
    placement?: { level: string | null; results: Record<string, PlacementScore> }
    completedVeins?: string[]
    now?: Date
    maxReviews?: number
    newCount?: number
    fragileCount?: number
  } = {},
): FrenchSessionPlan {
  const now = opts.now ?? new Date()
  const maxReviews = opts.maxReviews ?? 6
  const newCount = opts.newCount ?? 4

  const reviews = Object.keys(items)
    .filter((id) => pack.items[id] && itemStatus(items[id], now) === 'due')
    // Ratés d'abord, puis les plus en retard.
    .sort((a, b) => Math.sign(items[a].streak) - Math.sign(items[b].streak) || +new Date(items[a].fsrs.due) - +new Date(items[b].fsrs.due))
    .slice(0, maxReviews)

  const order = pack.filons.flatMap((f) => f.veins).filter((id) => pack.veins[id])
  const unseen = (veinId: string) => pack.veins[veinId].items.filter((i) => !items[i.id] || itemStatus(items[i.id], now) === 'new')
  const done = new Set(opts.completedVeins ?? [])
  const weak = opts.placement ? weakVeins(opts.placement.results) : []
  const level = startLevel(opts.placement?.level)

  // Règle du jour : d'abord une règle faible du test, puis le niveau de départ, puis n'importe quelle règle restante.
  const candidates = [
    ...weak.filter((id) => pack.veins[id]),
    ...order.filter((id) => pack.veins[id].cefr === level),
    ...order.filter((id) => ORDER.indexOf(pack.veins[id].cefr) > ORDER.indexOf(level)),
    ...order,
  ]
  const veinId = candidates.find((id) => !done.has(id) && unseen(id).length > 0) ?? null
  const newItems = veinId ? unseen(veinId).slice(0, newCount).map((i) => i.id) : []

  // Fragiles : déjà vus, pas encore solides, pas déjà en révision — la règle du jour d'abord.
  const fragile = Object.keys(items)
    .filter((id) => pack.items[id] && !reviews.includes(id) && !newItems.includes(id) && itemStatus(items[id], now) === 'shaky')
    .sort((a, b) => Number(pack.items[b].vein === veinId) - Number(pack.items[a].vein === veinId))
    .slice(0, opts.fragileCount ?? 4)
  const practice = [
    ...newItems.map((id) => ({ id, round: 1 as const })),
    ...fragile.map((id) => ({ id, round: 1 as const })),
    ...newItems.map((id) => ({ id, round: 2 as const })),
  ]

  return { reviews, veinId, newItems, practice }
}
