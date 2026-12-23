import { useState, type ReactNode } from 'react'
import type { CopyEntry } from '../../engine/types'
import { STR } from '../../i18n/strings'
import { Corrections, mistakesOf } from './Corrections'
import { Drill } from './Drill'

export function ScoreRows({ rows }: { rows: { label: string; correct: number; total: number }[] }) {
  return rows.map((r) => (
    <div key={r.label} className="rule-row">
      <div className="rule-head">
        <span>{r.label}</span>
        <span>
          {r.correct}/{r.total}
        </span>
      </div>
      <div className="civic-bar" aria-hidden>
        <span style={{ width: `${(100 * r.correct) / r.total}%` }} />
      </div>
    </div>
  ))
}

/**
 * Fin d'épreuve, ou épreuve rouverte depuis les progrès : le bilan (`children`), de quoi
 * recommencer sans limite, puis le corrigé expliqué.
 */
export function ExamResult({
  children,
  copy,
  onNew,
  onSame,
  newLabel = STR.fix.again,
  first,
  details,
  onDone,
  doneLabel = STR.civic.back,
}: {
  children: ReactNode
  copy: CopyEntry[]
  onNew?: () => void
  onSame?: () => void
  newLabel?: string
  /** Action principale propre à l'écran ; sinon, refaire ses erreurs. */
  first?: ReactNode
  /** Détail du bilan, sous les actions. */
  details?: ReactNode
  onDone: () => void
  doneLabel?: string
}) {
  const [drill, setDrill] = useState<string[] | null>(null)
  const mistakes = mistakesOf(copy)
  if (drill) return <Drill ids={drill} onDone={() => setDrill(null)} />
  return (
    <div className="screen civic">
      {children}
      <div className="retry">
        {first}
        {mistakes.length > 0 && (
          <button className={first ? 'ghost-btn' : 'primary-btn'} onClick={() => setDrill(mistakes)}>
            {STR.fix.redo} ({mistakes.length})
          </button>
        )}
        {onNew && (
          <button className={first || mistakes.length > 0 ? 'ghost-btn' : 'primary-btn'} onClick={onNew}>
            {newLabel}
          </button>
        )}
        {onSame && (
          <>
            <button className="ghost-btn" onClick={onSame}>
              {STR.fix.same}
            </button>
            <p className="muted">{STR.fix.sameHint}</p>
          </>
        )}
      </div>
      {details}
      <Corrections copy={copy} />
      <button className="ghost-btn" style={{ marginTop: 16 }} onClick={onDone}>
        {doneLabel}
      </button>
    </div>
  )
}
