import { useMemo, useState } from 'react'
import { seededOrder } from '../../engine/shuffle'

/** Propositions d'un QCM de compréhension, mélangées une fois. */
export function Choices({
  q,
  selected,
  reveal,
  onSelect,
  seed,
}: {
  q: { choices: string[]; answer: string }
  selected: string | null
  reveal: boolean
  onSelect: (c: string) => void
  /** Ordre des propositions figé (épreuve que l'on peut reprendre). */
  seed?: number
}) {
  const [ownSeed] = useState(() => Math.random())
  const choices = useMemo(() => seededOrder(q.choices, seed ?? ownSeed), [q, seed, ownSeed])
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
