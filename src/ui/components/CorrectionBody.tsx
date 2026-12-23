import { activePack } from '../../content'
import { useGame } from '../../store/gameStore'
import { STR } from '../../i18n/strings'
import { questionById } from '../questions'
import { reportHref } from '../report'
import { RuleSheet, Why } from './Why'

/** « J'ai un doute » : un tap suffit, la question est gardée dans les réglages et dans le fichier de statistiques. */
export function DoubtButton({ id, given }: { id: string; given?: string | null }) {
  const doubted = useGame((s) => !!s.player.doubts?.[id])
  const toggle = useGame((s) => s.toggleDoubt)
  return (
    <div className="doubt">
      <button type="button" className="text-btn" aria-pressed={doubted} onClick={() => toggle(id, given)}>
        {doubted ? `✓ ${STR.fix.doubted}` : STR.fix.doubt}
      </button>
      {doubted && <a href={reportHref(id)}>{STR.fix.doubtSend}</a>}
    </div>
  )
}

/**
 * Le cœur d'une correction, identique partout : la réponse donnée, la bonne, le pourquoi
 * (français ou anglais), puis de quoi vérifier. `given` absent : on ne sait plus ce qui avait été répondu.
 */
export function CorrectionBody({ id, given, toggle = true }: { id: string; given?: string | null; toggle?: boolean }) {
  const q = questionById(id)
  if (!q) return null
  const target = activePack.targetLang
  return (
    <>
      {given !== q.answer && (
        <dl className="answers">
          {given !== undefined && (
            <div className="answer-given">
              <dt>{STR.fix.yours}</dt>
              <dd lang={given === null ? undefined : target}>{given ?? STR.fix.none}</dd>
            </div>
          )}
          <div className="answer-right">
            <dt>{STR.fix.right}</dt>
            <dd lang={target}>{q.answer}</dd>
          </div>
        </dl>
      )}
      <Why text={q.explanation} toggle={toggle} />
      {q.kind === 'grammar' && <RuleSheet veinId={q.item.vein} />}
      {(q.kind === 'reading' || q.kind === 'listening') && (
        <p className="muted">
          {STR.reading.evidence} <span lang="fr">« {q.q.evidence} »</span>
        </p>
      )}
      {q.kind === 'civic' && (
        <a href={q.ex.further_reading} target="_blank" rel="noreferrer" className="civic-link">
          {STR.civic.furtherReading} ↗
        </a>
      )}
      <DoubtButton id={id} given={given} />
    </>
  )
}

/** Correction immédiate d'une question à choix (civique, lecture, écoute). */
export function CorrectionCard({ id, given }: { id: string; given: string | null }) {
  const ok = questionById(id)?.answer === given
  return (
    <div className={`feedback ${ok ? 'ok' : 'ko'} civic-correction`}>
      <h3>{ok ? STR.civic.correct : STR.civic.incorrect}</h3>
      <CorrectionBody id={id} given={given} />
    </div>
  )
}
