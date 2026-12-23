import type { PlayerState } from './types'

/** Date locale AAAA-MM-JJ : la journée de la personne, pas celle de Greenwich. */
export function dayKey(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

const KEPT_DAYS = 120

/** Ajoute des réponses à la journée en cours (trace des jours travaillés). */
export function withActivity(player: PlayerState, answers = 1, now: Date = new Date()): PlayerState {
  const today = dayKey(now)
  const activity = { ...player.activity, [today]: (player.activity?.[today] ?? 0) + answers }
  const old = Object.keys(activity).sort().slice(0, -KEPT_DAYS)
  for (const k of old) delete activity[k]
  return { ...player, activity }
}

/** Les sept derniers jours, du plus ancien à aujourd'hui. */
export function lastWeek(activity: Record<string, number> | undefined, now: Date = new Date()): { date: Date; key: string; worked: boolean }[] {
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i)
    const key = dayKey(date)
    return { date, key, worked: (activity?.[key] ?? 0) > 0 }
  })
}

/** Jours restants avant une date locale (0 = aujourd'hui, négatif = passée). */
export function daysUntil(date: string, now: Date = new Date()): number {
  const [y, m, d] = date.split('-').map(Number)
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((Date.UTC(y, m - 1, d) - today) / 86_400_000)
}

/** Étape du plan à rebours : ce qu'il est utile de faire à cette distance de l'examen. */
export type PlanStage = 'far' | 'mid' | 'near' | 'final' | 'today' | 'past'
export function planStage(days: number): PlanStage {
  if (days < 0) return 'past'
  if (days === 0) return 'today'
  if (days <= 7) return 'final'
  if (days <= 21) return 'near'
  if (days <= 60) return 'mid'
  return 'far'
}
