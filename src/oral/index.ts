import { z } from 'zod'
import coJson from './data/comprehension.json'
import eoJson from './data/expression.json'
import explanationsEn from './data/explanations.en.json'

/** Oral : compréhension (scripts à enregistrer) et expression (sujets), contenus originaux. */
const QuestionSchema = z
  .object({
    id: z.string(),
    skill: z.string(),
    prompt: z.string(),
    choices: z.array(z.string()).length(4),
    answer: z.string(),
    explanation: z.string(),
    evidence: z.string(),
  })
  .refine((q) => q.choices.includes(q.answer))

const DocSchema = z
  .object({
    id: z.string(),
    level: z.enum(['A2', 'B1', 'B2']),
    kind: z.string(),
    title: z.string(),
    segments: z.array(z.object({ voice: z.enum(['F1', 'F2', 'M1', 'M2']), text: z.string() })).min(1),
    /** Chemin du MP3 dans public/ une fois généré ; null = lecture par la voix du téléphone. */
    audio: z.string().nullable(),
    questions: z.array(QuestionSchema).min(1),
  })
  .refine((d) => d.questions.every((q) => d.segments.some((s) => s.text.includes(q.evidence))), 'justification absente du script')

const SpeakingSchema = z.object({
  id: z.string(),
  format: z.enum(['tcf', 'tef', 'delf']),
  task: z.string(),
  label: z.string(),
  minutes: z.number(),
  prep_minutes: z.number(),
  prompt: z.string(),
  points: z.array(z.string()),
  expressions: z.array(z.string()),
})

export type ListeningDoc = z.infer<typeof DocSchema>
export type SpeakingPrompt = z.infer<typeof SpeakingSchema>
export const listeningDocs: ListeningDoc[] = z.array(DocSchema).parse(coJson.documents)
export const speakingPrompts: SpeakingPrompt[] = z.array(SpeakingSchema).parse(eoJson.prompts)
/** Version anglaise des explications, par question. */
export const listeningExplanationsEn: Record<string, string> = explanationsEn
export const voiceRoles: Record<string, string> = coJson.voices
