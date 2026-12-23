import { useState } from 'react'
import { useGame } from '../../store/gameStore'
import { STR } from '../../i18n/strings'
import { exam } from '../../civic'
import { LISTENING_TEST, READING_FORMATS } from '../../engine/reading'
import { clock } from '../useTimedRun'

export type RunKey = 'mock' | 'reading:tcf' | 'reading:tef' | 'listening'

const minutesOf = (id: string) => READING_FORMATS.find((f) => f.id === id)?.minutes ?? 0
/** Durée maximale de chaque épreuve. */
export const RUN_LIMIT_MS: Record<RunKey, number> = {
  mock: exam.duration_minutes * 60_000,
  'reading:tcf': minutesOf('tcf') * 60_000,
  'reading:tef': minutesOf('tef') * 60_000,
  listening: LISTENING_TEST.minutes * 60_000,
}

/** Carte « épreuve en pause » : reprendre, ou abandonner après confirmation. Rien si aucune épreuve n'est en cours. */
export function ResumeCard({ runKey, onResume }: { runKey: RunKey; onResume: () => void }) {
  const { player, saveRun } = useGame()
  const [confirm, setConfirm] = useState(false)
  const run = player.runs?.[runKey]
  if (!run) return null
  const answered = run.answers.filter(Boolean).length
  return (
    <div className="resume-card">
      <strong>
        {STR.run.paused} · {STR.run.names[runKey]}
      </strong>
      <span className="muted">
        {answered}/{run.ids.length} {STR.run.answered} · {clock(RUN_LIMIT_MS[runKey] - run.elapsedMs)} {STR.run.left}
      </span>
      <button className="primary-btn" onClick={onResume}>
        {STR.run.resume}
      </button>
      {confirm ? (
        <div className="lesson-nav">
          <button className="ghost-btn" onClick={() => setConfirm(false)}>
            {STR.run.keep}
          </button>
          <button className="ghost-btn danger" onClick={() => saveRun(runKey, null)}>
            {STR.run.discardConfirm}
          </button>
        </div>
      ) : (
        <button className="text-btn" onClick={() => setConfirm(true)}>
          {STR.run.discard}
        </button>
      )}
    </div>
  )
}

/** En-tête d'épreuve : position, temps restant, pause. */
export function RunHeader({ title, left, onPause }: { title: string; left: number; onPause: () => void }) {
  return (
    <div className="lesson-header">
      <span className="phase">{title}</span>
      <span className="civic-timer" aria-label={STR.civic.timeLeft}>
        {clock(left)}
      </span>
      <button className="quit" onClick={onPause}>
        ❚❚ {STR.run.pause}
      </button>
    </div>
  )
}

/** Avant de rendre une copie incomplète : y retourner, ou terminer quand même. */
export function UnansweredPrompt({ count, onBack, onFinish }: { count: number; onBack: () => void; onFinish: () => void }) {
  return (
    <div className="resume-card" role="alertdialog" aria-label={STR.run.unanswered}>
      <strong>
        {STR.run.unanswered} {count}
      </strong>
      <span className="muted">{STR.run.unansweredHint}</span>
      <button className="primary-btn" onClick={onBack}>
        {STR.run.goFirst}
      </button>
      <button className="ghost-btn" onClick={onFinish}>
        {STR.run.finishAnyway}
      </button>
    </div>
  )
}
