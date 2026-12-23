import { z } from 'zod'
import sourcesJson from './data/sources.json'
import notionsJson from './data/notions.json'
import officialJson from './data/official-questions.json'
import exercisesJson from './data/exercises.json'
import explanationsEn from './data/explanations.en.json'

/**
 * Module « examen civique » (parcours étude). Trois familles de données, jamais
 * confondues : les SOURCES (provenance, statut, date de vérification), le
 * RÉFÉRENTIEL officiel (notions, intitulés publiés) et les EXERCICES rédigés
 * par l'application (statut « draft » tant qu'un humain ne les a pas validés).
 */

export const DomainSchema = z.enum([
  'principes_valeurs',
  'institutions_politique',
  'droits_devoirs',
  'histoire_geo_culture',
  'societe_francaise',
])
export type Domain = z.infer<typeof DomainSchema>

const SourceSchema = z.object({
  id: z.string(),
  title: z.string(),
  organisation: z.string(),
  url: z.string().url(),
  kind: z.string(),
  version: z.string().nullable(),
  status: z.string(),
  checked_at: z.string(),
  acquisition: z.enum(['published', 'accessible', 'validated']),
  rights: z.string(),
  notes: z.string(),
  sha256: z.string().optional(),
  bytes: z.number().optional(),
  /** Copie du document dans le dépôt (docs/citizenship/sources). */
  local_copy: z.string().optional(),
})
export type Source = z.infer<typeof SourceSchema>

const NotionSchema = z.object({
  id: z.string().regex(/^CIV-\d{2}$/),
  domain: DomainSchema,
  title: z.string(),
  source_id: z.string(),
  /** Colonne « Connaissances » de l'annexe I : rubriques et éléments, texte officiel. */
  knowledge: z.array(z.object({ heading: z.string(), items: z.array(z.string()) })),
  knowledge_status: z.enum(['pending_import', 'imported']),
  knowledge_source: z
    .object({ source_id: z.string(), location: z.string(), method: z.string(), to_verify_against: z.string() })
    .optional(),
  /** Nombre de questions de connaissance de cette notion dans les 40 (manuel FEI, p. 6). */
  quota_knowledge: z.number().int().min(0),
  further_reading: z.string().nullable(),
})
export type Notion = z.infer<typeof NotionSchema>

const OfficialQuestionSchema = z.object({
  id: z.string(),
  page: z.number(),
  domain: DomainSchema,
  text: z.string(),
  extraction: z.enum(['text', 'manual_from_image']),
  duplicate_of: z.string().optional(),
})
export type OfficialQuestion = z.infer<typeof OfficialQuestionSchema>

const ExerciseSchema = z
  .object({
    id: z.string(),
    module: z.literal('civique'),
    domain: DomainSchema,
    notion: z.string(),
    /** official_stem : intitulé officiel, propositions et corrigé rédigés par l'application. */
    type: z.enum(['official_stem', 'original_situation']),
    origin: z.literal('application'),
    official_ref: z.string().nullable(),
    question: z.string(),
    choices: z.array(z.string()).length(4),
    answer: z.string(),
    explanation: z.string(),
    further_reading: z.string().url(),
    review_status: z.enum(['draft', 'validated']),
    written_at: z.string(),
  })
  .refine((e) => e.choices.includes(e.answer), 'la bonne réponse doit figurer parmi les choix')
  .refine((e) => (e.type === 'official_stem') === (e.official_ref !== null), 'official_ref obligatoire pour official_stem')
export type CivicExercise = z.infer<typeof ExerciseSchema>

const ExamSchema = z.object({
  questions: z.number(),
  duration_minutes: z.number(),
  pass_mark: z.number(),
  knowledge: z.number(),
  situations: z.number(),
  source_id: z.string(),
})

export const sources: Source[] = z.array(SourceSchema).parse(sourcesJson.sources)
export const acquisitionLevels: Record<string, string> = sourcesJson.acquisition_levels
export const exam = ExamSchema.parse(notionsJson.exam)
export const domains = z
  .array(z.object({ id: DomainSchema, title: z.string(), knowledge: z.number(), situations: z.number() }))
  .parse(notionsJson.domains)
export const notions: Notion[] = z.array(NotionSchema).parse(notionsJson.notions)
export const officialQuestions: OfficialQuestion[] = z.array(OfficialQuestionSchema).parse(officialJson.items)
export const officialMeta = { sha256: officialJson.sha256, importedAt: officialJson.imported_at }
export const exercises: CivicExercise[] = z.array(ExerciseSchema).parse(exercisesJson.exercises)

/** Version anglaise des explications, par exercice. */
export const civicExplanationsEn: Record<string, string> = explanationsEn.explanations

export const domainTitle = (d: Domain) => domains.find((x) => x.id === d)?.title ?? d
export const exerciseById = Object.fromEntries(exercises.map((e) => [e.id, e]))
export const notionById = Object.fromEntries(notions.map((n) => [n.id, n]))
export const sourceById = Object.fromEntries(sources.map((s) => [s.id, s]))
