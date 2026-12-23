import { useMemo, useState } from 'react'
import { notionById, type CivicExercise } from '../../civic'
import { seededOrder } from '../../engine/shuffle'
import { STR } from '../../i18n/strings'

/** Une question : choix mélangés une fois, badge de provenance toujours visible. */
export function CivicQuestion({
  ex,
  selected,
  onSelect,
  disabled,
  reveal,
  seed,
  examMode,
}: {
  ex: CivicExercise
  selected: string | null
  onSelect: (choice: string) => void
  disabled?: boolean
  /** Après réponse (séance) : bonne réponse en vert, mauvaise en rouge. */
  reveal?: boolean
  /** Ordre des propositions figé (épreuve que l'on peut reprendre). */
  seed?: number
  /** Conditions d'examen : le thème, qui aide à répondre, n'est pas affiché. */
  examMode?: boolean
}) {
  const [ownSeed] = useState(() => Math.random())
  const choices = useMemo(() => seededOrder(ex.choices, seed ?? ownSeed), [ex, seed, ownSeed])
  return (
    <div className="exercise-card civic-question" lang="fr">
      <div className="civic-badges">
        <span className={`civic-badge ${ex.type}`}>
          {ex.type === 'official_stem' ? STR.civic.typeOfficial : STR.civic.typeSituation}
        </span>
        {ex.review_status === 'draft' && <span className="civic-badge draft">{STR.civic.draft}</span>}
      </div>
      {!examMode && (
        <div className="civic-domain-label">
          {STR.civic.domains[ex.domain]} · {notionById[ex.notion]?.title}
        </div>
      )}
      <div className="exercise-question">{ex.question}</div>
      <div className="choices">
        {choices.map((c) => (
          <button
            key={c}
            disabled={disabled}
            className={[
              selected === c ? 'selected' : '',
              reveal && c === ex.answer ? 'is-right' : '',
              reveal && selected === c && c !== ex.answer ? 'is-wrong' : '',
            ].join(' ')}
            aria-pressed={selected === c}
            onClick={() => onSelect(c)}
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  )
}
