import { useEffect, useRef, useState } from 'react'
import { playDoc } from '../../audio/playDoc'
import { useGame } from '../../store/gameStore'
import { STR } from '../../i18n/strings'
import type { ListeningDoc } from '../../oral'
import { questionById, type AnyQuestion } from '../questions'
import { QcmExercise } from '../exercises/QcmExercise'
import { Choices } from './Choices'
import { CivicQuestion } from './CivicQuestion'
import { CorrectionCard } from './CorrectionBody'
import { FeedbackCard, type Feedback } from './FeedbackCard'
import { TextCard } from './TextCard'

/** Écoute libre : ici on s'entraîne, on peut réécouter. */
function PlayButton({ doc, onPlayed }: { doc: ListeningDoc; onPlayed: () => void }) {
  const [state, setState] = useState<'idle' | 'playing' | 'played'>('idle')
  const stop = useRef<() => void>(() => undefined)
  useEffect(() => () => stop.current(), [])
  return (
    <button
      className="primary-btn"
      disabled={state === 'playing'}
      onClick={() => {
        setState('playing')
        onPlayed()
        stop.current = playDoc(doc, () => setState('played'))
      }}
    >
      {state === 'playing' ? STR.oral.playing : state === 'played' ? `↻ ${STR.oral.replay}` : `▶ ${STR.oral.play}`}
    </button>
  )
}

/** Refaire ses erreurs : une question à la fois, corrigée tout de suite, autant de fois qu'on veut. */
export function Drill({ ids, onDone }: { ids: string[]; onDone: () => void }) {
  const { answerItem, answerCivic, recordReading } = useGame()
  const [queue, setQueue] = useState(() => ids.map(questionById).filter((q): q is AnyQuestion => !!q))
  const [index, setIndex] = useState(0)
  const [given, setGiven] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [heard, setHeard] = useState(false)
  const [missed, setMissed] = useState<AnyQuestion[]>([])
  const since = useRef(Date.now())
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => {
    since.current = Date.now()
    top.current?.scrollTo(0, 0)
  }, [index])

  if (index >= queue.length) {
    return (
      <div className="screen civic">
        <h2 className="civic-title">{STR.fix.drillDone}</h2>
        <p className="civic-score">
          <strong>
            {queue.length - missed.length}/{queue.length}
          </strong>
        </p>
        <p className="muted">{missed.length === 0 ? STR.fix.allFixed : STR.fix.drillHint}</p>
        <div className="retry">
          {missed.length > 0 && (
            <button
              className="primary-btn"
              onClick={() => {
                setQueue(missed)
                setMissed([])
                setIndex(0)
              }}
            >
              {STR.fix.redo} ({missed.length})
            </button>
          )}
          <button className={missed.length > 0 ? 'ghost-btn' : 'primary-btn'} onClick={onDone}>
            {STR.fix.backToCopy}
          </button>
        </div>
      </div>
    )
  }

  const q = queue[index]
  const answered = given !== null || feedback !== null
  const select = (c: string) => {
    const ok = c === q.answer
    setGiven(c)
    if (!ok) setMissed((m) => [...m, q])
    if (q.kind === 'civic') answerCivic(q.id, ok)
    else recordReading([{ id: q.id, correct: ok }])
  }
  const next = () => {
    setGiven(null)
    setFeedback(null)
    setHeard(false)
    setIndex((i) => i + 1)
  }

  return (
    <div className="screen civic" ref={top}>
      <div className="lesson-header">
        <span className="phase">
          {STR.fix.mistakes} · {index + 1}/{queue.length}
        </span>
        <button className="quit" onClick={onDone}>
          ✕ {STR.lesson.quit}
        </button>
      </div>
      {q.kind === 'grammar' &&
        (feedback ? (
          <FeedbackCard feedback={feedback} onContinue={next} />
        ) : (
          <QcmExercise
            key={index}
            item={q.item}
            onAnswer={({ correct, given: choice }) => {
              const { grade, sparks } = answerItem(q.id, { correct, elapsedMs: Date.now() - since.current }, 'qcm')
              if (!correct) setMissed((m) => [...m, q])
              setFeedback({ grade, sparks, correct, item: q.item, given: choice })
            }}
          />
        ))}
      {q.kind === 'civic' && (
        <CivicQuestion key={index} ex={q.ex} selected={given} disabled={answered} reveal={answered} onSelect={select} />
      )}
      {(q.kind === 'reading' || q.kind === 'listening') && (
        <>
          {q.kind === 'reading' ? (
            <TextCard text={q.text} highlight={answered ? q.q.evidence : undefined} />
          ) : (
            <PlayButton key={index} doc={q.doc} onPlayed={() => setHeard(true)} />
          )}
          <div className="exercise-question reading-prompt" lang="fr" style={{ marginTop: 14 }}>
            {q.prompt}
          </div>
          <fieldset className="bare" disabled={q.kind === 'listening' && !heard}>
            <Choices key={index} q={q.q} selected={given} reveal={answered} onSelect={select} />
          </fieldset>
        </>
      )}
      {given !== null && (
        <>
          <CorrectionCard id={q.id} given={given} />
          <button className="primary-btn" style={{ marginTop: 12 }} onClick={next}>
            {index + 1 < queue.length ? STR.civic.next : STR.civic.finish}
          </button>
        </>
      )}
    </div>
  )
}
