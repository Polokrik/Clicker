import { z } from 'zod'
import frJson from './data/fr.json'
import explanationsEn from './data/explanations.en.json'

/**
 * Compréhension écrite (parcours français, niveau de l'examen) : textes et QCM
 * ORIGINAUX, rédigés par l'application. Chaque question cite le passage du texte
 * qui justifie la réponse (`evidence`), vérifié par les tests.
 */
export const SkillSchema = z.enum(['main_idea', 'detail', 'inference', 'intention', 'vocabulary', 'opinion', 'structure'])
export type ReadingSkill = z.infer<typeof SkillSchema>

const QuestionSchema = z
  .object({
    id: z.string(),
    skill: SkillSchema,
    prompt: z.string(),
    choices: z.array(z.string()).length(4),
    answer: z.string(),
    explanation: z.string(),
    evidence: z.string(),
  })
  .refine((q) => q.choices.includes(q.answer), 'la bonne réponse doit figurer parmi les choix')

const TextSchema = z
  .object({
    id: z.string(),
    level: z.enum(['A2', 'B1', 'B2']),
    kind: z.string(),
    title: z.string(),
    body: z.string(),
    questions: z.array(QuestionSchema).min(1),
  })
  .refine((t) => t.questions.every((q) => t.body.includes(q.evidence)), 'chaque justification doit être un extrait du texte')

export type ReadingText = z.infer<typeof TextSchema>
export type ReadingQuestion = z.infer<typeof QuestionSchema>

export const readingTexts: ReadingText[] = z.array(TextSchema).parse(frJson.texts)
/** Version anglaise des explications, par question. */
export const readingExplanationsEn: Record<string, string> = explanationsEn
export const readingMeta = { reviewStatus: frJson.review_status, note: frJson.note }
