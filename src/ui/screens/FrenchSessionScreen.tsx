import { useMemo, useRef, useState } from 'react'
import { useGame } from '../../store/gameStore'
import { activePack } from '../../content'
import { STR } from '../../i18n/strings'
import { buildFrenchSession } from '../../engine/frenchSession'
import { pickExercise } from '../../engine/exercise'
import type { ExerciseType } from '../../engine/types'
import { ExerciseView } from '../exercises/ExerciseView'
import { FeedbackCard, type Feedback } from '../components/FeedbackCard'
import { Phonetic } from '../components/Phonetic'

type Step = 'review' | 'learn' | 'practice' | 'done'

/**
 * Séance quotidienne de français (~12 min) : 1) révision des erreurs et éléments
 * dus ; 2) une règle nouvelle, présentée avec ses exemples ; 3) exercices actifs
 * sur cette règle ; chaque réponse a sa correction expliquée ; 4) bilan.
 */
export function FrenchSessionScreen({ onClose }: { onClose: () => void }) {
  const { player, introduceItems, answerItem } = useGame()
  // Plan figé au lancement de la séance.
  const [plan] = useState(() =>
    buildFrenchSession(activePack, player.items, {
      placement: player.placement,
      completedVeins: player.completedVeins,
    }),
  )
  const firstStep: Step = plan.reviews.length > 0 ? 'review' : plan.veinId ? 'learn' : 'done'
  const [step, setStep] = useState<Step>(firstStep)
  const [index, setIndex] = useState(0)
  const [learnIndex, setLearnIndex] = useState(0)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [results, setResults] = useState<{ id: string; correct: boolean }[]>([])
  const startedAt = useRef(Date.now())
  const shownAt = useRef(Date.now())

  const list = step === 'review' ? plan.reviews.map((id) => ({ id, round: 1 as const })) : plan.practice
  const vein = plan.veinId ? activePack.veins[plan.veinId] : null

  // Type d'exercice tiré une fois par position : un nouvel élément est d'abord reconnu (QCM, à trou),
  // puis produit au 2e passage (saisie, ou « repère l'erreur »).
  const types = useMemo(() => {
    const typeFor = (id: string, round: 1 | 2): ExerciseType => {
      const item = activePack.items[id]
      const spot = item.allowSpot && item.wrong.length > 0
      if (plan.newItems.includes(id)) {
        if (round === 1) return plan.newItems.indexOf(id) % 2 === 0 ? 'qcm' : 'cloze'
        return spot && plan.newItems.indexOf(id) % 2 === 1 ? 'spot' : 'type'
      }
      return pickExercise(player.items[id]?.tier ?? 0, Math.random, spot)
    }
    return {
      review: plan.reviews.map((id) => typeFor(id, 1)),
      practice: plan.practice.map((p) => typeFor(p.id, p.round)),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan])

  function next() {
    setFeedback(null)
    if (index + 1 < list.length) {
      setIndex(index + 1)
      shownAt.current = Date.now()
      return
    }
    setIndex(0)
    shownAt.current = Date.now()
    if (step === 'review') setStep(plan.veinId ? 'learn' : 'done')
    else setStep('done')
  }

  if (step === 'done') {
    const correct = results.filter((r) => r.correct).length
    const minutes = Math.max(1, Math.round((Date.now() - startedAt.current) / 60_000))
    const missed = [...new Set(results.filter((r) => !r.correct).map((r) => r.id))].map((id) => activePack.items[id])
    return (
      <div className="screen">
        <div className="resting">
          <h2>{STR.daily.done}</h2>
          {results.length === 0 ? (
            <p>{STR.daily.nothing}</p>
          ) : (
            <p>
              {correct}/{results.length} · {minutes} min
              {vein && (
                <>
                  <br />
                  {STR.daily.ruleOfDay} <strong>{vein.name}</strong>
                </>
              )}
            </p>
          )}
          {missed.length > 0 && (
            <div style={{ width: '100%', textAlign: 'left' }}>
              <h3 className="civic-subtitle">{STR.daily.toReview}</h3>
              <ul className="missed-list">
                {missed.map((m) => (
                  <li key={m.id}>
                    <strong>{m.chunk}</strong>
                    <div className="missed-example" lang="fr">{m.example}</div>
                    <div className="missed-translation">{m.example_translation}</div>
                  </li>
                ))}
              </ul>
              <p className="muted">{STR.daily.comeBack}</p>
            </div>
          )}
          <button className="primary-btn" style={{ marginTop: 16 }} onClick={onClose}>
            {STR.placement.done}
          </button>
        </div>
      </div>
    )
  }

  const stepLabel = step === 'review' ? STR.daily.stepReview : step === 'learn' ? STR.daily.stepLearn : STR.daily.stepPractice
  const header = (
    <div className="lesson-header">
      <span className="phase">
        {STR.daily.title} · {stepLabel}
      </span>
      <button className="quit" onClick={onClose}>
        ✕ {STR.lesson.quit}
      </button>
    </div>
  )

  if (step === 'learn' && vein) {
    const item = activePack.items[plan.newItems[learnIndex]]
    const last = learnIndex === plan.newItems.length - 1
    return (
      <div className="screen">
        {header}
        <div className="pattern-banner">
          <div className="p-title">{STR.lesson.grammarNote} · {vein.cefr}</div>
          <div className="p-pattern">{vein.pattern}</div>
          <div className="p-note">{vein.pattern_note}</div>
        </div>
        <div className="prospect-card">
          <div className="chunk">{item.chunk}</div>
          <Phonetic ipa={item.phonetic} />
          <div className="translation">{item.translation}</div>
          <div className="example">{item.example}</div>
          <div className="example-fr">{item.example_translation}</div>
          {item.notes && <div className="notes">{item.notes}</div>}
        </div>
        <div className="lesson-nav">
          <button className="ghost-btn" disabled={learnIndex === 0} onClick={() => setLearnIndex(learnIndex - 1)}>
            ← {STR.lesson.prev}
          </button>
          <button
            className="primary-btn"
            onClick={() => {
              if (!last) return setLearnIndex(learnIndex + 1)
              introduceItems(plan.newItems)
              shownAt.current = Date.now()
              setStep('practice')
            }}
          >
            {last ? STR.daily.startPractice : `${STR.lesson.next} →`}
          </button>
        </div>
        <p className="lesson-progress">
          {learnIndex + 1} / {plan.newItems.length}
        </p>
      </div>
    )
  }

  const id = list[index].id
  const type = (step === 'review' ? types.review : types.practice)[index]
  const item = activePack.items[id]
  return (
    <div className="screen">
      {header}
      {feedback ? (
        <FeedbackCard feedback={feedback} onContinue={next} />
      ) : (
        <ExerciseView
          key={`${step}-${index}`}
          exercise={type}
          item={item}
          onAnswer={(result) => {
            const { grade, sparks } = answerItem(id, { ...result, elapsedMs: Date.now() - shownAt.current }, type)
            setResults((r) => [...r, { id, correct: result.correct }])
            setFeedback({ grade, sparks, correct: result.correct, item })
          }}
        />
      )}
      <p className="lesson-progress">
        {index + 1} / {list.length}
      </p>
    </div>
  )
}
