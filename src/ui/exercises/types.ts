import type { Item } from '../../content/schema'

export interface ExerciseResult {
  correct: boolean
  /** Réussite avec tolérance typo (saisie clavier / audio). */
  fuzzy?: boolean
  /** Réponse donnée, rappelée dans la correction. */
  given?: string
}

export interface ExerciseProps {
  item: Item & { vein: string }
  onAnswer: (result: ExerciseResult) => void
}
