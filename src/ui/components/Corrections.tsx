import { useState } from 'react'
import { activePack } from '../../content'
import type { CopyEntry } from '../../engine/types'
import { STR } from '../../i18n/strings'
import { questionById, type AnyQuestion } from '../questions'
import { CorrectionBody } from './CorrectionBody'
import { TextCard } from './TextCard'
import { ExplainToggle } from './Why'

/** Ce que la personne avait sous les yeux, en plus de la question. */
function Source({ q }: { q: AnyQuestion }) {
  if (q.kind === 'reading') {
    return (
      <details className="rule-sheet">
        <summary>{STR.fix.reread}</summary>
        <TextCard text={q.text} highlight={q.q.evidence} />
      </details>
    )
  }
  if (q.kind === 'listening') {
    return (
      <details className="rule-sheet">
        <summary>{STR.oral.transcript}</summary>
        <div lang="fr">
          {q.doc.segments.map((s, i) => (
            <p key={i} className="oral-line">
              <strong>{s.voice.startsWith('F') ? '♀' : '♂'}</strong> {s.text}
            </p>
          ))}
        </div>
      </details>
    )
  }
  return null
}

const label = (q: AnyQuestion) =>
  q.kind === 'grammar' ? activePack.veins[q.item.vein].name : q.kind === 'reading' ? q.text.title : q.kind === 'listening' ? q.doc.title : STR.civic.domains[q.ex.domain]

export const isWrong = (e: CopyEntry) => e.given !== questionById(e.id)?.answer
export const mistakesOf = (copy: CopyEntry[]) => copy.filter((e) => questionById(e.id) && isWrong(e)).map((e) => e.id)

/** Corrigé d'une épreuve : les erreurs d'abord, toutes les questions en un tap. `collapsed` : liste repliée, sans tri. */
export function Corrections({ copy, collapsed = false }: { copy: CopyEntry[]; collapsed?: boolean }) {
  const known = copy.filter((e) => questionById(e.id))
  const wrong = known.filter(isWrong)
  const [all, setAll] = useState(wrong.length === 0)
  if (known.length === 0) return null
  return (
    <section className="copy">
      {!collapsed && (
        <div className="why-head">
          <h3 className="civic-subtitle">{STR.fix.title}</h3>
          {known.some((e) => questionById(e.id)!.explanation.fr && questionById(e.id)!.explanation.en) && <ExplainToggle />}
        </div>
      )}
      {!collapsed && wrong.length < known.length && (
        <div className="segmented">
          <button aria-pressed={!all} className={all ? '' : 'active'} onClick={() => setAll(false)}>
            {STR.fix.mistakes} ({wrong.length})
          </button>
          <button aria-pressed={all} className={all ? 'active' : ''} onClick={() => setAll(true)}>
            {STR.fix.all} ({known.length})
          </button>
        </div>
      )}
      {known.map((e, i) => {
        const q = questionById(e.id)!
        const ko = isWrong(e)
        if (!collapsed && !all && !ko) return null
        return (
          <details key={e.id} className={`copy-item ${ko ? 'ko' : 'ok'}`} open={ko && !collapsed}>
            <summary>
              <span className="copy-mark" aria-label={ko ? STR.civic.incorrect : STR.civic.correct}>
                {ko ? '✗' : '✓'}
              </span>
              <span>
                <span className="muted">
                  {i + 1}. {label(q)}
                </span>
                <span className="copy-prompt" lang={activePack.targetLang}>
                  {q.prompt}
                </span>
                {q.kind === 'grammar' && <span className="muted">{q.item.example_translation}</span>}
              </span>
            </summary>
            <CorrectionBody id={e.id} given={e.given} toggle={collapsed} />
            <Source q={q} />
          </details>
        )
      })}
    </section>
  )
}
