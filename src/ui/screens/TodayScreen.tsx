import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useGame } from '../../store/gameStore'
import { activePack } from '../../content'
import { appGoal } from '../../mode'
import { STR, UI_LANG } from '../../i18n/strings'
import { exerciseById, exercises } from '../../civic'
import { readingTexts } from '../../reading'
import { listeningDocs } from '../../oral'
import type { ExerciseType, TodayRun, TodayStep } from '../../engine/types'
import { buildToday, countSteps, isResumable, TODAY_MINUTES } from '../../engine/today'
import { dayKey, daysUntil, lastWeek, planStage } from '../../engine/activity'
import { ExerciseView } from '../exercises/ExerciseView'
import { FeedbackCard, type Feedback } from '../components/FeedbackCard'
import { Phonetic } from '../components/Phonetic'
import { ResumeCard, type RunKey } from '../components/RunControls'
import { CivicQuestion } from '../components/CivicQuestion'
import { CorrectionCard } from '../components/CorrectionBody'
import { RuleSheet, Why } from '../components/Why'
import { questionById } from '../questions'
import { ReadingBlock } from './ReadingScreen'
import { ListenBlock } from './OralScreen'

const LENGTH_KEY = 'forge-today-minutes'
/** Le civique, les textes et les documents sonores n'ont de sens que pour qui apprend le français. */
const withExam = activePack.targetLang === 'fr'

function storedLength(): number {
  try {
    return Number(localStorage.getItem(LENGTH_KEY)) === 3 ? 3 : 12
  } catch {
    return 12
  }
}

function stepExists(s: TodayStep): boolean {
  if (s.kind === 'civic') return s.id in exerciseById
  if (s.kind === 'read') return readingTexts.some((t) => t.id === s.id)
  if (s.kind === 'listen') return listeningDocs.some((d) => d.id === s.id)
  return s.id in activePack.items
}

function newRun(minutes: number): TodayRun {
  return buildToday({
    pack: activePack,
    player: useGame.getState().player,
    civic: withExam ? exercises : [],
    texts: withExam ? readingTexts : [],
    docs: withExam ? listeningDocs : [],
    goal: appGoal,
    minutes,
  })
}

