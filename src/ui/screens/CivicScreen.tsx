import { useEffect, useMemo, useRef, useState } from 'react'
import { useGame } from '../../store/gameStore'
import { STR, UI_LANG } from '../../i18n/strings'
import {
  acquisitionLevels,
  domains,
  exam,
  exercises,
  notionById,
  notions,
  officialQuestions,
  sources,
  type CivicExercise,
  type Domain,
} from '../../civic'
import { buildDailySession, buildMock, notionMastery, scoreMock, type MockScore } from '../../engine/civic'
import { reportHref } from '../report'

type View =
  | { kind: 'home' }
  | { kind: 'session'; items: CivicExercise[] }
  | { kind: 'mock' }
  | { kind: 'notion'; id: string }
  | { kind: 'official' }
  | { kind: 'sources' }

const domainLabel = (d: Domain) => STR.civic.domains[d]

/** Module « examen civique » du parcours étude : sobre, sourcé, sans gamification. */
export function CivicScreen({ onFocus }: { onFocus: (focused: boolean) => void }) {
  const [view, setView] = useState<View>({ kind: 'home' })
  const { player } = useGame()
  const progress = useMemo(() => player.civic?.items ?? {}, [player.civic])

  // Séance et examen occupent tout l'écran (pas d'onglets pendant l'épreuve).
  useEffect(() => {
    onFocus(view.kind === 'session' || view.kind === 'mock')
  }, [view.kind, onFocus])

  const home = () => setView({ kind: 'home' })

  if (view.kind === 'session') return <Session items={view.items} onDone={home} />
  if (view.kind === 'mock') return <Mock onDone={home} />
  if (view.kind === 'notion')
    return (
      <NotionDetail
        id={view.id}
        onBack={home}
        onPractise={(items) => setView({ kind: 'session', items })}
      />
    )
  if (view.kind === 'official') return <OfficialList onBack={home} />
  if (view.kind === 'sources') return <SourcesList onBack={home} />

  const lastMock = player.civic?.mocks.at(-1)
  return (
    <div className="screen civic">
      <h2 className="civic-title">{STR.civic.title}</h2>
      <p className="civic-disclaimer">{STR.civic.disclaimer}</p>

      <div className="civic-actions">
        <button
          className="primary-btn"
          onClick={() => setView({ kind: 'session', items: buildDailySession(exercises, progress) })}
        >
          {STR.civic.session}
        </button>
        <p className="muted">{STR.civic.sessionHint}</p>
        <button className="ghost-btn" style={{ marginTop: 12 }} onClick={() => setView({ kind: 'mock' })}>
          {STR.civic.mock}
        </button>
        <p className="muted">{STR.civic.mockHint}</p>
        {lastMock && (
          <p className="civic-last">
            {STR.civic.lastMock} <strong>{lastMock.correct}/{lastMock.total}</strong> ·{' '}
            {lastMock.passed ? STR.civic.pass : STR.civic.fail} ·{' '}
            {new Date(lastMock.date).toLocaleDateString(UI_LANG)}
          </p>
        )}
      </div>

      <section className="shop-section">
        <h2>{STR.civic.notions}</h2>
        {domains.map((d) => (
          <div key={d.id} className="civic-domain">
            <h3>{domainLabel(d.id)}</h3>
            {notions
              .filter((n) => n.domain === d.id)
              .map((n) => {
                const m = notionMastery(n.id, exercises, progress)
                return (
                  <button key={n.id} className="civic-notion" onClick={() => setView({ kind: 'notion', id: n.id })}>
                    <span className="civic-notion-title">{n.title}</span>
                    <span className="civic-notion-meta">
                      {m.seen}/{m.total} {STR.civic.seen}
                      {m.fragile > 0 && <span className="civic-fragile"> · {m.fragile} ✗</span>}
                    </span>
                    <span className="civic-bar" aria-hidden>
                      <span style={{ width: `${m.pct}%` }} />
                    </span>
                  </button>
                )
              })}
          </div>
        ))}
      </section>

      <section className="shop-section">
        <button className="ghost-btn" onClick={() => setView({ kind: 'official' })}>
          {STR.civic.official} ({officialQuestions.length})
        </button>
        <button className="ghost-btn" style={{ marginTop: 10 }} onClick={() => setView({ kind: 'sources' })}>
          {STR.civic.sources} ({sources.length})
        </button>
      </section>
    </div>
  )
}

