import { activePack, activePackId, itemNotes, type Explained } from '../content'
import type { Item } from '../content/schema'
import { civicExplanationsEn, exercises, type CivicExercise } from '../civic'
import { readingExplanationsEn, readingTexts, type ReadingQuestion, type ReadingText } from '../reading'
import { listeningDocs, listeningExplanationsEn, type ListeningDoc } from '../oral'

type ListeningQuestion = ListeningDoc['questions'][number]

/** Toute question de l'app, retrouvée par son identifiant : grammaire, civique, lecture ou écoute. */
export type AnyQuestion = {
  id: string
  answer: string
  /** Texte de la question, tel qu'il a été posé. */
  prompt: string
  explanation: Explained
} & (
  | { kind: 'grammar'; item: Item & { vein: string } }
  | { kind: 'civic'; ex: CivicExercise }
  | { kind: 'reading'; text: ReadingText; q: ReadingQuestion }
  | { kind: 'listening'; doc: ListeningDoc; q: ListeningQuestion }
)

const byId = new Map<string, AnyQuestion>()
for (const item of Object.values(activePack.items)) {
  byId.set(item.id, { kind: 'grammar', id: item.id, answer: item.word, prompt: item.cloze.replace('___', '____'), explanation: itemNotes(activePackId, item.id), item })
}
// Le civique, les textes et les documents sonores n'existent que pour qui apprend le français.
if (activePack.targetLang === 'fr') {
  for (const ex of exercises) {
    byId.set(ex.id, { kind: 'civic', id: ex.id, answer: ex.answer, prompt: ex.question, explanation: { fr: ex.explanation, en: civicExplanationsEn[ex.id] }, ex })
  }
  for (const text of readingTexts) {
    for (const q of text.questions) {
      byId.set(q.id, { kind: 'reading', id: q.id, answer: q.answer, prompt: q.prompt, explanation: { fr: q.explanation, en: readingExplanationsEn[q.id] }, text, q })
    }
  }
  for (const doc of listeningDocs) {
    for (const q of doc.questions) {
      byId.set(q.id, { kind: 'listening', id: q.id, answer: q.answer, prompt: q.prompt, explanation: { fr: q.explanation, en: listeningExplanationsEn[q.id] }, doc, q })
    }
  }
}

export const questionById = (id: string): AnyQuestion | undefined => byId.get(id)
