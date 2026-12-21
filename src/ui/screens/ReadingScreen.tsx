import { useEffect, useMemo, useRef, useState } from 'react'
import { useGame } from '../../store/gameStore'
import { STR, UI_LANG } from '../../i18n/strings'
import { readingTexts, type ReadingQuestion, type ReadingText } from '../../reading'
import { buildReadingTest, READING_FORMATS, scoreReading, type ReadingScore, type TestFormat } from '../../engine/reading'

type View = { kind: 'home' } | { kind: 'practice'; textId: string } | { kind: 'test'; format: TestFormat }

/** Texte avec le passage justificatif surligné (après correction). */
function TextCard({ text, highlight }: { text: ReadingText; highlight?: string }) {
  const parts = highlight && text.body.includes(highlight) ? text.body.split(highlight) : [text.body]
  return (
    <article className="reading-text" lang="fr">
      <div className="reading-kind">
        {text.kind} · {text.level}
      </div>
      <h3>{text.title}</h3>
      <p>
        {parts.map((p, i) => (
          <span key={i}>
            {p}
            {i < parts.length - 1 && <mark>{highlight}</mark>}
          </span>
        ))}
      </p>
    </article>
  )
}

function Choices({
  q,
  selected,
  reveal,
  onSelect,
}: {
  q: ReadingQuestion
  selected: string | null
  reveal: boolean
  onSelect: (c: string) => void
}) {
  const choices = useMemo(() => [...q.choices].sort(() => Math.random() - 0.5), [q])
  return (
    <div className="choices civic-question" lang="fr">
      {choices.map((c) => (
        <button
          key={c}
          disabled={reveal}
          aria-pressed={selected === c}
          className={[
            selected === c ? 'selected' : '',
            reveal && c === q.answer ? 'is-right' : '',
            reveal && selected === c && c !== q.answer ? 'is-wrong' : '',
          ].join(' ')}
          onClick={() => onSelect(c)}
        >
          {c}
        </button>
      ))}
    </div>
  )
}

function Explanation({ q, given }: { q: ReadingQuestion; given: string | null }) {
  const ok = given === q.answer
  return (
    <div className={`feedback ${ok ? 'ok' : 'ko'} civic-correction`} lang="fr">
      <h3>{ok ? STR.civic.correct : STR.civic.incorrect}</h3>
      {!ok && <div className="correction">{q.answer}</div>}
      <p className="civic-explanation">{q.explanation}</p>
      <p className="muted">
        {STR.reading.evidence} « {q.evidence} »
      </p>
    </div>
  )
}

/** Compréhension écrite : entraînement texte par texte, ou épreuve chronométrée au format TCF / TEF. */
export function ReadingScreen({ onClose }: { onClose: () => void }) {
  const [view, setView] = useState<View>({ kind: 'home' })
  const { player } = useGame()
  const results = player.reading?.results ?? {}

  if (view.kind === 'practice') {
    return <Practice text={readingTexts.find((t) => t.id === view.textId)!} onDone={() => setView({ kind: 'home' })} />
  }
  if (view.kind === 'test') return <Test format={view.format} onDone={() => setView({ kind: 'home' })} />

  const tests = player.reading?.tests ?? []
  return (
    <div className="screen civic">
      <button className="civic-back" onClick={onClose}>
        ← {STR.reading.back}
      </button>
      <h2 className="civic-title">{STR.reading.title}</h2>
      <p className="civic-disclaimer">{STR.reading.disclaimer}</p>
      {READING_FORMATS.map((f) => (
        <button
          key={f.id}
          className={f.id === 'tcf' ? 'primary-btn' : 'ghost-btn'}
          style={{ marginBottom: 10 }}
          onClick={() => setView({ kind: 'test', format: f })}
        >
          {f.id === 'tcf' ? STR.reading.testTcf : STR.reading.testTef}
        </button>
      ))}
      {tests.length > 0 && (
        <p className="civic-last">
          {STR.reading.lastTests} :{' '}
          {tests
            .slice(-3)
            .map((t) => `${t.format.toUpperCase()} ${t.correct}/${t.total} (${new Date(t.date).toLocaleDateString(UI_LANG)})`)
            .join(' · ')}
        </p>
      )}
      <section className="shop-section">
        <h2>{STR.reading.practice}</h2>
        {(['A2', 'B1', 'B2'] as const).map((level) => (
          <div key={level} className="civic-domain">
            <h3>{level}</h3>
            {readingTexts
              .filter((t) => t.level === level)
              .map((t) => {
                const done = t.questions.filter((q) => results[q.id])
                const ok = done.filter((q) => results[q.id].correct).length
                return (
                  <button key={t.id} className="civic-notion" onClick={() => setView({ kind: 'practice', textId: t.id })}>
                    <span className="civic-notion-title" lang="fr">
                      {t.kind} — {t.title}
                    </span>
                    <span className="civic-notion-meta">
                      {done.length > 0 ? `${ok}/${t.questions.length}` : `${t.questions.length} Q`}
                    </span>
                  </button>
                )
              })}
          </div>
        ))}
      </section>
    </div>
  )
}

