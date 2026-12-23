import { useMemo } from 'react'
import { openVeins, useGame } from '../../store/gameStore'
import { isStudy } from '../../mode'
import { activePack } from '../../content'
import { STR } from '../../i18n/strings'
import { ScreenTip } from '../components/ScreenTip'
import { weakVeins } from '../../engine/mastery'
import { buildFrenchSession } from '../../engine/frenchSession'

type Skill = 'reading' | 'listening' | 'writing' | 'speaking' | 'interview' | 'review'
/** Lecture, écoute, oral et entretien n'existent que pour le français. */
const SKILLS: Skill[] = activePack.targetLang === 'fr' ? ['reading', 'listening', 'writing', 'speaking', 'interview'] : []

/** Leçons : une conseillée, les compétences en un coup d'œil, puis toutes les règles repliées par niveau. */
export function VeinsScreen({ onOpen, dueCount }: { onOpen: (id: Skill) => void; dueCount: number }) {
  const { player, startLesson } = useGame()
  const weak = new Set(player.placement ? weakVeins(player.placement.results) : [])

  // Dans le jeu, une veine encore fermée ne peut pas être conseillée : on prend la première ouverte.
  const next = useMemo(() => {
    const id = buildFrenchSession(activePack, player.items, { placement: player.placement, completedVeins: player.completedVeins }).veinId
    if (id && (isStudy || player.unlockedVeins.includes(id))) return activePack.veins[id]
    const open = isStudy ? null : openVeins(player).find((v) => !player.completedVeins.includes(v))
    return open ? activePack.veins[open] : null
  }, [player])
  const allDone = Object.keys(activePack.veins).every((id) => player.completedVeins.includes(id))

  return (
    <div className="screen">
      <ScreenTip id="veins" text={STR.tips.veins} />
      {(next || allDone) && <section className="today-card">
        <span className="muted">{STR.skills.recommended}</span>
        {next ? (
          <>
            <strong>
              {next.name} · {next.cefr}
            </strong>
            <button className="primary-btn" onClick={() => startLesson(next.id)}>
              {STR.veins.start}
            </button>
          </>
        ) : (
          <span>{STR.skills.allDone}</span>
        )}
      </section>}

      {(SKILLS.length > 0 || isStudy) && (
        <>
          <h3 className="civic-subtitle">{STR.skills.skills}</h3>
          <div className="skill-grid">
            {SKILLS.map((id) => (
              <button key={id} onClick={() => onOpen(id)}>
                {STR.skills[id]}
              </button>
            ))}
            {isStudy && (
              <button onClick={() => onOpen('review')}>
                {STR.skills.review}
                {dueCount > 0 && <span className="muted"> ({dueCount})</span>}
              </button>
            )}
          </div>
        </>
      )}

      <h3 className="civic-subtitle">{STR.skills.rules}</h3>
      {activePack.filons.map((filon) => (
        <details key={filon.id} className="fold">
          <summary>
            <span>{filon.name}</span>
            <span className="muted">
              {filon.veins.filter((id) => player.completedVeins.includes(id)).length}/{filon.veins.length} {STR.skills.done}
            </span>
          </summary>
          {filon.veins.map((veinId) => (
            <VeinRow key={veinId} veinId={veinId} weak={weak.has(veinId)} />
          ))}
        </details>
      ))}
    </div>
  )
}

function VeinRow({ veinId, weak }: { veinId: string; weak: boolean }) {
  const { player, unlockVein, startLesson } = useGame()
  const vein = activePack.veins[veinId]
  const unlocked = isStudy || player.unlockedVeins.includes(veinId)
  const completed = player.completedVeins.includes(veinId)
  const missing = vein.prereq.filter((p) => !player.completedVeins.includes(p))
  return (
    <div className={`vein-card${unlocked ? '' : ' locked'}`}>
      <h3>
        {vein.name}
        {weak && <span className="weak-badge">{STR.veins.weak}</span>}
      </h3>
      <div className="pattern">
        {vein.cefr} · {vein.pattern}
      </div>
      <div className="actions">
        {completed ? (
          <span className="vein-done">✓ {STR.veins.completed}</span>
        ) : unlocked ? (
          <button className="vein-btn" onClick={() => startLesson(veinId)}>
            {!isStudy && '⛏ '}
            {STR.veins.start}
          </button>
        ) : missing.length > 0 ? (
          <span style={{ fontSize: '0.78rem', color: 'var(--steel-400)' }}>
            🔒 {STR.veins.needPrereq} {missing.map((p) => activePack.veins[p]?.name ?? p).join(', ')}
          </span>
        ) : (
          <>
            <button className="vein-btn" disabled={player.sparks < vein.unlock_cost} onClick={() => unlockVein(veinId)}>
              {STR.veins.unlock}
            </button>
            <span className="cost">{vein.unlock_cost} ✦</span>
          </>
        )}
      </div>
    </div>
  )
}
