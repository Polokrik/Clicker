import { useEffect, useMemo, useRef, useState } from 'react'
import { useGame } from '../../store/gameStore'
import type { CopyEntry } from '../../engine/types'
import { activePack } from '../../content'
import { STR } from '../../i18n/strings'
import { capByComprehension, estimateLevel, type Cefr, type PlacementScore } from '../../engine/mastery'
import { seededOrder } from '../../engine/shuffle'
import { readingTexts, type ReadingQuestion, type ReadingText } from '../../reading'
import { listeningDocs, type ListeningDoc } from '../../oral'
import { playDoc } from '../../audio/playDoc'
import { QcmExercise } from '../exercises/QcmExercise'
import { useTimedRun } from '../useTimedRun'
import { Choices } from '../components/Choices'
import { ExamResult } from '../components/ExamResult'
import { TextCard } from '../components/TextCard'
import { RuleSheet } from '../components/Why'

type Question =
  | { part: 'grammar'; itemId: string; veinId: string }
  | { part: 'reading'; text: ReadingText; q: ReadingQuestion }
  | { part: 'listening'; doc: ListeningDoc; q: ListeningDoc['questions'][number] }

const LEVELS = ['A2', 'B1', 'B2'] as const
/** Au-delà, un texte est trop long pour un test de départ. */
const MAX_WORDS = 130

const byId = new Map<string, Question>()
for (const i of Object.values(activePack.items)) byId.set(i.id, { part: 'grammar', itemId: i.id, veinId: i.vein })
if (activePack.targetLang === 'fr') {
  for (const text of readingTexts) for (const q of text.questions) byId.set(q.id, { part: 'reading', text, q })
  for (const doc of listeningDocs) for (const q of doc.questions) byId.set(q.id, { part: 'listening', doc, q })
}

/** Tire au hasard, en écartant d'abord les questions du dernier test. */
function pick(ids: string[], count: number, last: ReadonlySet<string>): string[] {
  const shuffled = seededOrder(ids, Math.random())
  return [...shuffled.filter((id) => !last.has(id)), ...shuffled.filter((id) => last.has(id))].slice(0, count)
}

/** Grammaire (1 question par règle, 2 si le pack en compte peu), puis une lecture et une écoute par niveau. */
function buildQuestions(): string[] {
  const placement = useGame.getState().player.placement
  const last = new Set([...(placement?.copy ?? []).map((c) => c.id), ...(placement?.missed ?? [])])
  const veins = Object.values(activePack.veins)
  const perVein = veins.length <= 8 ? 2 : 1
  const grammar = seededOrder(veins.flatMap((v) => pick(v.items.map((i) => i.id), perVein, last)), Math.random())
  if (activePack.targetLang !== 'fr') return grammar
  const byLevel = (sources: { level: string; questions: { id: string }[] }[]) =>
    LEVELS.flatMap((l) => pick(sources.filter((x) => x.level === l).flatMap((x) => x.questions.map((q) => q.id)), 1, last))
  return [...grammar, ...byLevel(readingTexts.filter((t) => t.body.split(/\s+/).length <= MAX_WORDS)), ...byLevel(listeningDocs)]
}

const SKIP = 'skip'
/** Un test commencé avant la mise à jour ne gardait que « ok » ou « ko ». */
const LEGACY_KO = 'ko'
const LEGACY_OK = 'ok'

type Phase = 'intro' | 'quiz' | 'result'

