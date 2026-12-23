import { useState } from 'react'
import { useGame } from '../../store/gameStore'
import { STR } from '../../i18n/strings'
import { buildInterview, interviewQuestions, interviewReferences, interviewThemes, SIMULATION_SIZE, type InterviewQuestion } from '../../interview'
import { speak, ttsAvailable } from '../../audio/tts'
import { useRecorder } from '../../audio/useRecorder'

type View = { kind: 'home' } | { kind: 'ask'; list: InterviewQuestion[]; at: number }

/** Entretien d'assimilation : parler, se réécouter, vérifier. Aucune note : l'app ne juge pas un entretien. */
export function InterviewScreen({ onClose }: { onClose: () => void }) {
  const { player } = useGame()
  const [view, setView] = useState<View>({ kind: 'home' })
  const practised = new Set((player.speaking ?? []).map((s) => s.id))

  if (view.kind === 'ask') {
    const { list, at } = view
    return (
      <Ask
        key={list[at].id}
        q={list[at]}
        position={list.length > 1 ? `${at + 1}/${list.length}` : ''}
        onQuit={() => setView({ kind: 'home' })}
        onNext={() => setView(at + 1 < list.length ? { kind: 'ask', list, at: at + 1 } : { kind: 'home' })}
        last={at + 1 === list.length}
      />
    )
  }

  return (
    <div className="screen civic">
      <button className="civic-back" onClick={onClose}>
        ← {STR.interview.back}
      </button>
      <h2 className="civic-title">{STR.interview.title}</h2>
      <p>{STR.interview.what}</p>
      <button
        className="primary-btn"
        style={{ margin: '14px 0 6px' }}
        onClick={() => setView({ kind: 'ask', list: buildInterview(interviewQuestions, practised), at: 0 })}
      >
        {STR.interview.simulate.replace('{n}', String(SIMULATION_SIZE))}
      </button>
      <p className="muted">{STR.interview.simulateHint}</p>
      <h3 className="civic-subtitle">{STR.interview.byTheme}</h3>
      {Object.entries(interviewThemes).map(([id, label]) => {
        const qs = interviewQuestions.filter((q) => q.theme === id)
        return (
          <details key={id} className="fold">
            <summary>
              <span lang="fr">{label}</span>
              <span className="muted">
                {qs.filter((q) => practised.has(q.id)).length}/{qs.length}
              </span>
            </summary>
            {qs.map((q) => (
              <button key={q.id} className="civic-notion" onClick={() => setView({ kind: 'ask', list: [q], at: 0 })}>
                <span className="civic-notion-title writing-prompt-short" lang="fr">
                  {q.question}
                </span>
                <span className="civic-notion-meta">{practised.has(q.id) ? '✓' : ''}</span>
              </button>
            ))}
          </details>
        )
      })}
      <p className="civic-disclaimer" style={{ marginTop: 16 }}>
        {STR.interview.disclaimer}
      </p>
      <ul className="oral-points">
        {interviewReferences.map((r) => (
          <li key={r.url}>
            <a className="civic-link" href={r.url} target="_blank" rel="noreferrer" lang="fr">
              {r.title} ↗
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Ask({
  q,
  position,
  last,
  onNext,
  onQuit,
}: {
  q: InterviewQuestion
  position: string
  last: boolean
  onNext: () => void
  onQuit: () => void
}) {
  const { recordSpeaking } = useGame()
  const [review, setReview] = useState(false)
  const [checked, setChecked] = useState<Record<number, boolean>>({})
  const [followup] = useState(() => q.followups[Math.floor(Math.random() * q.followups.length)])
  const { recording, audioUrl, micError, start, stop } = useRecorder(() => finish())

  function finish() {
    recordSpeaking(q.id)
    setReview(true)
  }

  return (
    <div className="screen civic">
      <div className="lesson-header">
        <span className="phase">
          {STR.interview.title} {position}
        </span>
        <button className="quit" onClick={onQuit}>
          ✕ {STR.lesson.quit}
        </button>
      </div>
      <p className="interview-question" lang="fr">
        {q.question}
      </p>
      {ttsAvailable() && !recording && (
        <button className="text-btn" onClick={() => speak(q.question)}>
          ▶ {STR.interview.hear}
        </button>
      )}
      {!review ? (
        <>
          <p className="muted">{micError ? STR.oral.micError : STR.interview.how}</p>
          <button className="primary-btn big" onClick={recording ? stop : () => void start()}>
            {recording ? `■ ${STR.oral.stop}` : `● ${STR.interview.answer}`}
          </button>
          {!recording && (
            <button className="text-btn" onClick={finish}>
              {STR.interview.aloud}
            </button>
          )}
        </>
      ) : (
        <>
          {audioUrl && <audio controls src={audioUrl} className="oral-audio" />}
          {audioUrl && <p className="muted">{STR.oral.privacy}</p>}
          <h3 className="civic-subtitle">{STR.interview.check}</h3>
          <ul className="oral-check" lang="fr">
            {q.points.map((pt, i) => (
              <li key={pt}>
                <label>
                  <input type="checkbox" checked={!!checked[i]} onChange={(e) => setChecked((c) => ({ ...c, [i]: e.target.checked }))} /> {pt}
                </label>
              </li>
            ))}
          </ul>
          <div className="followup" lang="fr">
            <span className="muted">{STR.interview.followup}</span>
            <strong>{followup}</strong>
          </div>
          <details className="fold">
            <summary>
              <span>{STR.interview.help}</span>
            </summary>
            <p className="muted" lang="fr">{q.purpose}</p>
            <ul className="oral-points" lang="fr">
              {q.expressions.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </details>
          <button className="primary-btn" style={{ marginTop: 14 }} onClick={onNext}>
            {last ? STR.interview.finish : STR.interview.next}
          </button>
        </>
      )}
    </div>
  )
}