function Practice({ text, onDone }: { text: ReadingText; onDone: () => void }) {
  const { recordReading } = useGame()
  const [index, setIndex] = useState(0)
  const [given, setGiven] = useState<string | null>(null)
  const [answers, setAnswers] = useState<{ id: string; correct: boolean }[]>([])
  const finished = index >= text.questions.length
  const q = text.questions[Math.min(index, text.questions.length - 1)]

  return (
    <div className="screen civic">
      <button className="civic-back" onClick={onDone}>
        ← {STR.reading.back}
      </button>
      <TextCard text={text} highlight={given !== null && !finished ? q.evidence : undefined} />
      {finished ? (
        <>
          <p className="civic-score">
            {STR.reading.textDone} : <strong>{answers.filter((a) => a.correct).length}/{answers.length}</strong>
          </p>
          <button className="primary-btn" onClick={onDone}>
            {STR.reading.back}
          </button>
        </>
      ) : (
        <>
          <div className="civic-domain-label">
            {STR.reading.question} {index + 1}/{text.questions.length} · {STR.reading.skills[q.skill]}
          </div>
          <div className="exercise-question reading-prompt" lang="fr">
            {q.prompt}
          </div>
          <Choices
            key={q.id}
            q={q}
            selected={given}
            reveal={given !== null}
            onSelect={(c) => {
              setGiven(c)
              const a = { id: q.id, correct: c === q.answer }
              setAnswers((all) => [...all, a])
              recordReading([a])
            }}
          />
          {given !== null && (
            <>
              <Explanation q={q} given={given} />
              <button
                className="primary-btn"
                style={{ marginTop: 12 }}
                onClick={() => {
                  setGiven(null)
                  setIndex(index + 1)
                }}
              >
                {index + 1 < text.questions.length ? STR.reading.next : STR.reading.finish}
              </button>
            </>
          )}
        </>
      )}
    </div>
  )
}

function Test({ format, onDone }: { format: TestFormat; onDone: () => void }) {
  const { recordReading, recordReadingTest } = useGame()
  const [items] = useState(() => buildReadingTest(readingTexts, format.questions))
  const [answers, setAnswers] = useState<(string | null)[]>(() => items.map(() => null))
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState<ReadingScore | null>(null)
  const startedAt = useRef(Date.now())
  const limit = format.minutes * 60_000
  const [left, setLeft] = useState(limit)

  function finish(final: (string | null)[]) {
    const s = scoreReading(items, final)
    recordReading(items.map((it, i) => ({ id: it.question.id, correct: final[i] === it.question.answer })))
    recordReadingTest({
      date: Date.now(),
      format: format.id,
      correct: s.correct,
      total: s.total,
      durationMs: Date.now() - startedAt.current,
      byLevel: s.byLevel,
    })
    setScore(s)
  }

  useEffect(() => {
    if (score) return
    const t = setInterval(() => {
      const l = Math.max(0, limit - (Date.now() - startedAt.current))
      setLeft(l)
      if (l === 0) {
        clearInterval(t)
        finish(answers)
      }
    }, 1000)
    return () => clearInterval(t)
  })

  if (score) {
    const rows = (rec: Record<string, { correct: number; total: number }>, label: (k: string) => string) =>
      Object.entries(rec).map(([k, r]) => (
        <div key={k} className="rule-row">
          <div className="rule-head">
            <span>{label(k)}</span>
            <span>
              {r.correct}/{r.total}
            </span>
          </div>
          <div className="civic-bar" aria-hidden>
            <span style={{ width: `${(100 * r.correct) / r.total}%` }} />
          </div>
        </div>
      ))
    return (
      <div className="screen civic">
        <h2 className="civic-title">
          {STR.reading.result} · {format.id.toUpperCase()}
        </h2>
        <p className="civic-score">
          <strong>
            {score.correct}/{score.total}
          </strong>
        </p>
        <p className="muted">{STR.reading.trainingOnly}</p>
        <h3 className="civic-subtitle">{STR.reading.byLevel}</h3>
        {rows(score.byLevel, (k) => k)}
        <h3 className="civic-subtitle">{STR.reading.bySkill}</h3>
        {rows(score.bySkill, (k) => STR.reading.skills[k as keyof typeof STR.reading.skills] ?? k)}
        <h3 className="civic-subtitle">{STR.reading.corrections}</h3>
        {items.map((it, i) =>
          answers[i] === it.question.answer ? null : (
            <div key={it.question.id} style={{ marginBottom: 12 }}>
              <div className="civic-domain-label" lang="fr">
                {it.text.title} — {it.question.prompt}
              </div>
              <Explanation q={it.question} given={answers[i]} />
            </div>
          ),
        )}
        <button className="primary-btn" style={{ marginTop: 16 }} onClick={onDone}>
          {STR.reading.back}
        </button>
      </div>
    )
  }

  const it = items[index]
  const mm = Math.floor(left / 60_000)
  const ss = String(Math.floor((left % 60_000) / 1000)).padStart(2, '0')
  const last = index === items.length - 1
  return (
    <div className="screen civic">
      <div className="lesson-header">
        <span className="phase">
          {format.id.toUpperCase()} · {index + 1}/{items.length}
        </span>
        <span className="civic-timer">
          {mm}:{ss}
        </span>
      </div>
      <TextCard text={it.text} />
      <div className="exercise-question reading-prompt" lang="fr">
        {it.question.prompt}
      </div>
      <Choices
        key={it.question.id}
        q={it.question}
        selected={answers[index]}
        reveal={false}
        onSelect={(c) => setAnswers((a) => a.map((x, i) => (i === index ? c : x)))}
      />
      <div className="lesson-nav">
        <button className="ghost-btn" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          ←
        </button>
        <button className="primary-btn" onClick={() => (last ? finish(answers) : setIndex(index + 1))}>
          {last ? STR.reading.finish : answers[index] ? STR.reading.next : STR.civic.skip}
        </button>
      </div>
    </div>
  )
}