/** Une question : choix mélangés une fois, badge de provenance toujours visible. */
function Question({
  ex,
  selected,
  onSelect,
  disabled,
  reveal,
}: {
  ex: CivicExercise
  selected: string | null
  onSelect: (choice: string) => void
  disabled?: boolean
  /** Après réponse (séance) : bonne réponse en vert, mauvaise en rouge. */
  reveal?: boolean
}) {
  const choices = useMemo(() => [...ex.choices].sort(() => Math.random() - 0.5), [ex])
  return (
    <div className="exercise-card civic-question" lang="fr">
      <div className="civic-badges">
        <span className={`civic-badge ${ex.type}`}>
          {ex.type === 'official_stem' ? STR.civic.typeOfficial : STR.civic.typeSituation}
        </span>
        {ex.review_status === 'draft' && <span className="civic-badge draft">{STR.civic.draft}</span>}
      </div>
      <div className="civic-domain-label">
        {domainLabel(ex.domain)} · {notionById[ex.notion]?.title}
      </div>
      <div className="exercise-question">{ex.question}</div>
      <div className="choices">
        {choices.map((c) => (
          <button
            key={c}
            disabled={disabled}
            className={[
              selected === c ? 'selected' : '',
              reveal && c === ex.answer ? 'is-right' : '',
              reveal && selected === c && c !== ex.answer ? 'is-wrong' : '',
            ].join(' ')}
            aria-pressed={selected === c}
            onClick={() => onSelect(c)}
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  )
}

function Correction({ ex, given }: { ex: CivicExercise; given: string | null }) {
  const ok = given === ex.answer
  return (
    <div className={`feedback ${ok ? 'ok' : 'ko'} civic-correction`} lang="fr">
      <h3>{ok ? STR.civic.correct : STR.civic.incorrect}</h3>
      {!ok && (
        <>
          <div className="muted">{STR.civic.rightAnswer}</div>
          <div className="correction">{ex.answer}</div>
        </>
      )}
      <p className="civic-explanation">{ex.explanation}</p>
      <a href={ex.further_reading} target="_blank" rel="noreferrer" className="civic-link">
        {STR.civic.furtherReading} ↗
      </a>
      <a className="report-link" href={reportHref(ex.id)}>
        {STR.report.item}
      </a>
    </div>
  )
}

/** Séance : question → correction expliquée → suivante ; chaque réponse alimente la répétition espacée. */
function Session({ items, onDone }: { items: CivicExercise[]; onDone: () => void }) {
  const { answerCivic } = useGame()
  const [index, setIndex] = useState(0)
  const [given, setGiven] = useState<string | null>(null)
  const [results, setResults] = useState<boolean[]>([])

  if (index >= items.length) {
    const missed = items.filter((_, i) => !results[i])
    return (
      <div className="screen civic">
        <h2 className="civic-title">{STR.civic.sessionDone}</h2>
        <p className="civic-score">
          {STR.civic.score} : <strong>{results.filter(Boolean).length}/{items.length}</strong>
        </p>
        {missed.length > 0 && (
          <>
            <h3 className="civic-subtitle">{STR.civic.toRework}</h3>
            <ul className="missed-list" lang="fr">
              {missed.map((e) => (
                <li key={e.id}>
                  <strong>{e.answer}</strong> <span>— {e.question}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        <button className="primary-btn" style={{ marginTop: 16 }} onClick={onDone}>
          {STR.civic.back}
        </button>
      </div>
    )
  }

  const ex = items[index]
  return (
    <div className="screen civic">
      <div className="lesson-header">
        <span className="phase">
          {STR.civic.session} · {index + 1}/{items.length}
        </span>
        <button className="quit" onClick={onDone}>
          ✕ {STR.lesson.quit}
        </button>
      </div>
      <Question
        key={ex.id}
        ex={ex}
        selected={given}
        disabled={given !== null}
        reveal={given !== null}
        onSelect={(c) => {
          setGiven(c)
          answerCivic(ex.id, c === ex.answer)
          setResults((r) => [...r, c === ex.answer])
        }}
      />
      {given !== null && (
        <>
          <Correction ex={ex} given={given} />
          <button
            className="primary-btn"
            style={{ marginTop: 12 }}
            onClick={() => {
              setGiven(null)
              setIndex(index + 1)
            }}
          >
            {index + 1 < items.length ? STR.civic.next : STR.civic.finish}
          </button>
        </>
      )}
    </div>
  )
}

/** Examen blanc : 40 questions, 45 min, pas de correction avant la fin, puis bilan par domaine. */
function Mock({ onDone }: { onDone: () => void }) {
  const { answerCivic, recordCivicMock } = useGame()
  const [{ questions, shortfalls }] = useState(() => buildMock(exercises, notions, domains))
  const [answers, setAnswers] = useState<(string | null)[]>(() => questions.map(() => null))
  const [index, setIndex] = useState(0)
  const [result, setResult] = useState<MockScore | null>(null)
  const startedAt = useRef(Date.now())
  const limitMs = exam.duration_minutes * 60_000
  const [left, setLeft] = useState(limitMs)

  function finish(final: (string | null)[]) {
    const score = scoreMock(questions, final, exam.pass_mark)
    questions.forEach((q, i) => answerCivic(q.id, final[i] === q.answer))
    recordCivicMock({
      date: Date.now(),
      correct: score.correct,
      total: score.total,
      passed: score.passed,
      durationMs: Date.now() - startedAt.current,
      byDomain: score.byDomain,
    })
    setResult(score)
  }

  useEffect(() => {
    if (result) return
    const t = setInterval(() => {
      const l = Math.max(0, limitMs - (Date.now() - startedAt.current))
      setLeft(l)
      if (l === 0) {
        clearInterval(t)
        finish(answers)
      }
    }, 1000)
    return () => clearInterval(t)
  })

  if (shortfalls.length > 0) {
    return (
      <div className="screen civic">
        <p className="civic-disclaimer">
          {STR.civic.incomplete} {shortfalls.map((s) => `${s.scope} (${s.kind} −${s.missing})`).join(', ')}
        </p>
        <button className="ghost-btn" onClick={onDone}>
          {STR.civic.back}
        </button>
      </div>
    )
  }

  if (result) {
    return (
      <div className="screen civic">
        <h2 className="civic-title">{STR.civic.mock}</h2>
        <p className="civic-score">
          <strong>
            {result.correct}/{result.total}
          </strong>{' '}
          · {result.passed ? STR.civic.pass : STR.civic.fail}
        </p>
        <p className="muted">{STR.civic.trainingOnly}</p>
        <h3 className="civic-subtitle">{STR.civic.byDomain}</h3>
        {domains.map((d) => {
          const r = result.byDomain[d.id]
          if (!r) return null
          return (
            <div key={d.id} className="rule-row">
              <div className="rule-head">
                <span>{domainLabel(d.id)}</span>
                <span>
                  {r.correct}/{r.total}
                </span>
              </div>
              <div className="civic-bar" aria-hidden>
                <span style={{ width: `${(100 * r.correct) / r.total}%` }} />
              </div>
            </div>
          )
        })}
        <h3 className="civic-subtitle">{STR.civic.corrections}</h3>
        {questions.map((q, i) =>
          answers[i] === q.answer ? null : (
            <div key={q.id} style={{ marginBottom: 12 }}>
              <div className="civic-domain-label" lang="fr">
                {q.question}
              </div>
              <Correction ex={q} given={answers[i]} />
            </div>
          ),
        )}
        <button className="primary-btn" style={{ marginTop: 16 }} onClick={onDone}>
          {STR.civic.back}
        </button>
      </div>
    )
  }

  const q = questions[index]
  const mm = Math.floor(left / 60_000)
  const ss = String(Math.floor((left % 60_000) / 1000)).padStart(2, '0')
  const select = (c: string) => setAnswers((a) => a.map((x, i) => (i === index ? c : x)))
  const last = index === questions.length - 1
  return (
    <div className="screen civic">
      <div className="lesson-header">
        <span className="phase">
          {STR.civic.mock} · {index + 1}/{questions.length}
        </span>
        <span className="civic-timer" aria-label={STR.civic.timeLeft}>
          {mm}:{ss}
        </span>
      </div>
      <Question key={q.id} ex={q} selected={answers[index]} onSelect={select} />
      <div className="lesson-nav">
        <button className="ghost-btn" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          ←
        </button>
        <button className="primary-btn" onClick={() => (last ? finish(answers) : setIndex(index + 1))}>
          {last ? STR.civic.finish : answers[index] ? STR.civic.next : STR.civic.skip}
        </button>
      </div>
    </div>
  )
}

function NotionDetail({
  id,
  onBack,
  onPractise,
}: {
  id: string
  onBack: () => void
  onPractise: (items: CivicExercise[]) => void
}) {
  const n = notionById[id]
  const pool = exercises.filter((e) => e.notion === id)
  return (
    <div className="screen civic">
      <button className="civic-back" onClick={onBack}>
        ← {STR.civic.back}
      </button>
      <div className="civic-domain-label">{domainLabel(n.domain)}</div>
      <h2 className="civic-title" lang="fr">
        {n.title}
      </h2>
      <p className="muted">
        {n.quota_knowledge} {STR.civic.inExam} · {pool.length} {STR.civic.exercisesAvailable}
      </p>
      <button
        className="primary-btn"
        style={{ margin: '12px 0' }}
        disabled={pool.length === 0}
        onClick={() => onPractise([...pool].sort(() => Math.random() - 0.5))}
      >
        {STR.civic.practiseNotion}
      </button>
      <h3 className="civic-subtitle">{STR.civic.knowledge}</h3>
      <div className="civic-knowledge" lang="fr">
        {n.knowledge.map((k) => (
          <div key={k.heading}>
            <h4>{k.heading}</h4>
            <ul>
              {k.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="muted">{STR.civic.knowledgeSource}</p>
      {n.further_reading && (
        <a href={n.further_reading} target="_blank" rel="noreferrer" className="civic-link">
          {STR.civic.furtherReading} ↗
        </a>
      )}
    </div>
  )
}

function OfficialList({ onBack }: { onBack: () => void }) {
  const src = sources.find((s) => s.id === 'SRC-QUESTIONS')
  return (
    <div className="screen civic">
      <button className="civic-back" onClick={onBack}>
        ← {STR.civic.back}
      </button>
      <h2 className="civic-title">{STR.civic.official}</h2>
      <p className="muted">{STR.civic.officialHint}</p>
      {src && (
        <a href={src.url} target="_blank" rel="noreferrer" className="civic-link">
          PDF · {src.organisation} · {src.version} ↗
        </a>
      )}
      {domains.map((d) => (
        <section key={d.id} className="shop-section">
          <h2>{domainLabel(d.id)}</h2>
          <ol className="civic-official" lang="fr">
            {officialQuestions
              .filter((q) => q.domain === d.id)
              .map((q) => (
                <li key={q.id}>
                  {q.text}{' '}
                  <span className="muted">
                    ({STR.civic.page} {q.page}
                    {q.extraction === 'manual_from_image' && ` · ${STR.civic.imageTranscription}`})
                  </span>
                </li>
              ))}
          </ol>
        </section>
      ))}
    </div>
  )
}

function SourcesList({ onBack }: { onBack: () => void }) {
  return (
    <div className="screen civic">
      <button className="civic-back" onClick={onBack}>
        ← {STR.civic.back}
      </button>
      <h2 className="civic-title">{STR.civic.sources}</h2>
      {sources.map((s) => (
        <div key={s.id} className="civic-source">
          <a href={s.url} target="_blank" rel="noreferrer">
            {s.title} ↗
          </a>
          <div className="muted">
            {s.organisation}
            {s.version && ` · ${s.version}`} ·{' '}
            <span className={`civic-acq ${s.acquisition}`}>
              {STR.civic.acquisition[s.acquisition]}
            </span>{' '}
            · {STR.civic.checked} {s.checked_at}
          </div>
          <div className="muted" lang="fr">
            {STR.civic.rights} : {s.rights}
          </div>
          {s.notes && (
            <div className="muted" lang="fr">
              {s.notes}
            </div>
          )}
          {s.sha256 && <code className="civic-hash">SHA-256 {s.sha256.slice(0, 16)}…</code>}
          <span className="sr-only">{acquisitionLevels[s.acquisition]}</span>
        </div>
      ))}
    </div>
  )
}

/** Onglet Progrès, partie civique : maîtrise par notion et historique des examens blancs. */
export function CivicProgress() {
  const { player } = useGame()
  const progress = player.civic?.items ?? {}
  const mocks = player.civic?.mocks ?? []
  return (
    <div>
      <section className="shop-section">
        <h2>{STR.progress.mocks}</h2>
        {mocks.length === 0 ? (
          <p className="muted">{STR.progress.noMock}</p>
        ) : (
          [...mocks].reverse().slice(0, 5).map((m) => (
            <div key={m.date} className="rule-row">
              <div className="rule-head">
                <span>{new Date(m.date).toLocaleDateString(UI_LANG)}</span>
                <span className={m.passed ? '' : 'weak'}>
                  {m.correct}/{m.total}
                </span>
              </div>
              <div className="civic-bar" aria-hidden>
                <span style={{ width: `${(100 * m.correct) / m.total}%` }} />
              </div>
            </div>
          ))
        )}
      </section>
      <section className="shop-section">
        <h2>{STR.progress.notions}</h2>
        {domains.map((d) => (
          <div key={d.id} className="civic-domain">
            <h3>{domainLabel(d.id)}</h3>
            {notions
              .filter((n) => n.domain === d.id)
              .map((n) => {
                const m = notionMastery(n.id, exercises, progress)
                return (
                  <div key={n.id} className="civic-notion">
                    <span className="civic-notion-title" lang="fr">
                      {n.title}
                    </span>
                    <span className="civic-notion-meta">
                      {m.pct} % · {m.seen}/{m.total} {STR.civic.seen}
                      {m.fragile > 0 && <span className="civic-fragile"> · {m.fragile} ✗</span>}
                    </span>
                    <span className="civic-bar" aria-hidden>
                      <span style={{ width: `${m.pct}%` }} />
                    </span>
                  </div>
                )
              })}
          </div>
        ))}
      </section>
    </div>
  )
}
