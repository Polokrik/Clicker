import type { CopyEntry } from '../../engine/types'
import { useGame } from '../../store/gameStore'
import { STR, UI_LANG } from '../../i18n/strings'
import { activePack } from '../../content'
import { ExamResult } from './ExamResult'
import type { RunKey } from './RunControls'

export interface PastExam {
  key: RunKey
  date: number
  correct: number
  total: number
  copy?: CopyEntry[]
  repeat?: boolean
}

/** Clé d'épreuve d'un test de compréhension, d'après le format enregistré. */
const keyOf = (format: string) => (format === 'tcf-co' ? 'listening' : `reading:${format}`) as RunKey
const day = (date: number) => new Date(date).toLocaleDateString(UI_LANG)

/** Épreuves passées : chaque ligne rouvre le corrigé ; de quoi en refaire une autre à tout moment. */
export function PastExams({
  part,
  onReview,
  onOpenRun,
  onOpenPlacement,
}: {
  part: 'french' | 'civic'
  onReview: (exam: PastExam) => void
  onOpenRun: (key: RunKey) => void
  onOpenPlacement: (result: boolean) => void
}) {
  const { player } = useGame()
  const exams: PastExam[] = (
    part === 'civic'
      ? (player.civic?.mocks ?? []).map((m) => ({ ...m, key: 'mock' as const }))
      : (player.reading?.tests ?? []).map((t) => ({ ...t, key: keyOf(t.format) }))
  )
    .reverse()
    .slice(0, 8)
  const placement = part === 'french' ? player.placement : undefined
  const withExam = activePack.targetLang === 'fr'
  return (
    <section className="shop-section">
      <h2>{STR.fix.history}</h2>
      {placement && (
        <button className="exam-row" onClick={() => onOpenPlacement(true)}>
          <span>
            <strong>{STR.placement.title}</strong>
            <span className="muted">
              {day(placement.date)} · {STR.fix.review}
            </span>
          </span>
          <strong>{placement.level ?? '–'}</strong>
          <span aria-hidden>›</span>
        </button>
      )}
      {exams.map((e) => (
        <button key={e.date} className="exam-row" disabled={!e.copy} onClick={() => onReview(e)}>
          <span>
            <strong>{STR.run.names[e.key]}</strong>
            <span className="muted">
              {day(e.date)}
              {e.repeat && ` · ${STR.fix.repeated}`} · {e.copy ? STR.fix.review : STR.fix.noCopy}
            </span>
          </span>
          <strong>
            {e.correct}/{e.total}
          </strong>
          {e.copy && <span aria-hidden>›</span>}
        </button>
      ))}
      {!placement && exams.length === 0 && <p className="muted">{STR.fix.noHistory}</p>}
      <div className="retry">
        {part === 'french' && (
          <button className="ghost-btn" onClick={() => onOpenPlacement(false)}>
            {player.runs?.placement ? `${STR.placement.title} · ${STR.run.resume}` : placement ? STR.fix.againTest : STR.placement.cta}
          </button>
        )}
        {withExam &&
          (part === 'civic' ? (['mock'] as const) : (['reading:tcf', 'listening'] as const)).map((k) => (
            <button key={k} className="ghost-btn" onClick={() => onOpenRun(k)}>
              {STR.run.names[k]} · {player.runs?.[k] ? STR.run.resume : STR.fix.start}
            </button>
          ))}
      </div>
    </section>
  )
}

/** Corrigé d'une épreuve passée. Une épreuve du même type en pause se reprend d'abord : on n'en ouvre pas deux. */
export function ExamReview({
  exam,
  onOpenRun,
  onBack,
}: {
  exam: PastExam
  onOpenRun: (key: RunKey, preset?: string[]) => void
  onBack: () => void
}) {
  const { player } = useGame()
  const copy = exam.copy ?? []
  const paused = !!player.runs?.[exam.key]
  return (
    <ExamResult
      copy={copy}
      onNew={() => onOpenRun(exam.key)}
      newLabel={paused ? `${STR.run.paused} · ${STR.run.resume}` : undefined}
      onSame={paused ? undefined : () => onOpenRun(exam.key, copy.map((c) => c.id))}
      onDone={onBack}
    >
      <button className="civic-back" onClick={onBack}>
        ← {STR.civic.back}
      </button>
      <h2 className="civic-title">{STR.run.names[exam.key]}</h2>
      <p className="civic-score">
        <strong>
          {exam.correct}/{exam.total}
        </strong>{' '}
        · {day(exam.date)}
      </p>
    </ExamResult>
  )
}
