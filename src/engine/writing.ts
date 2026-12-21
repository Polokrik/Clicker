/**
 * Analyse automatique d'une production écrite — uniquement ce qu'une machine
 * vérifie de façon fiable, sans serveur : longueur, paragraphes, connecteurs,
 * registre, langage SMS, répétitions. Le fond (pertinence, argumentation,
 * correction de la langue) relève de l'auto-évaluation et du modèle de réponse.
 */

export function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length
}

const CONNECTORS: Record<string, string[]> = {
  addition: ['de plus', 'en outre', 'par ailleurs', 'également', 'ensuite', "d'abord", 'enfin', "d'une part", "d'autre part"],
  opposition: ['mais', 'cependant', 'pourtant', 'néanmoins', 'toutefois', 'en revanche', 'alors que', 'certes', 'bien que'],
  cause: ['car', 'parce que', 'puisque', 'en effet', 'grâce à', 'à cause de'],
  consequence: ['donc', "c'est pourquoi", 'ainsi', 'par conséquent', 'si bien que'],
  conclusion: ['en conclusion', 'pour conclure', 'en somme', 'finalement'],
  opinion: ['à mon avis', 'selon moi', 'à mon sens', 'je pense que', 'je crois que', 'personnellement', 'je suis convaincu'],
}

/** Abréviations du langage « texto », refusées au TEF (« langage standard »). */
const SMS = ['pk', 'pq', 'stp', 'svp', 'slt', 'bcp', 'jsp', 'mdr', 'tkt', 'dsl', 'cc', 'bjr', 'jtm', 'ptdr', 'auj', 'qd', 'pr', 'ds', 'tt', 'c koi', 'koi']

const STOP = new Set(
  "le la les un une des de du d l et en à au aux pour par sur dans que qui ne pas plus est sont a ai as ont je tu il elle on nous vous ils elles me te se mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs ce cet cette ces y c s n qu j m t avec mais ou où si tout tous très bien aussi comme être avoir fait faire suis es sommes êtes été était avons avez avait cela".split(' '),
)

const normalize = (t: string) => ` ${t.toLowerCase().replace(/[’]/g, "'").replace(/[^\p{L}\p{N}' -]+/gu, ' ').replace(/\s+/g, ' ')} `

export interface WritingAnalysis {
  words: number
  min: number
  max: number | null
  lengthOk: boolean
  paragraphs: number
  sentences: number
  connectors: Record<string, string[]>
  connectorCount: number
  /** Abréviations SMS repérées. */
  sms: string[]
  /** Tutoiement dans une tâche formelle. */
  informalInFormal: boolean
  /** Formule d'appel et formule finale attendues dans un courrier formel. */
  hasGreeting: boolean
  hasClosing: boolean
  /** Mots pleins utilisés au moins 4 fois. */
  repeated: { word: string; count: number }[]
}

export function analyzeWriting(
  text: string,
  task: { min: number; max: number | null; register: 'any' | 'standard' | 'formal' },
): WritingAnalysis {
  const n = normalize(text)
  const words = countWords(text)
  const connectors: Record<string, string[]> = {}
  for (const [cat, list] of Object.entries(connectors_(n))) if (list.length) connectors[cat] = list
  const tokens = n.trim().split(/[\s']+/).filter(Boolean)
  const counts = new Map<string, number>()
  for (const t of tokens) if (t.length > 3 && !STOP.has(t)) counts.set(t, (counts.get(t) ?? 0) + 1)
  return {
    words,
    min: task.min,
    max: task.max,
    lengthOk: words >= task.min && (task.max === null || words <= task.max),
    paragraphs: text.split(/\n\s*\n/).filter((p) => p.trim()).length,
    sentences: (text.match(/[.!?…]+(\s|$)/g) ?? []).length,
    connectors,
    connectorCount: Object.values(connectors).reduce((s, l) => s + l.length, 0),
    sms: SMS.filter((a) => n.includes(` ${a} `)),
    informalInFormal: task.register === 'formal' && /\s(tu|toi|ton|ta|tes|salut)\s/.test(n),
    hasGreeting: /(madame|monsieur|cher|chère|bonjour)/.test(n.slice(0, 80)),
    hasClosing: /(salutations|cordialement|sentiments|bien à vous|je vous prie d'agréer|veuillez agréer)/.test(n),
    repeated: [...counts.entries()].filter(([, c]) => c >= 4).map(([word, count]) => ({ word, count })).sort((a, b) => b.count - a.count),
  }
}

function connectors_(n: string): Record<string, string[]> {
  const out: Record<string, string[]> = {}
  for (const [cat, list] of Object.entries(CONNECTORS)) {
    out[cat] = list.filter((c) => n.includes(` ${c} `) || n.includes(` ${c},`) || n.includes(` ${c}'`))
  }
  return out
}
