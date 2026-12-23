import { useEffect, useMemo, useState } from 'react'
import { useGame } from '../../store/gameStore'
import { STR, UI_LANG } from '../../i18n/strings'
import { readingTexts, type ReadingText } from '../../reading'
import { buildReadingTest, READING_FORMATS, scoreReading, type ReadingScore, type TestFormat, type TestItem } from '../../engine/reading'
import { recentIds, useTimedRun } from '../useTimedRun'
import { ResumeCard, RunHeader, RUN_LIMIT_MS, UnansweredPrompt } from '../components/RunControls'
import { Choices } from '../components/Choices'
import { CorrectionCard } from '../components/CorrectionBody'
import { ExamResult, ScoreRows } from '../components/ExamResult'
import { TextCard } from '../components/TextCard'

/** Chaque question avec son texte, pour retrouver une épreuve interrompue. */
const itemById: Record<string, TestItem> = Object.fromEntries(
  readingTexts.flatMap((text) => text.questions.map((question) => [question.id, { text, question }])),
)

type View = { kind: 'home' } | { kind: 'practice'; textId: string } | { kind: 'test'; format: TestFormat; preset?: string[]; launch: number }

/** Compréhension écrite : entraînement texte par texte, ou épreuve chronométrée au format TCF / TEF. */
export function ReadingScreen({ openTest, preset, onClose }: { openTest?: string | null; preset?: string[]; onClose: () => void }) {
  const [view, setView] = useState<View>(() => {
    const format = READING_FORMATS.find((f) => openTest === `reading:${f.id}`)
    return format ? { kind: 'test', format, preset, launch: 0 } : { kind: 'home' }
  })
  const { player } = useGame()
  const results = player.reading?.results ?? {}
  const test = (format: TestFormat, ids?: string[]) => setView((v) => ({ kind: 'test', format, preset: ids, launch: v.kind === 'test' ? v.launch + 1 : 0 }))

  if (view.kind === 'practice') {
    return <Practice text={readingTexts.find((t) => t.id === view.textId)!} onDone={() => setView({ kind: 'home' })} />
  }
  if (view.kind === 'test')
    return (
      <Test
        key={view.launch}
        format={view.format}
        preset={view.preset}
        onDone={() => setView({ kind: 'home' })}
        onAgain={(ids) => test(view.format, ids)}
      />
    )

  const tests = player.reading?.tests ?? []
  return (
    <div className="screen civic">
      <button className="civic-back" onClick={onClose}>
        ← {STR.reading.back}
      </button>
      <h2 className="civic-title">{STR.reading.title}</h2>
      <p className="civic-disclaimer">{STR.reading.disclaimer}</p>
      {READING_FORMATS.map((f) => player.runs?.[`reading:${f.id}`] ? (
        <ResumeCard key={f.id} runKey={`reading:${f.id}`} onResume={() => test(f)} />
      ) : (
        <button
          key={f.id}
          className={f.id === 'tcf' ? 'primary-btn' : 'ghost-btn'}
          style={{ marginBottom: 10 }}
          onClick={() => test(f)}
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

/** Un texte et ses questions, corrigées une à une (entraînement et séance du jour). */
export function ReadingBlock({
  text,
  onFinish,
  finishLabel,
}: {
  text: ReadingText
  onFinish: (correct: number, total: number) => void
  finishLabel: string
}) {
  const { recordReading } = useGame()
  const [index, setIndex] = useState(0)
  const [given, setGiven] = useState<string | null>(null)
  const [correct, setCorrect] = useState(0)
  const q = text.questions[index]
  const last = index === text.questions.length - 1
  return (
    <>
      <TextCard text={text} highlight={given !== null ? q.evidence : undefined} />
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
          const ok = c === q.answer
          if (ok) setCorrect(correct + 1)
          recordReading([{ id: q.id, correct: ok }])
        }}
      />
      {given !== null && (
        <>
          <CorrectionCard id={q.id} given={given} />
          <button
            className="primary-btn"
            style={{ marginTop: 12 }}
            onClick={() => {
              if (last) return onFinish(correct, text.questions.length)
              setGiven(null)
              setIndex(index + 1)
            }}
          >
            {last ? finishLabel : STR.reading.next}
          </button>
        </>
      )}
    </>
  )
}

function Practice({ text, onDone }: { text: ReadingText; onDone: () => void }) {
  const [score, setScore] = useState<{ correct: number; total: number } | null>(null)
  return (
    <div className="screen civic">
      <button className="civic-back" onClick={onDone}>
        ← {STR.reading.back}
      </button>
      {score ? (
        <>
          <TextCard text={text} />
          <p className="civic-score">
            {STR.reading.textDone}{STR.colon}{' '}
            <strong>
              {score.correct}/{score.total}
            </strong>
          </p>
          <button className="primary-btn" onClick={onDone}>
            {STR.reading.back}
          </button>
        </>
      ) : (
        <ReadingBlock text={text} finishLabel={STR.reading.finish} onFinish={(correct, total) => setScore({ correct, total })} />
      )}
    </div>
  )
}

function Test({
  format,
  preset,
  onDone,
  onAgain,
}: {
  format: TestFormat
  preset?: string[]
  onDone: () => void
  onAgain: (preset?: string[]) => void
}) {
  const { recordReading, recordReadingTest } = useGame()
  const runKey = `reading:${format.id}` as const
  const { run, update, left, finish: stop } = useTimedRun(
    runKey,
    RUN_LIMIT_MS[runKey],
    () => buildReadingTest(readingTexts, format.questions, Math.random, recentIds(['tcf', 'tef'])).map((it) => it.question.id),
    (id) => id in itemById,
    preset,
  )
  const items = useMemo(() => run.ids.map((id) => itemById[id]), [run.ids])
  const { answers, index } = run
  const [score, setScore] = useState<ReadingScore | null>(null)
  const [confirming, setConfirming] = useState(false)

  function finish() {
    const durationMs = stop()
    const s = scoreReading(items, answers)
    recordReading(items.map((it, i) => ({ id: it.question.id, correct: answers[i] === it.question.answer })))
    recordReadingTest({
      date: Date.now(),
      format: format.id,
      correct: s.correct,
      total: s.total,
      durationMs,
      byLevel: s.byLevel,
      copy: run.ids.map((id, i) => ({ id, given: answers[i] })),
      ...(run.repeat && { repeat: true }),
    })
    setScore(s)
  }

  useEffect(() => {
    if (left <= 0 && !score) finish()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, score])

  if (score) {
    const rows = (rec: ReadingScore['byLevel'], label: (k: string) => string) =>
      Object.entries(rec).map(([k, r]) => ({ label: label(k), ...r }))
    return (
      <ExamResult
        copy={run.ids.map((id, i) => ({ id, given: answers[i] }))}
        onNew={() => onAgain()}
        onSame={() => onAgain(run.ids)}
        onDone={onDone}
      >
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
        <ScoreRows rows={rows(score.byLevel, (k) => k)} />
        <h3 className="civic-subtitle">{STR.reading.bySkill}</h3>
        <ScoreRows rows={rows(score.bySkill, (k) => STR.reading.skills[k as keyof typeof STR.reading.skills] ?? k)} />
      </ExamResult>
    )
  }

  const it = items[index]
  const last = index === items.length - 1
  const missing = answers.filter((x) => x === null).length
  if (confirming) {
    return (
      <div className="screen civic">
        <RunHeader title={format.id.toUpperCase()} left={left} onPause={onDone} />
        <UnansweredPrompt
          count={missing}
          onBack={() => {
            update({ index: answers.indexOf(null) })
            setConfirming(false)
          }}
          onFinish={finish}
        />
      </div>
    )
  }
  return (
    <div className="screen civic">
      <RunHeader title={`${format.id.toUpperCase()} · ${index + 1}/${items.length}`} left={left} onPause={onDone} />
      <TextCard text={it.text} />
      <div className="exercise-question reading-prompt" lang="fr">
        {it.question.prompt}
      </div>
      <Choices
        key={it.question.id}
        q={it.question}
        seed={run.seed}
        selected={answers[index]}
        reveal={false}
        onSelect={(c) => update({ answers: answers.map((x, i) => (i === index ? c : x)) })}
      />
      <div className="lesson-nav">
        <button className="ghost-btn" disabled={index === 0} onClick={() => update({ index: index - 1 })}>
          ←
        </button>
        <button
          className="primary-btn"
          onClick={() => {
            if (!last) update({ index: index + 1 })
            else if (missing > 0) setConfirming(true)
            else finish()
          }}
        >
          {last ? STR.reading.finish : answers[index] ? STR.reading.next : STR.civic.skip}
        </button>
      </div>
      <p className="muted run-note">{STR.run.pauseHint}</p>
    </div>
  )
}
