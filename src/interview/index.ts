import { z } from 'zod'
import frJson from './data/fr.json'

/** Entretien d'assimilation : questions d'entraînement originales (aucune liste officielle n'est publiée). */
const QuestionSchema = z.object({
  id: z.string().startsWith('interview-'),
  theme: z.string(),
  question: z.string(),
  purpose: z.string(),
  points: z.array(z.string()).min(3),
  followups: z.array(z.string()).min(2),
  expressions: z.array(z.string()).min(2),
})
export type InterviewQuestion = z.infer<typeof QuestionSchema>

export const interviewQuestions: InterviewQuestion[] = z.array(QuestionSchema).parse(frJson.questions)
export const interviewThemes: Record<string, string> = frJson.themes
export const interviewReferences: { title: string; url: string }[] = frJson.references

export const SIMULATION_SIZE = 8

/**
 * Simulation : on commence par se présenter, puis un thème différent à chaque question tant que
 * possible, en préférant les questions jamais travaillées.
 */
export function buildInterview(
  questions: InterviewQuestion[],
  practised: ReadonlySet<string> = new Set(),
  size = SIMULATION_SIZE,
  rng: () => number = Math.random,
): InterviewQuestion[] {
  const [first, ...rest] = questions
  const byTheme = new Map<string, InterviewQuestion[]>()
  const order = rest.map((q) => ({ q, r: rng() + (practised.has(q.id) ? 1 : 0) })).sort((a, b) => a.r - b.r)
  for (const { q } of order) byTheme.set(q.theme, [...(byTheme.get(q.theme) ?? []), q])
  const themes = [...byTheme.keys()]
  const chosen = [first]
  for (let round = 0; chosen.length < size && round < rest.length; round++) {
    for (const t of themes) {
      const q = byTheme.get(t)![round]
      if (q && chosen.length < size) chosen.push(q)
    }
  }
  return chosen
}
