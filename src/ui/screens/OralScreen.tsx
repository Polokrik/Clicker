import { useEffect, useMemo, useRef, useState } from 'react'
import { STR } from '../../i18n/strings'
import { useGame } from '../../store/gameStore'
import { buildGroupedTest, scoreReading, type ReadingScore } from '../../engine/reading'
import { listeningDocs, speakingPrompts, type ListeningDoc, type SpeakingPrompt } from '../../oral'

type View = { kind: 'home' } | { kind: 'listen'; id: string } | { kind: 'speak'; id: string } | { kind: 'test' }

/**
 * Lecture d'un document : le MP3 s'il existe, sinon la voix du téléphone, segment par
 * segment, en changeant de voix française quand l'interlocuteur change (si l'appareil en a plusieurs).
 */
function playDoc(doc: ListeningDoc, onEnd: () => void): () => void {
  if (doc.audio) {
    const a = new Audio(`${import.meta.env.BASE_URL}${doc.audio}`)
    a.onended = onEnd
    void a.play()
    return () => a.pause()
  }
  if (typeof speechSynthesis === 'undefined') {
    onEnd()
    return () => undefined
  }
  // Garde-fou : certains appareils ne signalent jamais la fin de la lecture.
  let ended = false
  const finish = () => {
    if (!ended) {
      ended = true
      onEnd()
    }
  }
  const chars = doc.segments.reduce((n, s) => n + s.text.length, 0)
  const guard = setTimeout(finish, (chars / 12) * 1000 + 3000)
  const fr = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('fr'))
  const roles = [...new Set(doc.segments.map((s) => s.voice))]
  speechSynthesis.cancel()
  doc.segments.forEach((s, i) => {
    const u = new SpeechSynthesisUtterance(s.text)
    u.lang = 'fr-FR'
    if (fr.length > 0) u.voice = fr[roles.indexOf(s.voice) % fr.length]
    u.rate = 0.95
    if (i === doc.segments.length - 1) u.onend = finish
    speechSynthesis.speak(u)
  })
  return () => {
    clearTimeout(guard)
    speechSynthesis.cancel()
  }
}

/** Oral : compréhension (écoute + QCM, transcription après coup) et expression (sujet, chrono, enregistrement). */
export function OralScreen({ onClose }: { onClose: () => void }) {
  const [view, setView] = useState<View>({ kind: 'home' })
  const home = () => setView({ kind: 'home' })
  if (view.kind === 'listen') return <Listen doc={listeningDocs.find((d) => d.id === view.id)!} onDone={home} />
  if (view.kind === 'speak') return <Speak p={speakingPrompts.find((p) => p.id === view.id)!} onDone={home} />
  if (view.kind === 'test') return <ListeningTest onDone={home} />

  return (
    <div className="screen civic">
      <button className="civic-back" onClick={onClose}>
        ← {STR.oral.back}
      </button>
      <h2 className="civic-title">{STR.oral.title}</h2>
      <p className="civic-disclaimer">{STR.oral.disclaimer}</p>
      <section className="shop-section">
        <h2>{STR.oral.listening}</h2>
        <button className="primary-btn" style={{ marginBottom: 10 }} onClick={() => setView({ kind: 'test' })}>
          {STR.oral.testTcf}
        </button>
        {[...listeningDocs].sort((a, b) => a.level.localeCompare(b.level)).map((d) => (
          <button key={d.id} className="civic-notion" onClick={() => setView({ kind: 'listen', id: d.id })}>
            <span className="civic-notion-title" lang="fr">
              {d.kind} — {d.title}
            </span>
            <span className="civic-notion-meta">
              {d.level} · {d.questions.length} Q {d.audio ? '' : '· 🔈'}
            </span>
          </button>
        ))}
      </section>
      <section className="shop-section">
        <h2>{STR.oral.speaking}</h2>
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
    </div>
  )
}