/** Accueil : une seule action par jour, prête à lancer. */
export function TodayScreen({
  onFocus,
  onOpenPlacement,
  onOpenPlan,
  onOpenRun,
  onClose,
}: {
  onFocus: (focused: boolean) => void
  onOpenPlacement: () => void
  onOpenPlan: () => void
  onOpenRun: (key: RunKey) => void
  onClose?: () => void
}) {
  const { player, saveToday } = useGame()
  const [run, setRun] = useState<TodayRun | null>(null)
  /** Numéro de séance : « encore 3 minutes » repart d'un écran neuf. */
  const [launch, setLaunch] = useState(0)
  const [length, setLength] = useState(storedLength)
  // La séance annoncée est exactement celle qui sera lancée.
  const preview = useMemo(
    () => newRun(length),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [length, player.sessions?.length, player.placement?.date],
  )
  const open = useCallback(
    (next: TodayRun | null) => {
      setRun(next)
      setLaunch((n) => n + 1)
      onFocus(!!next)
      if (next) saveToday(next)
    },
    [onFocus, saveToday],
  )
  useEffect(() => () => onFocus(false), [onFocus])

  if (run) return <TodaySession key={launch} start={run} onDone={() => open(null)} onMore={() => open(newRun(3))} />

  const current = isResumable(player.today, stepExists) ? player.today : null
  const today = dayKey()
  const done = (player.sessions ?? []).filter((s) => s.date === today)
  const firstTime = appGoal === 'french' && !player.placement && !player.sessions?.length && Object.keys(player.items).length === 0
  const paused = Object.keys(player.runs ?? {}).filter((k) => k !== 'placement') as RunKey[]
  const week = lastWeek(player.activity)
  const contents = countSteps(preview.steps)

  return (
    <div className="screen today">
      {onClose && (
        <button className="civic-back" onClick={onClose}>
          ← {STR.civic.back}
        </button>
      )}
      <h1 className="today-title">{STR.today.title}</h1>

      {current ? (
        <section className="today-card">
          <p>
            {STR.today.resumeHint} <strong>{current.index + 1}</strong> / {current.steps.length}
          </p>
          <button className="primary-btn big" onClick={() => open(current)}>
            {STR.today.resume}
          </button>
          <button className="text-btn" onClick={() => saveToday(null)}>
            {STR.today.drop}
          </button>
        </section>
      ) : done.length > 0 || preview.steps.length === 0 ? (
        <section className="today-card done">
          <strong className="today-done">✓ {STR.today.doneToday}</strong>
          <p>{STR.today.doneHint}</p>
          <button className="ghost-btn" onClick={() => open(newRun(3))}>
            {STR.today.more}
          </button>
        </section>
      ) : firstTime ? (
        <section className="today-card">
          <p>{STR.today.testFirstHint}</p>
          <button className="primary-btn big" onClick={onOpenPlacement}>
            {player.runs?.placement ? STR.run.resume : STR.today.testFirst}
          </button>
          <button className="text-btn" onClick={() => open(newRun(3))}>
            {STR.today.without}
          </button>
        </section>
      ) : (
        <section className="today-card">
          <div className="segmented">
            {TODAY_MINUTES.map((m) => (
              <button
                key={m}
                aria-pressed={length === m}
                className={length === m ? 'active' : ''}
                onClick={() => {
                  setLength(m)
                  try {
                    localStorage.setItem(LENGTH_KEY, String(m))
                  } catch {
                    // sans stockage, le choix vaut pour cette fois
                  }
                }}
              >
                <strong>{m === 3 ? STR.today.short : STR.today.long}</strong>
                <span>{m === 3 ? STR.today.shortHint : STR.today.longHint}</span>
              </button>
            ))}
          </div>
          <button className="primary-btn big" onClick={() => open(preview)}>
            {STR.today.start}
          </button>
          <p className="muted">
            {STR.today.contains}
            {STR.colon}{' '}
            {(Object.keys(contents) as (keyof typeof contents)[])
              .filter((k) => contents[k] > 0)
              .map((k) => `${contents[k]} ${STR.today.parts[k]}`)
              .join(', ')}
            .
          </p>
        </section>
      )}

      {withExam && paused.map((k) => <ResumeCard key={k} runKey={k} onResume={() => onOpenRun(k)} />)}

      {withExam && <ExamLine onOpen={onOpenPlan} />}

      <div className="week" role="img" aria-label={`${STR.today.week} ${week.filter((d) => d.worked).length}`}>
        <span className="muted">
          {STR.today.week} <strong>{week.filter((d) => d.worked).length}</strong>
        </span>
        <div className="week-days">
          {week.map((d) => (
            <span key={d.key} className={d.worked ? 'on' : ''}>
              {d.date.toLocaleDateString(UI_LANG, { weekday: 'narrow' })}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Échéance et conseil du moment, ou invitation à la renseigner. */
function ExamLine({ onOpen }: { onOpen: () => void }) {
  const { player } = useGame()
  const exam = player.exam
  if (!exam) {
    return (
      <button className="exam-line" onClick={onOpen}>
        <span>{STR.plan.add}</span>
        <span aria-hidden>›</span>
      </button>
    )
  }
  const days = daysUntil(exam.date)
  const stage = planStage(days)
  const when =
    stage === 'past' ? STR.plan.passed : days === 0 ? STR.plan.todayLabel : days === 1 ? STR.plan.tomorrow : STR.plan.inDays.replace('{n}', String(days))
  return (
    <button className="exam-line" onClick={onOpen}>
      <span>
        <strong>
          {STR.plan.kinds[exam.kind]} {when}
        </strong>
        <br />
        {STR.plan.advice[stage].replace('{test}', STR.plan.tests[exam.kind])}
      </span>
      <span aria-hidden>›</span>
    </button>
  )
}

/** Au-delà, l'app est restée ouverte sans être utilisée : ce temps ne compte pas. */
const IDLE_MS: Record<TodayStep['kind'], number> = { card: 90_000, fr: 90_000, civic: 120_000, read: 600_000, listen: 480_000 }

function TodaySession({ start, onDone, onMore }: { start: TodayRun; onDone: () => void; onMore: () => void }) {
  const { introduceItems, answerItem, answerCivic, saveToday, finishToday } = useGame()
  const [run, setRun] = useState(start)
  /** Étape affichée : reste sur la question pendant qu'on lit sa correction, déjà enregistrée. */
  const [at, setAt] = useState(start.index)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [given, setGiven] = useState<string | null>(null)
  const since = useRef(Date.now())
  const top = useRef<HTMLDivElement>(null)

  useEffect(() => {
    top.current?.scrollTo(0, 0)
  }, [at])
  useEffect(() => {
    const back = () => {
      if (document.visibilityState === 'visible') since.current = Date.now()
    }
    document.addEventListener('visibilitychange', back)
    return () => document.removeEventListener('visibilitychange', back)
  }, [])

  const step = run.steps[at]
  const over = at >= run.steps.length

  /** Enregistre l'étape tout de suite : quitter pendant la correction ne la fait pas refaire. */
  function record(result: { correct: number; total: number } | null) {
    const now = Date.now()
    const next: TodayRun = {
      ...run,
      index: at + 1,
      elapsedMs: run.elapsedMs + Math.min(IDLE_MS[step.kind], now - since.current),
      results: result ? [...run.results, { kind: step.kind, id: step.id, ...result }] : run.results,
    }
    since.current = now
    setRun(next)
    if (next.index < next.steps.length) return saveToday(next)
    finishToday({
      date: next.date,
      planned: next.planned,
      minutes: Math.round(next.elapsedMs / 6_000) / 10,
      correct: next.results.reduce((s, r) => s + r.correct, 0),
      total: next.results.reduce((s, r) => s + r.total, 0),
    })
  }
  function advance() {
    // Le temps passé à lire la correction compte dans la durée de l'étape suivante.
    setFeedback(null)
    setGiven(null)
    setAt(at + 1)
  }
  const continueFr = useCallback(() => {
    setFeedback(null)
    setAt((n) => n + 1)
  }, [])

  if (over) return <Summary run={run} onDone={onDone} onMore={onMore} />

  return (
    <div className="screen civic" ref={top}>
      <div className="lesson-header">
        <span className="phase">
          {STR.today.kinds[step.kind]} · {at + 1}/{run.steps.length}
        </span>
        <button className="quit" onClick={onDone}>
          ❚❚ {STR.today.pause}
        </button>
      </div>
      <div className="today-progress" role="progressbar" aria-valuemin={0} aria-valuemax={run.steps.length} aria-valuenow={at}>
        <span style={{ width: `${(100 * at) / run.steps.length}%` }} />
      </div>

      {step.kind === 'card' && (
        <NewItem
          id={step.id}
          onReady={() => {
            introduceItems([step.id])
            record(null)
            advance()
          }}
        />
      )}

      {step.kind === 'fr' &&
        (feedback ? (
          <FeedbackCard feedback={feedback} onContinue={continueFr} />
        ) : (
          <ExerciseView
            key={at}
            exercise={step.exercise as ExerciseType}
            item={activePack.items[step.id]}
            onAnswer={(result) => {
              const { grade, sparks } = answerItem(step.id, { ...result, elapsedMs: Date.now() - since.current }, step.exercise)
              setFeedback({ grade, sparks, correct: result.correct, item: activePack.items[step.id], given: result.given })
              record({ correct: result.correct ? 1 : 0, total: 1 })
            }}
          />
        ))}

      {step.kind === 'civic' && (
        <>
          <CivicQuestion
            key={at}
            ex={exerciseById[step.id]}
            selected={given}
            disabled={given !== null}
            reveal={given !== null}
            onSelect={(c) => {
              const ok = c === exerciseById[step.id].answer
              setGiven(c)
              answerCivic(step.id, ok)
              record({ correct: ok ? 1 : 0, total: 1 })
            }}
          />
          {given !== null && (
            <>
              <CorrectionCard id={step.id} given={given} />
              <button className="primary-btn" style={{ marginTop: 12 }} onClick={advance}>
                {STR.today.next}
              </button>
            </>
          )}
        </>
      )}

      {step.kind === 'read' && (
        <ReadingBlock
          text={readingTexts.find((t) => t.id === step.id)!}
          finishLabel={STR.today.next}
          onFinish={(correct, total) => {
            record({ correct, total })
            advance()
          }}
        />
      )}
      {step.kind === 'listen' && (
        <ListenBlock
          doc={listeningDocs.find((d) => d.id === step.id)!}
          finishLabel={STR.today.next}
          onFinish={(correct, total) => {
            record({ correct, total })
            advance()
          }}
        />
      )}
    </div>
  )
}

/** Présentation d'un élément nouveau : la règle, puis l'exemple. */
function NewItem({ id, onReady }: { id: string; onReady: () => void }) {
  const item = activePack.items[id]
  const vein = activePack.veins[item.vein]
  return (
    <>
      <div className="pattern-banner">
        <div className="p-title">
          {vein.name} · {vein.cefr}
        </div>
        <div className="p-pattern">{vein.pattern}</div>
        <div className="p-note">{vein.pattern_note}</div>
        <RuleSheet veinId={vein.id} />
      </div>
      <div className="prospect-card">
        <div className="chunk">{item.chunk}</div>
        <Phonetic ipa={item.phonetic} />
        <div className="translation">{item.translation}</div>
        <div className="example">{item.example}</div>
        <div className="example-fr">{item.example_translation}</div>
        <Why text={questionById(id)?.explanation ?? {}} />
      </div>
      <button className="primary-btn" onClick={onReady}>
        {STR.today.ready}
      </button>
    </>
  )
}

function Summary({ run, onDone, onMore }: { run: TodayRun; onDone: () => void; onMore: () => void }) {
  const correct = run.results.reduce((s, r) => s + r.correct, 0)
  const total = run.results.reduce((s, r) => s + r.total, 0)
  const missed = [...new Map(run.results.filter((r) => r.correct < r.total).map((r) => [r.id, r])).values()].slice(0, 5)
  return (
    <div className="screen today">
      <h1 className="today-title">{STR.today.done}</h1>
      <p>{STR.today.doneHint}</p>
      <p className="today-score">
        <strong>
          {correct}/{total}
        </strong>{' '}
        {STR.today.rightAnswers} · {STR.today.realTime} {Math.max(1, Math.round(run.elapsedMs / 60_000))} min
      </p>
      <button className="primary-btn big" onClick={onDone}>
        {STR.today.close}
      </button>
      <button className="text-btn" onClick={onMore}>
        {STR.today.more}
      </button>
      {missed.length === 0 ? (
        <p className="muted">{STR.today.allGood}</p>
      ) : (
        <>
          <h3 className="civic-subtitle">{STR.today.toReview}</h3>
          <ul className="missed-list">
            {missed.map((r) => {
              if (r.kind === 'civic') {
                const e = exerciseById[r.id]
                return (
                  <li key={r.id} lang="fr">
                    {e.question}
                    <div>
                      <strong>{e.answer}</strong>
                    </div>
                  </li>
                )
              }
              if (r.kind === 'fr') {
                const it = activePack.items[r.id]
                return (
                  <li key={r.id}>
                    <strong>{it.chunk}</strong>
                    <div className="missed-example" lang={activePack.targetLang}>
                      {it.example}
                    </div>
                    <div className="missed-translation">{it.example_translation}</div>
                  </li>
                )
              }
              const src = readingTexts.find((t) => t.id === r.id) ?? listeningDocs.find((d) => d.id === r.id)
              return (
                <li key={r.id} lang="fr">
                  {src?.title} · {r.correct}/{r.total}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}
