import { useMemo } from 'react'
import { buildChoices } from '../../engine/exercise'
import { activePack } from '../../content'
import { STR } from '../../i18n/strings'
import type { ExerciseProps } from './types'

/** Tier 0 — QCM reconnaissance FR→EN, 4 choix (§4). */
export function QcmExercise({ item, onAnswer }: ExerciseProps) {
  const choices = useMemo(() => {
    if (item.wrong.length >= 3) return buildChoices(item.word, item.wrong, 3)
    const pool = Object.values(activePack.items)
      .filter((i) => i.id !== item.id)
      .map((i) => i.word)
    return buildChoices(item.word, pool, 3)
  }, [item.id, item.word, item.wrong])

  // Carte de grammaire (accord, genre, mode…) : le sens seul ne suffit pas à choisir
  // (« was born » → est né / est née ?). On montre la phrase et sa traduction.
  const grammar = item.wrong.length >= 3
  const [before, after] = item.cloze.split('___')

  return (
    <div className="exercise-card">
      <div className="exercise-prompt">{grammar ? STR.exercises.qcmContextPrompt : STR.exercises.qcmPrompt}</div>
      {grammar ? (
        <>
          <div className="exercise-question" lang="fr">
            {before}
            <span className="blank">____</span>
            {after}
          </div>
          <div className="exercise-hint">{item.example_translation}</div>
        </>
      ) : (
        <div className="exercise-question">« {item.translation} »</div>
      )}
      <div className="choices">
        {choices.map((choice) => (
          <button key={choice} onClick={() => onAnswer({ correct: choice === item.word, given: choice })}>
            {choice}
          </button>
        ))}
      </div>
    </div>
  )
}
