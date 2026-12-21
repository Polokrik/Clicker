import { useEffect, useMemo, useRef, useState } from 'react'
import { useGame } from '../../store/gameStore'
import { STR, UI_LANG } from '../../i18n/strings'
import { taskOf, writingFormats, writingPrompts, type WritingFormatId, type WritingPrompt } from '../../writing'
import { analyzeWriting, countWords } from '../../engine/writing'

type View =
  | { kind: 'home' }
  | { kind: 'write'; prompts: WritingPrompt[]; timed: boolean }

const FORMAT_IDS: WritingFormatId[] = ['tcf', 'tef', 'delf']

/** Une tâche de chaque type du format, tirée au hasard (simulation complète). */
function simulation(format: WritingFormatId): WritingPrompt[] {
  return Object.keys(writingFormats[format].tasks).map((task) => {
    const pool = writingPrompts.filter((p) => p.format === format && p.task === task)
    return pool[Math.floor(Math.random() * pool.length)]
  })
}

/** Expression écrite : sujets aux formats des certificateurs, vérifications fiables, auto-évaluation, modèle. */
export function WritingScreen({ onClose }: { onClose: () => void }) {
  const [view, setView] = useState<View>({ kind: 'home' })
  const { player } = useGame()

  if (view.kind === 'write') return <Session prompts={view.prompts} timed={view.timed} onDone={() => setView({ kind: 'home' })} />

  const attempts = player.writing?.attempts ?? []
  const drafts = player.writing?.drafts ?? {}
  return (
    <div className="screen civic">
      <button className="civic-back" onClick={onClose}>
        ← {STR.writing.back}
      </button>
      <h2 className="civic-title">{STR.writing.title}</h2>
      <p className="civic-disclaimer">{STR.writing.disclaimer}</p>
      {FORMAT_IDS.map((f) => {
        const fmt = writingFormats[f]
        return (
          <section key={f} className="shop-section">
            <h2>
              {fmt.title} · {fmt.minutes} {STR.writing.min}
            </h2>
            <button className="ghost-btn" style={{ marginBottom: 8 }} onClick={() => setView({ kind: 'write', prompts: simulation(f), timed: true })}>
              {STR.writing.simulation}
            </button>
            {Object.entries(fmt.tasks).map(([taskId, task]) => (
              <div key={taskId} className="civic-domain">
                <h3 lang="fr">{task.label}</h3>
                {writingPrompts
                  .filter((p) => p.format === f && p.task === taskId)
                  .map((p) => {
                    const done = attempts.filter((a) => a.promptId === p.id).length
                    return (
                      <button key={p.id} className="civic-notion" onClick={() => setView({ kind: 'write', prompts: [p], timed: false })}>
                        <span className="civic-notion-title writing-prompt-short" lang="fr">
                          {p.prompt}
                        </span>
                        <span className="civic-notion-meta">
                          {drafts[p.id] ? '✎' : ''} {done > 0 ? `✓ ${done}` : ''}
                        </span>
                      </button>
                    )
                  })}
              </div>
            ))}
          </section>
        )
      })}
      {attempts.length > 0 && (
        <section className="shop-section">
          <h2>{STR.writing.history}</h2>
          {[...attempts].reverse().slice(0, 8).map((a) => (
            <details key={a.date} className="writing-history">
              <summary>
                {new Date(a.date).toLocaleDateString(UI_LANG)} · {a.words} {STR.writing.words} ·{' '}
                {writingPrompts.find((p) => p.id === a.promptId)?.format.toUpperCase()}
              </summary>
              <p lang="fr">{a.text}</p>
            </details>
          ))}
        </section>
      )}
    </div>
  )
}

