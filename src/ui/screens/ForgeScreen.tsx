import { useCallback, useEffect, useState } from 'react'
import { appGoal, isStudy } from '../../mode'
import { openVeins } from '../../store/gameStore'
import { useGame } from '../../store/gameStore'
import { activePack } from '../../content'
import { heat } from '../../engine/scheduler'
import { STR } from '../../i18n/strings'
import { ExerciseView } from '../exercises/ExerciseView'
import type { ExerciseResult } from '../exercises/types'
import { FeedbackCard, type Feedback } from '../components/FeedbackCard'
import { SparkBurst } from '../components/SparkBurst'
import { Miner } from '../components/Miner'
import { ScreenTip } from '../components/ScreenTip'

/** Écran principal : la Frappe (§2, boucle courte). */
export function ForgeScreen({
  onOpenVeins,
  onOpenPlacement,
  onOpenQuick,
  onOpenDaily,
  onClose,
}: {
  onOpenVeins: () => void
  onOpenPlacement: () => void
  onOpenQuick: () => void
  onOpenDaily: () => void
  /** Révision libre, ouverte depuis les leçons (parcours étude). */
  onClose?: () => void
}) {
  const { queue, exercise, servedAt, combo, player, answerForge, refreshQueue, startLesson } =
    useGame()
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [burst, setBurst] = useState(0)

  // Tout premier lancement : aucun lingot, aucune veine terminée → un seul tap pour démarrer.
  const firstVein =
    !onClose && Object.keys(player.items).length === 0 && player.completedVeins.length === 0
      ? (openVeins(player).map((id) => activePack.veins[id]).find(Boolean) ?? null)
      : null

  const head = queue[0]
  const item = head ? activePack.items[head.id] : null
  const itemState = head ? player.items[head.id] : null

  // Forge au repos : re-vérifie régulièrement si des items redeviennent dus.
  useEffect(() => {
    if (head || feedback) return
    const interval = setInterval(refreshQueue, 15_000)
    return () => clearInterval(interval)
  }, [head, feedback, refreshQueue])

  const handleAnswer = useCallback(
    (result: ExerciseResult) => {
      if (!item) return
      const elapsedMs = Date.now() - servedAt
      const { grade, sparks } = answerForge({ ...result, elapsedMs })
      if (result.correct) setBurst((b) => b + 1)
      setFeedback({ grade, sparks, correct: result.correct, item, given: result.given })
    },
    [item, servedAt, answerForge],
  )

  return (
    <div className="screen">
      {onClose && (
        <button className="civic-back" onClick={onClose}>
          ← {STR.civic.back}
        </button>
      )}
      {item && exercise && <ScreenTip id="forge" text={STR.tips.forge} />}
      {!firstVein && !feedback && !onClose && (
        <button className="daily-bar" onClick={onOpenDaily}>
          <strong>{STR.daily.button}</strong>
          <span>{STR.daily.hint}</span>
        </button>
      )}
      <SparkBurst trigger={burst} />
      {item && itemState && (
        <div className="forge-status">
          <span>{STR.tierNames[itemState.tier]}</span>
          <div className="heatbar">
            <div
              style={{
                width: `${heat(itemState.fsrs)}%`,
                background: 'linear-gradient(90deg, var(--ember-600), var(--gold-300))',
              }}
            />
          </div>
          <span className="combo">{!isStudy && combo > 1 ? `×${combo} ${STR.forge.combo}` : ''}</span>
        </div>
      )}

      {feedback ? (
        <FeedbackCard feedback={feedback} onContinue={() => setFeedback(null)} />
      ) : item && exercise ? (
        <ExerciseView
          key={`${item.id}-${servedAt}`}
          exercise={exercise}
          item={item}
          onAnswer={handleAnswer}
        />
      ) : (
        <div className={isStudy ? 'resting' : 'resting forge-stage'}>
          <Miner pose="idle" height={180} />
          {firstVein ? (
            <>
              <h2>{STR.forge.firstTitle}</h2>
              <p>{STR.forge.firstHint}</p>
              {/* Objectif « apprendre le français » : le test de niveau passe en premier. */}
              <button
                className={appGoal === 'french' ? 'primary-btn' : 'ghost-btn'}
                onClick={onOpenPlacement}
              >
                {STR.placement.cta}
              </button>
              <button
                className={appGoal === 'french' ? 'ghost-btn' : 'primary-btn'}
                style={{ marginTop: 12 }}
                onClick={onOpenDaily}
              >
                {STR.daily.button}
              </button>
              <button className="text-btn" onClick={() => startLesson(firstVein.id)}>
                {STR.forge.firstVein}
              </button>
            </>
          ) : (
            <>
              <h2>{STR.forge.resting}</h2>
              <p>{STR.forge.restingHint}</p>
              <button className="primary-btn" onClick={onOpenVeins}>
                {STR.forge.openVein}
              </button>
              {!isStudy && (
                <button className="ghost-btn" style={{ marginTop: 12 }} onClick={onOpenQuick}>
                  ⚡ {STR.quick.button}
                </button>
              )}
              <p style={{ marginTop: 14 }}>{STR.forge.close}</p>
            </>
          )}
        </div>
      )}
    </div>
  )
}