/** Test de niveau : grammaire règle par règle, lecture et écoute. Pause possible ; ne touche pas à la mémoire FSRS. */
export function PlacementScreen({
  showResult = false,
  onClose,
  onStartDaily,
}: {
  /** Rouvre le dernier résultat et son corrigé, au lieu de lancer un test. */
  showResult?: boolean
  onClose: () => void
  onStartDaily: () => void
}) {
  const { player, startLesson } = useGame()
  const [phase, setPhase] = useState<Phase>(showResult && player.placement ? 'result' : player.runs?.placement ? 'quiz' : 'intro')

  if (phase === 'intro') {
    return (
      <div className="screen">
        <div className="resting">
          <h2>{STR.placement.introTitle}</h2>
          <p>{STR.placement.introBody}</p>
          <button className="primary-btn" onClick={() => setPhase('quiz')}>
            {STR.placement.start}
          </button>
          <button className="ghost-btn" style={{ marginTop: 10 }} onClick={onClose}>
            {STR.lesson.quit}
          </button>
        </div>
      </div>
    )
  }
  if (phase === 'quiz') return <Quiz onQuit={onClose} onDone={() => setPhase('result')} />

  const placement = player.placement
  const rows = Object.entries(placement?.results ?? {})
    .map(([id, r]) => ({ vein: activePack.veins[id], pct: Math.round((100 * r.correct) / r.total) }))
    .filter((r) => r.vein)
    .sort((a, b) => a.pct - b.pct)
  const weak = rows.filter((r) => r.pct < 100)
  const weakest = rows.find((r) => r.pct < 50)?.vein
  // Test passé avant que les réponses soient gardées : on ne connaît que les erreurs.
  const copy = placement?.copy ?? (placement?.missed ?? []).map((id) => ({ id }))

  return (
    <ExamResult
      copy={copy}
      onNew={() => setPhase('quiz')}
      newLabel={player.runs?.placement ? STR.run.resume : STR.fix.againTest}
      onDone={onClose}
      doneLabel={STR.placement.done}
      first={
        <button className="primary-btn" onClick={onStartDaily}>
          {STR.today.title}
        </button>
      }
      details={
        weak.length > 0 && (
          <details className="fold">
            <summary>
              <span>{STR.placement.rules}</span>
              <span className="muted">
                {weak.length} · {STR.placement.weak}
              </span>
            </summary>
            {weakest && (
              <button
                className="ghost-btn"
                onClick={() => {
                  startLesson(weakest.id)
                  onClose()
                }}
              >
                {STR.placement.startWeak}
                {weakest.name}
              </button>
            )}
            {weak.map(({ vein, pct }) => (
              <RuleSheet
                key={vein.id}
                veinId={vein.id}
                summary={
                  <>
                    <span>{vein.name}</span>
                    <span className={pct < 50 ? 'weak' : ''}>{pct} %</span>
                  </>
                }
              />
            ))}
          </details>
        )
      }
    >
      <div className="shop-section">
        <h2>{STR.placement.resultTitle}</h2>
        <div className="placement-level">
          <span>{STR.placement.level}</span>
          <strong className={placement?.level ? '' : 'none'}>
            {placement?.level ?? STR.placement.levelNone}
          </strong>
        </div>
        {placement?.capped && <p>{STR.placement.capped}</p>}
        <p className="muted">
          {activePack.targetLang === 'fr' && `${STR.placement.measured} `}
          {STR.placement.notMeasured}
        </p>
      </div>

      {placement?.skills && (
        <div className="shop-section">
          <h2>{STR.placement.comprehension}</h2>
          {(['reading', 'listening'] as const).map((k) => {
            const r = placement.skills![k]
            return (
              <div key={k} className="settings-row">
                <span>{STR.placement.parts[k]}</span>
                <strong>{r.total > 0 ? `${r.correct}/${r.total}` : STR.placement.skipped}</strong>
              </div>
            )
          })}
        </div>
      )}
    </ExamResult>
  )
}

