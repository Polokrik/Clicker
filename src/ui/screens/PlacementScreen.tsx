import { useEffect, useMemo, useRef, useState } from 'react'
import { useGame } from '../../store/gameStore'
import { activePack } from '../../content'
import { STR } from '../../i18n/strings'
import { capByComprehension, estimateLevel, type Cefr, type PlacementScore } from '../../engine/mastery'
import { seededOrder } from '../../engine/shuffle'
import { readingTexts, type ReadingQuestion, type ReadingText } from '../../reading'
import { listeningDocs, type ListeningDoc } from '../../oral'
import { playDoc } from '../../audio/playDoc'
import { QcmExercise } from '../exercises/QcmExercise'
import { useTimedRun } from '../useTimedRun'
import { Choices, TextCard } from './ReadingScreen'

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

const any = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)]

/** Grammaire (1 question par règle, 2 si le pack en compte peu), puis une lecture et une écoute par niveau. */
function buildQuestions(): string[] {
  const veins = Object.values(activePack.veins)
  const perVein = veins.length <= 8 ? 2 : 1
  const seed = Math.random()
  const grammar = seededOrder(veins.flatMap((v) => seededOrder(v.items.map((i) => i.id), seed).slice(0, perVein)), seed)
  if (activePack.targetLang !== 'fr') return grammar
  const reading = LEVELS.map((l) => any(any(readingTexts.filter((t) => t.level === l && t.body.split(/\s+/).length <= MAX_WORDS)).questions).id)
  const listening = LEVELS.map((l) => any(any(listeningDocs.filter((d) => d.level === l)).questions).id)
  return [...grammar, ...reading, ...listening]
}

type Phase = 'intro' | 'quiz' | 'result'

/** Test de niveau : grammaire règle par règle, lecture et écoute. Pause possible ; ne touche pas à la mémoire FSRS. */
export function PlacementScreen({ onClose, onStartDaily }: { onClose: () => void; onStartDaily: () => void }) {
  const { player, startLesson } = useGame()
  const [phase, setPhase] = useState<Phase>(player.runs?.placement ? 'quiz' : 'intro')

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
  const weakest = rows.find((r) => r.pct < 50)?.vein
  const missed = (placement?.missed ?? []).map((id) => activePack.items[id]).filter(Boolean).slice(0, 8)

  return (
    <div className="screen">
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

      <div className="shop-section">
        <h2>{STR.placement.rules}</h2>
        {rows.filter((r) => r.pct < 100).map(({ vein, pct }) => (
          <div key={vein.id} className="rule-row">
            <div className="rule-head">
              <span>{vein.name}</span>
              <span className={pct < 50 ? 'weak' : ''}>{pct} %</span>
            </div>
            <div className="heatbar">
              <div
                style={{
                  width: `${pct}%`,
                  background: pct < 50 ? 'var(--ember-500)' : pct < 100 ? 'var(--gold-300)' : 'var(--success)',
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {missed.length > 0 && (
        <div className="shop-section">
          <h2>{STR.placement.missed}</h2>
          <ul className="missed-list">
            {missed.map((m) => (
              <li key={m.id}>
                <strong>{m.chunk}</strong>
                    <div className="missed-example" lang="fr">{m.example}</div>
                    <div className="missed-translation">{m.example_translation}</div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <button className="primary-btn" style={{ marginBottom: 10 }} onClick={onStartDaily}>
        {STR.today.title}
      </button>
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
      <button className="ghost-btn" style={{ marginTop: 10, width: '100%' }} onClick={onClose}>
        {STR.placement.done}
      </button>
    </div>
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

  /** Réponses gardées sous forme « ok », « ko » ou « skip » (écoute impossible : non mesurée). */
  function answer(result: 'ok' | 'ko' | 'skip') {
    stopAudio.current()
    setPlaying(false)
    setHeard(false)
    const answers = run.answers.map((a, i) => (i === run.index || (result === 'skip' && i > run.index) ? result : a))
    const next = result === 'skip' ? questions.length : run.index + 1
    if (next < questions.length) return update({ answers, index: next })
    stop()
    conclude(answers)
  }

  function conclude(answers: (string | null)[]) {
    const results: Record<string, PlacementScore> = {}
    const skills = { reading: { correct: 0, total: 0 }, listening: { correct: 0, total: 0 } }
    const comprehension: Partial<Record<Cefr, PlacementScore>> = {}
    const missed: string[] = []
    const add = (s: PlacementScore, ok: boolean) => {
      s.total++
      if (ok) s.correct++
    }
    questions.forEach((x, i) => {
      if (answers[i] === 'skip' || answers[i] === null) return
      const ok = answers[i] === 'ok'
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
        <QcmExercise key={q.itemId} item={activePack.items[q.itemId]} onAnswer={({ correct }) => answer(correct ? 'ok' : 'ko')} />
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
            <Choices key={q.q.id} q={q.q as ReadingQuestion} seed={run.seed} selected={null} reveal={false} onSelect={(c) => answer(c === q.q.answer ? 'ok' : 'ko')} />
          </fieldset>
        </>
      )}
      {q.part === 'listening' && (
        <button className="text-btn" onClick={() => answer('skip')}>
          {STR.placement.skipListening}
        </button>
      )}
    </div>
  )
}
