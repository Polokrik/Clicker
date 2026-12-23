import { useCallback, useEffect, useRef, useState } from 'react'
import type { RunState } from '../engine/types'
import { useGame } from '../store/gameStore'

/**
 * Épreuve chronométrée que l'on peut interrompre sans rien perdre. Chaque réponse est
 * enregistrée ; le chronomètre s'arrête quand l'app passe en arrière-plan ou se ferme.
 *
 * `create` tire les questions d'une nouvelle épreuve ; `isValid` écarte une épreuve
 * enregistrée dont une question n'existe plus (mise à jour des contenus). `preset` : questions
 * d'une épreuve déjà passée, à refaire à l'identique (ordre des propositions différent).
 */
export function useTimedRun(
  key: string,
  limitMs: number,
  create: () => string[],
  isValid: (id: string) => boolean,
  preset?: string[],
) {
  const saveRun = useGame((s) => s.saveRun)
  const [run, setRun] = useState<RunState>(() => {
    const saved = useGame.getState().player.runs?.[key]
    if (saved && saved.ids.length > 0 && saved.ids.every(isValid)) return saved
    const same = !!preset && preset.length > 0 && preset.every(isValid)
    const ids = same ? preset : create()
    return { ids, answers: ids.map(() => null), index: 0, elapsedMs: 0, seed: Math.floor(Math.random() * 1e9), ...(same && { repeat: true }) }
  })
  const base = useRef(run.elapsedMs)
  const since = useRef<number | null>(null)
  const latest = useRef(run)
  const over = useRef(false)
  const [left, setLeft] = useState(limitMs - run.elapsedMs)

  const elapsed = useCallback(() => base.current + (since.current === null ? 0 : Date.now() - since.current), [])

  const update = useCallback(
    (patch: Partial<RunState>) => {
      const next = { ...latest.current, ...patch, elapsedMs: elapsed() }
      latest.current = next
      setRun(next)
      saveRun(key, next)
    },
    [elapsed, key, saveRun],
  )

  // Le temps ne tourne que lorsque l'épreuve est à l'écran ; tout est enregistré en la quittant.
  useEffect(() => {
    const start = () => {
      if (!over.current) since.current ??= Date.now()
    }
    const pause = () => {
      if (over.current) return
      base.current = elapsed()
      since.current = null
      latest.current = { ...latest.current, elapsedMs: base.current }
      saveRun(key, latest.current)
    }
    const onVisibility = () => (document.visibilityState === 'visible' ? start() : pause())
    start()
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', pause)
    const tick = setInterval(() => setLeft(Math.max(0, limitMs - elapsed())), 1000)
    return () => {
      clearInterval(tick)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', pause)
      pause()
    }
  }, [elapsed, key, limitMs, saveRun])

  /** Fin de l'épreuve : arrête le temps, efface l'épreuve en cours et rend la durée. */
  const finish = useCallback((): number => {
    const duration = Math.min(limitMs, elapsed())
    over.current = true
    base.current = duration
    since.current = null
    saveRun(key, null)
    return duration
  }, [elapsed, key, limitMs, saveRun])

  return { run, update, left, finish }
}

/** Questions des trois dernières épreuves de ces formats : une nouvelle épreuve commence par les autres. */
export const recentIds = (formats: string[]): Set<string> =>
  new Set(
    (useGame.getState().player.reading?.tests ?? [])
      .filter((t) => formats.includes(t.format))
      .slice(-3)
      .flatMap((t) => (t.copy ?? []).map((c) => c.id)),
  )

export const clock = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.floor((ms % 60_000) / 1000)).padStart(2, '0')}`
