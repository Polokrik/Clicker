import { useGame } from '../../store/gameStore'
import { STR } from '../../i18n/strings'
import { readiness, type ReadinessId, type ReadinessRow } from '../../engine/readiness'

function advice(r: ReadinessRow): string {
  if (r.id === 'civic') return STR.ready.next.civic[r.state]
  if (r.id === 'reading' || r.id === 'listening') return STR.ready.next.skill[r.state]
  if (r.id === 'interview' && r.state !== 'none') return STR.ready.next.interview
  return r.state === 'none' ? STR.ready.next.person.none : STR.ready.next.person.human
}

/** « Suis-je prêt ? » : un repère par épreuve, le prochain pas, et un raccourci vers l'entraînement. */
export function Readiness({ onOpen }: { onOpen: (id: ReadinessId) => void }) {
  const { player } = useGame()
  return (
    <section className="shop-section">
      <h2>{STR.ready.title}</h2>
      <div className="ready-list">
        {readiness(player).map((r) => (
          <button key={r.id} className="ready-row" onClick={() => onOpen(r.id)}>
            <span className="ready-name">{STR.ready.ids[r.id]}</span>
            <span className={`ready-state ${r.state}`}>{STR.ready.states[r.state]}</span>
            <span className="muted">
              {advice(r)}
              {r.scores.length > 0 && ` ${STR.ready.last} ${r.scores.map((s) => `${s.correct}/${s.total}`).join(', ')}.`}
              {r.state === 'human' && ` (${r.count} ${STR.ready.tries})`}
            </span>
          </button>
        ))}
      </div>
      <p className="muted">{STR.ready.note}</p>
    </section>
  )
}