function Listen({ doc, onDone }: { doc: ListeningDoc; onDone: () => void }) {
  const [plays, setPlays] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const stop = useRef<() => void>(() => undefined)
  useEffect(() => () => stop.current(), [])
  const done = doc.questions.every((q) => answers[q.id])
  const choices = useMemo(
    () => Object.fromEntries(doc.questions.map((q) => [q.id, [...q.choices].sort(() => Math.random() - 0.5)])),
    [doc],
  )

  return (
    <div className="screen civic">
      <button className="civic-back" onClick={onDone}>
        ← {STR.oral.back}
      </button>
      <div className="reading-kind">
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
              {choices[q.id].map((c) => (
                <button
                  key={c}
                  disabled={!!given || plays === 0}
                  className={[given === c ? 'selected' : '', given && c === q.answer ? 'is-right' : '', given === c && c !== q.answer ? 'is-wrong' : ''].join(' ')}
                  onClick={() => setAnswers((a) => ({ ...a, [q.id]: c }))}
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
        <details className="writing-model" open>
          <summary>{STR.oral.transcript}</summary>
          <div lang="fr">
            {doc.segments.map((s, i) => (
              <p key={i} className="oral-line">
                <strong>{s.voice.startsWith('F') ? '♀' : '♂'}</strong> {s.text}
              </p>
            ))}
          </div>
        </details>
      )}
      {done && (
        <p className="civic-score">
          {doc.questions.filter((q) => answers[q.id] === q.answer).length}/{doc.questions.length} · {plays}{' '}
          {STR.oral.plays}
        </p>
      )}
    </div>
  )
}

function Speak({ p, onDone }: { p: SpeakingPrompt; onDone: () => void }) {
  const [phase, setPhase] = useState<'prep' | 'speak' | 'review'>(p.prep_minutes > 0 ? 'prep' : 'speak')
  const [startedAt, setStartedAt] = useState(Date.now())
  const [now, setNow] = useState(Date.now())
  const [recording, setRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [micError, setMicError] = useState(false)
  const [checked, setChecked] = useState<Record<number, boolean>>({})
  const recorder = useRef<MediaRecorder | null>(null)

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [])
  useEffect(() => () => recorder.current?.stream.getTracks().forEach((t) => t.stop()), [])

  const limit = (phase === 'prep' ? p.prep_minutes : p.minutes) * 60_000
  const left = Math.max(0, limit - (now - startedAt))
  const clock = `${Math.floor(left / 60_000)}:${String(Math.floor((left % 60_000) / 1000)).padStart(2, '0')}`

  async function start() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const r = new MediaRecorder(stream)
      const chunks: Blob[] = []
      r.ondataavailable = (e) => chunks.push(e.data)
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        setAudioUrl(URL.createObjectURL(new Blob(chunks, { type: r.mimeType })))
        setPhase('review')
      }
      r.start()
      recorder.current = r
      setRecording(true)
      setStartedAt(Date.now())
    } catch {
      setMicError(true)
    }
  }

  function stop() {
    recorder.current?.stop()
    setRecording(false)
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
          <button className="primary-btn" onClick={recording ? stop : () => void start()}>
            {recording ? `■ ${STR.oral.stop}` : `● ${STR.oral.record}`}
          </button>
          {micError && (
            <button className="ghost-btn" style={{ marginTop: 10 }} onClick={() => setPhase('review')}>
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
                setAudioUrl(null)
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

const CO_TEST = { questions: 25, minutes: 20 }

/**
 * Épreuve au format TCF : 25 questions en 20 min, documents de difficulté croissante,
 * chacun entendu UNE seule fois, aucune correction ni transcription avant la fin.
 */
function ListeningTest({ onDone }: { onDone: () => void }) {
  const { recordReadingTest } = useGame()
  const [items] = useState(() =>
    buildGroupedTest<ListeningDoc, ListeningDoc['questions'][number]>(listeningDocs, CO_TEST.questions),
  )
  const docs = useMemo(() => items.map((i) => i.text).filter((d, i, all) => all.indexOf(d) === i), [items])
  // Ordre des propositions mélangé une fois (la bonne réponse est la 1re dans les données).
  const [order] = useState(() =>
    Object.fromEntries(items.map((i) => [i.question.id, [...i.question.choices].sort(() => Math.random() - 0.5)])),
  )
  const [docIndex, setDocIndex] = useState(0)
  const [heard, setHeard] = useState<Record<string, 'playing' | 'done'>>({})
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [score, setScore] = useState<ReadingScore | null>(null)
  const startedAt = useRef(Date.now())
  const [now, setNow] = useState(Date.now())
  const stop = useRef<() => void>(() => undefined)
  const limit = CO_TEST.minutes * 60_000
  const left = Math.max(0, limit - (now - startedAt.current))

  function finish() {
    stop.current()
    const s = scoreReading(items, items.map((i) => answers[i.question.id] ?? null))
    recordReadingTest({ date: Date.now(), format: 'tcf-co', correct: s.correct, total: s.total, durationMs: Date.now() - startedAt.current, byLevel: s.byLevel })
    setScore(s)
  }

  useEffect(() => {
    if (score) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [score])
  useEffect(() => {
    if (!score && left === 0) finish()
  })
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
  const state = heard[doc.id]
  const last = docIndex === docs.length - 1
  const clock = `${Math.floor(left / 60_000)}:${String(Math.floor((left % 60_000) / 1000)).padStart(2, '0')}`
  const before = items.findIndex((i) => i.text.id === doc.id)
  return (
    <div className="screen civic">
      <div className="lesson-header">
        <span className="phase">
          {STR.oral.testTitle} · {docIndex + 1}/{docs.length}
        </span>
        <span className="civic-timer">{clock}</span>
      </div>
      <div className="reading-kind">
        {doc.kind} · {doc.level}
      </div>
      <button
        className="primary-btn"
        disabled={!!state}
        onClick={() => {
          setHeard((h) => ({ ...h, [doc.id]: 'playing' }))
          stop.current = playDoc(doc, () => setHeard((h) => ({ ...h, [doc.id]: 'done' })))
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
            {order[q.id].map((c) => (
              <button
                key={c}
                disabled={!state}
                className={answers[q.id] === c ? 'selected' : ''}
                aria-pressed={answers[q.id] === c}
                onClick={() => setAnswers((a) => ({ ...a, [q.id]: c }))}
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
          if (last) finish()
          else setDocIndex(docIndex + 1)
        }}
      >
        {last ? STR.reading.finish : STR.oral.nextDoc}
      </button>
    </div>
  )
}