function Quiz({ onQuit, onDone }: { onQuit: () => void; onDone: () => void }) {
  const { finishPlacement } = useGame()
  const { run, update, finish: stop } = useTimedRun('placement', Infinity, buildQuestions, (id) => byId.has(id))
  const questions = useMemo(() => run.ids.map((id) => byId.get(id)!), [run.ids])
  const q = questions[run.index]
  const [playing, setPlaying] = useState(false)
  const [heard, setHeard] = useState(false)
  const stopAudio = useRef<() => void>(() => undefined)
  useEffect(() => () => stopAudio.current(), [])

  /** Réponse choisie, ou `SKIP` : écoute impossible, non mesurée. */
  function answer(result: string) {
    stopAudio.current()
    setPlaying(false)
    setHeard(false)
    const answers = run.answers.map((a, i) => (i === run.index || (result === SKIP && i > run.index) ? result : a))
    const next = result === SKIP ? questions.length : run.index + 1
    if (next < questions.length) return update({ answers, index: next })
    stop()
    conclude(answers)
  }

  function conclude(answers: (string | null)[]) {
    const results: Record<string, PlacementScore> = {}
    const skills = { reading: { correct: 0, total: 0 }, listening: { correct: 0, total: 0 } }
    const comprehension: Partial<Record<Cefr, PlacementScore>> = {}
    const missed: string[] = []
    const copy: CopyEntry[] = []
    const add = (s: PlacementScore, ok: boolean) => {
      s.total++
      if (ok) s.correct++
    }
    questions.forEach((x, i) => {
      if (answers[i] === SKIP || answers[i] === null) return
      const right = x.part === 'grammar' ? activePack.items[x.itemId].word : x.q.answer
      const ok = answers[i] === right || answers[i] === LEGACY_OK
      copy.push({ id: run.ids[i], ...(answers[i] !== LEGACY_KO && { given: ok ? right : answers[i] }) })
      if (x.part === 'grammar') {
        add((results[x.veinId] ??= { correct: 0, total: 0 }), ok)
        if (!ok) missed.push(x.itemId)
      } else {
        add(skills[x.part], ok)
        add((comprehension[x.part === 'reading' ? x.text.level : x.doc.level] ??= { correct: 0, total: 0 }), ok)
      }
    })
    const cefr = Object.fromEntries(Object.values(activePack.veins).map((v) => [v.id, v.cefr])) as Record<string, Cefr>
    const grammar = estimateLevel(results, cefr)
    const level = capByComprehension(grammar, comprehension)
    finishPlacement({
      date: Date.now(),
      results,
      level,
      missed,
      copy,
      ...(activePack.targetLang === 'fr' && { skills, capped: level !== grammar }),
    })
    onDone()
  }

  return (
    <div className="screen civic">
      <div className="lesson-header">
        <span className="phase">
          {STR.placement.parts[q.part]} · {run.index + 1}/{questions.length}
        </span>
        <button className="quit" onClick={onQuit}>
          ❚❚ {STR.run.pause}
        </button>
      </div>
      <div className="today-progress" aria-hidden>
        <span style={{ width: `${(run.index / questions.length) * 100}%` }} />
      </div>
      {q.part === 'grammar' && (
        <QcmExercise key={q.itemId} item={activePack.items[q.itemId]} onAnswer={({ given }) => answer(given ?? '')} />
      )}
      {q.part === 'reading' && <TextCard text={q.text} />}
      {q.part === 'listening' && (
        <button
          className="primary-btn"
          disabled={playing || heard}
          onClick={() => {
            setPlaying(true)
            stopAudio.current = playDoc(q.doc, () => {
              setPlaying(false)
              setHeard(true)
            })
          }}
        >
          {playing ? STR.oral.playing : heard ? STR.oral.heardOnce : `▶ ${STR.oral.playOnce}`}
        </button>
      )}
      {q.part !== 'grammar' && (
        <>
          <div className="exercise-question reading-prompt" lang="fr" style={{ marginTop: 14 }}>
            {q.q.prompt}
          </div>
          <fieldset className="bare" disabled={q.part === 'listening' && !playing && !heard}>
            <Choices key={q.q.id} q={q.q} seed={run.seed} selected={null} reveal={false} onSelect={answer} />
          </fieldset>
        </>
      )}
      {q.part === 'listening' && (
        <button className="text-btn" onClick={() => answer(SKIP)}>
          {STR.placement.skipListening}
        </button>
      )}
    </div>
  )
}
