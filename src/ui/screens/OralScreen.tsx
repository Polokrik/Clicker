import { useEffect, useMemo, useRef, useState } from 'react'
import { STR } from '../../i18n/strings'
import { useGame } from '../../store/gameStore'
import { buildGroupedTest, LISTENING_TEST, scoreReading, type ReadingScore } from '../../engine/reading'
import { seededOrder } from '../../engine/shuffle'
import { playDoc } from '../../audio/playDoc'
import { useRecorder } from '../../audio/useRecorder'
import { useTimedRun } from '../useTimedRun'
import { ResumeCard, RunHeader, RUN_LIMIT_MS } from '../components/RunControls'
import { listeningDocs, speakingPrompts, type ListeningDoc, type SpeakingPrompt } from '../../oral'

type View = { kind: 'home' } | { kind: 'listen'; id: string } | { kind: 'speak'; id: string } | { kind: 'test' }

/** Oral : compréhension (écoute + QCM, transcription après coup) et expression (sujet, chrono, enregistrement). */
export function OralScreen({ part, openTest = false, onClose }: { part: 'listening' | 'speaking'; openTest?: boolean; onClose: () => void }) {
  const { player } = useGame()
  const [view, setView] = useState<View>({ kind: openTest ? 'test' : 'home' } as View)
  const home = () => setView({ kind: 'home' })
  const results = player.reading?.results ?? {}
  if (view.kind === 'listen') return <Listen doc={listeningDocs.find((d) => d.id === view.id)!} onDone={home} />
  if (view.kind === 'speak') return <Speak p={speakingPrompts.find((p) => p.id === view.id)!} onDone={home} />
  if (view.kind === 'test') return <ListeningTest onDone={home} />

  return (
    <div className="screen civic">
      <button className="civic-back" onClick={onClose}>
        ← {STR.oral.back}
      </button>
      <h2 className="civic-title">{STR.oral[part]}</h2>
      <p className="civic-disclaimer">{STR.oral.disclaimer}</p>
      {part === 'listening' && (
      <section className="shop-section">
        {player.runs?.listening ? (
          <ResumeCard runKey="listening" onResume={() => setView({ kind: 'test' })} />
        ) : (
          <button className="primary-btn" style={{ marginBottom: 10 }} onClick={() => setView({ kind: 'test' })}>
            {STR.oral.testTcf}
          </button>
        )}
        {[...listeningDocs].sort((a, b) => a.level.localeCompare(b.level)).map((d) => (
          <button key={d.id} className="civic-notion" onClick={() => setView({ kind: 'listen', id: d.id })}>
            <span className="civic-notion-title" lang="fr">
              {d.kind} — {d.title}
            </span>
            <span className="civic-notion-meta">
              {d.level} ·{' '}
              {d.questions.some((q) => results[q.id])
                ? `${d.questions.filter((q) => results[q.id]?.correct).length}/${d.questions.length}`
                : `${d.questions.length} Q`}{' '}
              {d.audio ? '' : '· 🔈'}
            </span>
          </button>
        ))}
      </section>
      )}
      {part === 'speaking' && (
      <section className="shop-section">
        {speakingPrompts.map((p) => (
          <button key={p.id} className="civic-notion" onClick={() => setView({ kind: 'speak', id: p.id })}>
            <span className="civic-notion-title" lang="fr">
              {p.format.toUpperCase()} · {p.label}
            </span>
            <span className="civic-notion-meta">
              {p.minutes} {STR.writing.min}
              {p.prep_minutes > 0 && ` + ${p.prep_minutes}`}
            </span>
          </button>
        ))}
      </section>
      )}
    </div>
  )
}