/** Une ou plusieurs tâches (simulation), puis le retour sur chacune. */
function Session({ prompts, timed, onDone }: { prompts: WritingPrompt[]; timed: boolean; onDone: () => void }) {
  const { player, saveWritingDraft, submitWriting } = useGame()
  const [texts, setTexts] = useState<string[]>(() => prompts.map((p) => player.writing?.drafts[p.id] ?? ''))
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<'write' | 'review'>('write')
  const [self, setSelf] = useState<Record<string, number>[]>(() => prompts.map(() => ({})))
  const startedAt = useRef(Date.now())
  const limit = writingFormats[prompts[0].format].minutes * 60_000
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    if (phase !== 'write') return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [phase])

  // Brouillon enregistré 1,5 s après la dernière frappe (survit à une fermeture de l'app).
  useEffect(() => {
    if (phase !== 'write') return
    const t = setTimeout(() => saveWritingDraft(prompts[index].id, texts[index]), 1500)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texts, index, phase])

  const elapsed = now - startedAt.current
  const left = Math.max(0, limit - elapsed)
  useEffect(() => {
    if (timed && phase === 'write' && left === 0) {
      setIndex(0)
      setPhase('review')
    }
  }, [timed, phase, left])

  const p = prompts[index]
  const task = taskOf(p)
  const words = countWords(texts[index])
  const clock = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.floor((ms % 60_000) / 1000)).padStart(2, '0')}`

  if (phase === 'write') {
    const last = index === prompts.length - 1
    return (
      <div className="screen civic">
        <div className="lesson-header">
          <span className="phase">
            {writingFormats[p.format].title} · <span lang="fr">{task.label}</span>
          </span>
          <span className="civic-timer" aria-label={STR.writing.timeLeft}>
            {timed ? clock(left) : clock(elapsed)}
          </span>
        </div>
        <p className="writing-prompt" lang="fr">
          {p.prompt}
        </p>
        <p className="muted">
          {task.max ? `${task.min}–${task.max}` : `≥ ${task.min}`} {STR.writing.wordsRange} · {STR.writing.advice} {task.advice_min} {STR.writing.min}
        </p>
        <textarea
          className="writing-area"
          lang="fr"
          value={texts[index]}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="sentences"
          onChange={(e) => setTexts((t) => t.map((x, i) => (i === index ? e.target.value : x)))}
        />
        <div className={`writing-count ${words >= task.min && (!task.max || words <= task.max) ? 'ok' : ''}`}>
          {words} {STR.writing.words}
        </div>
        <button
          className="primary-btn"
          disabled={words === 0}
          onClick={() => {
            if (!last) return setIndex(index + 1)
            setIndex(0)
            setPhase('review')
          }}
        >
          {last ? STR.writing.submit : STR.writing.nextTask}
        </button>
      </div>
    )
  }

  return (
    <Review
      key={index}
      prompt={p}
      text={texts[index]}
      self={self[index]}
      onSelf={(id, v) => setSelf((s) => s.map((x, i) => (i === index ? { ...x, [id]: v } : x)))}
      onRewrite={() => {
        setPhase('write')
        startedAt.current = Date.now()
      }}
      onNext={() => {
        submitWriting({ promptId: p.id, date: Date.now(), words, text: texts[index], self: self[index] })
        if (index + 1 < prompts.length) setIndex(index + 1)
        else onDone()
      }}
      last={index === prompts.length - 1}
      timed={timed}
    />
  )
}

function Review({
  prompt,
  text,
  self,
  onSelf,
  onRewrite,
  onNext,
  last,
  timed,
}: {
  prompt: WritingPrompt
  text: string
  self: Record<string, number>
  onSelf: (id: string, v: number) => void
  onRewrite: () => void
  onNext: () => void
  last: boolean
  timed: boolean
}) {
  const task = taskOf(prompt)
  const a = useMemo(() => analyzeWriting(text, task), [text, task])
  const letter = task.register === 'formal' && prompt.format === 'tef'
  const check = (ok: boolean, label: string) => (
    <li className={ok ? 'ok' : 'ko'}>
      {ok ? '✓' : '✗'} {label}
    </li>
  )
  return (
    <div className="screen civic">
      <p className="writing-prompt" lang="fr">
        {prompt.prompt}
      </p>
      <div className="reading-text" lang="fr">
        <p className="writing-own">{text}</p>
      </div>

      <h3 className="civic-subtitle">{STR.writing.checks}</h3>
      <ul className="writing-checks">
        {check(a.lengthOk, `${a.lengthOk ? STR.writing.lengthOk : STR.writing.lengthBad} : ${a.words} ${STR.writing.words} (${task.max ? `${task.min}–${task.max}` : `≥ ${task.min}`})`)}
        {a.connectorCount > 0
          ? check(true, `${STR.writing.connectorsFound} : ${Object.values(a.connectors).flat().join(', ')}`)
          : check(false, STR.writing.connectorsNone)}
        {a.sms.length > 0 && check(false, `${STR.writing.sms} ${a.sms.join(', ')}`)}
        {a.informalInFormal && check(false, STR.writing.informal)}
        {letter && check(a.hasGreeting, STR.writing.greeting)}
        {letter && check(a.hasClosing, STR.writing.closing)}
        {prompt.format === 'delf' && check(a.paragraphs >= 3, `${STR.writing.paragraphs} : ${a.paragraphs}`)}
        {a.repeated.length > 0 && check(false, `${STR.writing.repeated} ${a.repeated.map((r) => `${r.word} (${r.count})`).join(', ')}`)}
      </ul>

      <h3 className="civic-subtitle">{STR.writing.selfTitle}</h3>
      <p className="muted">{STR.writing.selfHint}</p>
      {STR.writing.criteria.map((c) => (
        <div key={c.id} className="writing-criterion">
          <div>
            <strong>{c.title}</strong>
            <div className="muted">{c.q}</div>
          </div>
          <div className="writing-levels" role="radiogroup" aria-label={c.title}>
            {STR.writing.selfLevels.map((label, v) => (
              <button key={label} role="radio" aria-checked={self[c.id] === v} className={self[c.id] === v ? 'active' : ''} onClick={() => onSelf(c.id, v)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      ))}

      <details className="writing-model">
        <summary>{STR.writing.model}</summary>
        <p className="muted">{STR.writing.modelHint}</p>
        <p className="writing-own" lang="fr">
          {prompt.model}
        </p>
        <h4>{STR.writing.expressions}</h4>
        <ul lang="fr">
          {prompt.expressions.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      </details>

      <div className="lesson-nav">
        {!timed && (
          <button className="ghost-btn" onClick={onRewrite}>
            {STR.writing.rewrite}
          </button>
        )}
        <button className="primary-btn" onClick={onNext}>
          {last ? STR.writing.done : STR.writing.nextTask}
        </button>
      </div>
    </div>
  )
}
