import { z } from 'zod'
import frJson from './data/fr.json'

/** Expression écrite : sujets ORIGINAUX aux formats TCF IRN, TEF IRN et DELF B2, avec modèles de réponse. */
const TaskSchema = z.object({
  label: z.string(),
  min: z.number(),
  max: z.number().nullable(),
  advice_min: z.number(),
  register: z.enum(['any', 'standard', 'formal']),
})
const FormatSchema = z.object({ title: z.string(), minutes: z.number(), source_id: z.string(), tasks: z.record(z.string(), TaskSchema) })
const PromptSchema = z.object({
  id: z.string(),
  format: z.enum(['tcf', 'tef', 'delf']),
  task: z.string(),
  prompt: z.string(),
  model: z.string(),
  expressions: z.array(z.string()),
  model_words: z.number(),
})

export type WritingTask = z.infer<typeof TaskSchema>
export type WritingFormatId = 'tcf' | 'tef' | 'delf'
export type WritingPrompt = z.infer<typeof PromptSchema>

export const writingFormats = z.record(z.string(), FormatSchema).parse(frJson.formats) as Record<
  WritingFormatId,
  z.infer<typeof FormatSchema>
>
export const writingPrompts: WritingPrompt[] = z.array(PromptSchema).parse(frJson.prompts)
export const taskOf = (p: WritingPrompt): WritingTask => writingFormats[p.format].tasks[p.task]