/** Un document sonore et ses questions, transcription après coup (entraînement et séance du jour). */
export function ListenBlock({
  doc,
  onFinish,
  finishLabel,
}: {
  doc: ListeningDoc
  onFinish: (correct: number, total: number) => void
  finishLabel: string
}) {
  const { recordReading } = useGame()
  const [plays, setPlays] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [seed] = useState(() => Math.random())
  const stop = useRef<() => void>(() => undefined)
  useEffect(() => () => stop.current(), [])
  const done = doc.questions.every((q) => answers[q.id])
  const correct = doc.questions.filter((q) => answers[q.id] === q.answer).length

  return (
    <>
      <div className="reading-kind" lang="fr">
        {doc.kind} · {doc.level}
      </div>
      <h2 className="civic-title" lang="fr">
        {doc.title}
      </h2>
      <button
        className="primary-btn"
        disabled={playing}
        onClick={() => {
          setPlaying(true)
          setPlays((n) => n + 1)
          stop.current = playDoc(doc, () => setPlaying(false))
        }}
      >
        {playing ? STR.oral.playing : plays === 0 ? `▶ ${STR.oral.play}` : `↻ ${STR.oral.replay}`}
      </button>
      <p className="muted">{doc.audio ? STR.oral.examTip : STR.oral.deviceVoice}</p>
      {doc.questions.map((q, i) => {
        const given = answers[q.id]
        return (
          <div key={q.id} style={{ marginTop: 14 }}>
            <div className="exercise-question reading-prompt" lang="fr">
              {i + 1}. {q.prompt}
            </div>
            <div className="choices civic-question" lang="fr">
              {seededOrder(q.choices, seed).map((c) => (
                <button
                  key={c}
                  disabled={!!given || plays === 0}
                  className={[given === c ? 'selected' : '', given && c === q.answer ? 'is-right' : '', given === c && c !== q.answer ? 'is-wrong' : ''].join(' ')}
                  onClick={() => {
                    setAnswers((a) => ({ ...a, [q.id]: c }))
                    recordReading([{ id: q.id, correct: c === q.answer }])
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
            {given && <p className="civic-explanation" lang="fr">{q.explanation}</p>}
          </div>
        )
      })}
      {done && (
        <>
          <p className="civic-score">
            {correct}/{doc.questions.length} · {plays} {STR.oral.plays}
          </p>
          <details className="writing-model">
            <summary>{STR.oral.transcript}</summary>
            <div lang="fr">
              {doc.segments.map((s, i) => (
                <p key={i} className="oral-line">
                  <strong>{s.voice.startsWith('F') ? '♀' : '♂'}</strong> {s.text}
                </p>
              ))}
            </div>
          </details>
          <button className="primary-btn" onClick={() => onFinish(correct, doc.questions.length)}>
            {finishLabel}
          </button>
        </>
      )}
    </>
  )
}

function Listen({ doc, onDone }: { doc: ListeningDoc; onDone: () => void }) {
  return (
    <div className="screen civic">
      <button className="civic-back" onClick={onDone}>
        ← {STR.oral.back}
      </button>
      <ListenBlock doc={doc} finishLabel={STR.oral.back} onFinish={onDone} />
    </div>
  )
}

function Speak({ p, onDone }: { p: SpeakingPrompt; onDone: () => void }) {
  const [phase, setPhase] = useState<'prep' | 'speak' | 'review'>(p.prep_minutes > 0 ? 'prep' : 'speak')
  const [startedAt, setStartedAt] = useState(Date.now())
  const [now, setNow] = useState(Date.now())
  const [checked, setChecked] = useState<Record<number, boolean>>({})
  const { recordSpeaking } = useGame()
  const { recording, audioUrl, micError, start, stop, clear } = useRecorder(() => finish())

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [])

  const limit = (phase === 'prep' ? p.prep_minutes : p.minutes) * 60_000
  const left = Math.max(0, limit - (now - startedAt))
  const clock = `${Math.floor(left / 60_000)}:${String(Math.floor((left % 60_000) / 1000)).padStart(2, '0')}`

  function finish() {
    recordSpeaking(p.id)
    setPhase('review')
  }

  useEffect(() => {
    if (recording && left === 0) stop()
  })

  return (
    <div className="screen civic">
      <button className="civic-back" onClick={onDone}>
        ← {STR.oral.back}
      </button>
      <div className="lesson-header">
        <span className="phase">
          {p.format.toUpperCase()} · <span lang="fr">{p.label}</span>
        </span>
        {phase !== 'review' && <span className="civic-timer">{clock}</span>}
      </div>
      <p className="writing-prompt" lang="fr">
        {p.prompt}
      </p>
      {phase === 'prep' && (
        <>
          <p className="muted">
            {STR.oral.prep} ({p.prep_minutes} {STR.writing.min})
          </p>
          <ul className="oral-points" lang="fr">
            {p.points.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
          <button
            className="primary-btn"
            onClick={() => {
              setPhase('speak')
              setStartedAt(Date.now())
            }}
          >
            {STR.oral.prepDone}
          </button>
        </>
      )}
      {phase === 'speak' && (
        <>
          <p className="muted">
            {STR.oral.speakHint} ({p.minutes} {STR.writing.min})
          </p>
          {micError && <p className="civic-disclaimer">{STR.oral.micError}</p>}
          <button className="primary-btn" onClick={recording ? stop : () => void start().then((ok) => ok && setStartedAt(Date.now()))}>
            {recording ? `■ ${STR.oral.stop}` : `● ${STR.oral.record}`}
          </button>
          {micError && (
            <button className="ghost-btn" style={{ marginTop: 10 }} onClick={finish}>
              {STR.oral.withoutRecording}
            </button>
          )}
        </>
      )}
      {phase === 'review' && (
        <>
          {audioUrl && <audio controls src={audioUrl} className="oral-audio" />}
          <p className="muted">{STR.oral.privacy}</p>
          <h3 className="civic-subtitle">{STR.oral.checklist}</h3>
          <ul className="oral-check" lang="fr">
            {p.points.map((pt, i) => (
              <li key={pt}>
                <label>
                  <input type="checkbox" checked={!!checked[i]} onChange={(e) => setChecked((c) => ({ ...c, [i]: e.target.checked }))} /> {pt}
                </label>
              </li>
            ))}
          </ul>
          <h3 className="civic-subtitle">{STR.writing.expressions}</h3>
          <ul className="oral-points" lang="fr">
            {p.expressions.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
          <div className="lesson-nav">
            <button
              className="ghost-btn"
              onClick={() => {
                clear()
                setPhase('speak')
              }}
            >
              {STR.oral.again}
            </button>
            <button className="primary-btn" onClick={onDone}>
              {STR.writing.done}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

type ListeningItem = { text: ListeningDoc; question: ListeningDoc['questions'][number] }
const itemById: Record<string, ListeningItem> = Object.fromEntries(
  listeningDocs.flatMap((text) => text.questions.map((question) => [question.id, { text, question }])),
)

/**
 * Épreuve au format TCF : 25 questions en 20 min, documents de difficulté croissante,
 * chacun entendu UNE seule fois, aucune correction ni transcription avant la fin.
 * Une écoute interrompue par une pause repart du début : elle n'avait pas été entendue en entier.
 */
function ListeningTest({ onDone }: { onDone: () => void }) {
  const { recordReadingTest } = useGame()
  const { run, update, left, finish: end } = useTimedRun(
    'listening',
    RUN_LIMIT_MS.listening,
    () =>
      buildGroupedTest<ListeningDoc, ListeningDoc['questions'][number]>(listeningDocs, LISTENING_TEST.questions).map(
        (i) => i.question.id,
      ),
    (id) => id in itemById,
  )
  const items = useMemo(() => run.ids.map((id) => itemById[id]), [run.ids])
  const docs = useMemo(() => items.map((i) => i.text).filter((d, i, all) => all.indexOf(d) === i), [items])
  const docIndex = Math.min(run.index, docs.length - 1)
  const answers: Record<string, string | null> = Object.fromEntries(run.ids.map((id, i) => [id, run.answers[i]]))
  const [playing, setPlaying] = useState<string | null>(null)
  const [score, setScore] = useState<ReadingScore | null>(null)
  const stop = useRef<() => void>(() => undefined)

  function finish() {
    stop.current()
    const durationMs = end()
    const s = scoreReading(items, run.answers)
    recordReadingTest({ date: Date.now(), format: 'tcf-co', correct: s.correct, total: s.total, durationMs, byLevel: s.byLevel })
    setScore(s)
  }

  useEffect(() => {
    if (left <= 0 && !score) finish()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, score])
  useEffect(() => () => stop.current(), [])

  if (score) {
    return (
      <div className="screen civic">
        <h2 className="civic-title">{STR.oral.testTitle}</h2>
        <p className="civic-score">
          <strong>
            {score.correct}/{score.total}
          </strong>
        </p>
        <p className="muted">{STR.reading.trainingOnly}</p>
        <h3 className="civic-subtitle">{STR.reading.byLevel}</h3>
        {Object.entries(score.byLevel).map(([k, r]) => (
          <div key={k} className="rule-row">
            <div className="rule-head">
              <span>{k}</span>
              <span>
                {r.correct}/{r.total}
              </span>
            </div>
            <div className="civic-bar" aria-hidden>
              <span style={{ width: `${(100 * r.correct) / r.total}%` }} />
            </div>
          </div>
        ))}
        <h3 className="civic-subtitle">{STR.reading.corrections}</h3>
        {items.map(({ text: d, question: q }) =>
          answers[q.id] === q.answer ? null : (
            <div key={q.id} className={`feedback ko civic-correction`} lang="fr" style={{ marginBottom: 12 }}>
              <div className="civic-domain-label">{d.title}</div>
              <h3>{q.prompt}</h3>
              <div className="correction">{q.answer}</div>
              <p className="civic-explanation">{q.explanation}</p>
              <p className="muted">
                {STR.reading.evidence} « {q.evidence} »
              </p>
            </div>
          ),
        )}
        <button className="primary-btn" style={{ marginTop: 16 }} onClick={onDone}>
          {STR.oral.back}
        </button>
      </div>
    )
  }

  const doc = docs[docIndex]
  const qs = items.filter((i) => i.text.id === doc.id).map((i) => i.question)
  const state = playing === doc.id ? 'playing' : run.heard?.includes(doc.id) ? 'done' : null
  const last = docIndex === docs.length - 1
  const before = items.findIndex((i) => i.text.id === doc.id)
  return (
    <div className="screen civic">
      <RunHeader title={`${STR.oral.testTitle} · ${docIndex + 1}/${docs.length}`} left={left} onPause={onDone} />
      <div className="reading-kind">
        {doc.kind} · {doc.level}
      </div>
      <button
        className="primary-btn"
        disabled={!!state}
        onClick={() => {
          setPlaying(doc.id)
          stop.current = playDoc(doc, () => {
            setPlaying(null)
            update({ heard: [...(run.heard ?? []), doc.id] })
          })
        }}
      >
        {state === 'playing' ? STR.oral.playing : state === 'done' ? STR.oral.heardOnce : `▶ ${STR.oral.playOnce}`}
      </button>
      {qs.map((q, i) => (
        <div key={q.id} style={{ marginTop: 14 }}>
          <div className="exercise-question reading-prompt" lang="fr">
            {before + i + 1}. {q.prompt}
          </div>
          <div className="choices" lang="fr">
            {seededOrder(q.choices, run.seed).map((c) => (
              <button
                key={c}
                disabled={!state}
                className={answers[q.id] === c ? 'selected' : ''}
                aria-pressed={answers[q.id] === c}
                onClick={() => update({ answers: run.answers.map((x, k) => (run.ids[k] === q.id ? c : x)) })}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      ))}
      <button
        className="primary-btn"
        style={{ marginTop: 16 }}
        disabled={!state}
        onClick={() => {
          stop.current()
          setPlaying(null)
          if (last) finish()
          else update({ index: docIndex + 1, heard: [...new Set([...(run.heard ?? []), doc.id])] })
        }}
      >
        {last ? STR.reading.finish : STR.oral.nextDoc}
      </button>
    </div>
  )
}
