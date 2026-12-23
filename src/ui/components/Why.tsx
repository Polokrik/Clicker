import type { ReactNode } from 'react'
import { create } from 'zustand'
import { activePackId, ruleSheets, type Explained, type ExplainLang } from '../../content'
import { STR, UI_LANG } from '../../i18n/strings'

const KEY = 'forge-explain-lang'

function initial(): ExplainLang {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'fr' || saved === 'en') return saved
  } catch {
    // stockage indisponible : on suit la langue de l'interface
  }
  return UI_LANG === 'fr' ? 'fr' : 'en'
}

/** Langue des explications : un seul choix, valable partout et retenu. */
const useExplainLang = create<{ lang: ExplainLang; set: (l: ExplainLang) => void }>((set) => ({
  lang: initial(),
  set: (lang) => {
    try {
      localStorage.setItem(KEY, lang)
    } catch {
      // le choix vaut alors pour cette session
    }
    set({ lang })
  },
}))

export function ExplainToggle() {
  const { lang, set } = useExplainLang()
  return (
    <span className="explain-toggle" role="group" aria-label={STR.fix.lang}>
      {(['fr', 'en'] as const).map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} aria-label={l === 'fr' ? 'Français' : 'English'} onClick={() => set(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </span>
  )
}

/** Espaces insécables du français : jamais de « : » ou de « ? » seul en début de ligne. */
const typo = (text: string, lang: ExplainLang) => (lang === 'fr' ? text.replace(/ ([:;?!»→])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : text)

/** Explication dans la langue choisie ; le bouton FR / EN n'apparaît que si les deux versions existent. */
export function Why({ text, toggle = true }: { text: Explained; toggle?: boolean }) {
  const { lang } = useExplainLang()
  const shown = text[lang] ? lang : text.fr ? 'fr' : 'en'
  if (!text[shown]) return null
  return (
    <div className="why">
      <div className="why-head">
        <strong lang={shown}>{LABELS[shown].why}</strong>
        {toggle && text.fr && text.en && <ExplainToggle />}
      </div>
      <p lang={shown}>{typo(text[shown], shown)}</p>
    </div>
  )
}

/** Titres dans la langue de l'explication, pas dans celle de l'interface. */
const LABELS: Record<ExplainLang, { why: string; how: string; watch: string }> = {
  fr: { why: 'Pourquoi', how: 'Comment choisir', watch: 'Pièges et exceptions' },
  en: { why: 'Why', how: 'How to choose', watch: 'Traps and exceptions' },
}

const sheets = ruleSheets(activePackId)

/** Fiche de la règle, repliée : pourquoi, comment choisir, pièges et exceptions. */
export function RuleSheet({ veinId, summary = STR.fix.rule }: { veinId: string; summary?: ReactNode }) {
  const { lang } = useExplainLang()
  const sheet = sheets[veinId]
  const shown = sheet?.[lang] ? lang : sheet?.fr ? 'fr' : 'en'
  const data = sheet?.[shown]
  if (!data) return null
  return (
    <details className="rule-sheet">
      <summary>{summary}</summary>
      <div lang={shown}>
        <div className="why-head">
          <strong>{LABELS[shown].why}</strong>
          {sheet.fr && sheet.en && <ExplainToggle />}
        </div>
        <p>{typo(data.why, shown)}</p>
        <strong>{LABELS[shown].how}</strong>
        <ol>
          {data.how.map((h) => (
            <li key={h}>{typo(h, shown)}</li>
          ))}
        </ol>
        <strong>{LABELS[shown].watch}</strong>
        <ul>
          {data.watch.map((w) => (
            <li key={w}>{typo(w, shown)}</li>
          ))}
        </ul>
      </div>
    </details>
  )
}
