import { useState } from 'react'
import { useGame } from '../../store/gameStore'
import { STR } from '../../i18n/strings'
import { buildIcs, googleCalendarUrl, type Reminder } from '../../engine/reminder'
import { dayKey } from '../../engine/activity'

const TIME_KEY = 'forge-reminder-time'

function storedTime(): string {
  try {
    return localStorage.getItem(TIME_KEY) ?? '19:00'
  } catch {
    return '19:00'
  }
}

/** Date d'examen et rappel quotidien (par l'agenda du téléphone : l'app n'a pas de serveur). */
export function PlanScreen({ onClose }: { onClose: () => void }) {
  const { player, setExam } = useGame()
  const exam = player.exam
  const [kind, setKind] = useState(exam?.kind ?? 'civic')
  const [time, setTime] = useState(storedTime)

  const reminder: Reminder = {
    time,
    minutes: 12,
    title: STR.plan.eventTitle,
    description: STR.plan.eventBody,
    url: location.origin + location.pathname,
    until: exam && exam.date >= dayKey() ? exam.date : undefined,
  }

  function download() {
    const url = URL.createObjectURL(new Blob([buildIcs(reminder)], { type: 'text/calendar' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'rappel.ics'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="screen civic">
      <button className="civic-back" onClick={onClose}>
        ← {STR.plan.back}
      </button>
      <h2 className="civic-title">{STR.plan.title}</h2>
      <section className="shop-section">
        <h2>{STR.plan.kind}</h2>
        <div className="segmented three">
          {(['civic', 'french', 'interview'] as const).map((k) => (
            <button
              key={k}
              className={kind === k ? 'active' : ''}
              aria-pressed={kind === k}
              onClick={() => {
                setKind(k)
                if (exam) setExam({ ...exam, kind: k })
              }}
            >
              {STR.plan.kinds[k]}
            </button>
          ))}
        </div>
        <label className="settings-row">
          <span>{STR.plan.date}</span>
          <input
            type="date"
            className="type-input"
            min={dayKey()}
            value={exam?.date ?? ''}
            onChange={(e) => setExam(e.target.value ? { date: e.target.value, kind } : null)}
          />
        </label>
        {exam && (
          <button className="text-btn" onClick={() => setExam(null)}>
            {STR.plan.remove}
          </button>
        )}
      </section>
      <section className="shop-section">
        <h2>{STR.plan.reminder}</h2>
        <p className="muted">{STR.plan.reminderHint}</p>
        <label className="settings-row">
          <span>{STR.plan.time}</span>
          <input
            type="time"
            className="type-input"
            value={time}
            onChange={(e) => {
              if (!e.target.value) return
              setTime(e.target.value)
              try {
                localStorage.setItem(TIME_KEY, e.target.value)
              } catch {
                // sans stockage, l'heure est à ressaisir la prochaine fois
              }
            }}
          />
        </label>
        <div style={{ display: 'grid', gap: 10 }}>
          <a
            className="primary-btn link-btn"
            target="_blank"
            rel="noreferrer"
            href={googleCalendarUrl(reminder, Intl.DateTimeFormat().resolvedOptions().timeZone)}
          >
            {STR.plan.google}
          </a>
          <button className="ghost-btn" onClick={download}>
            {STR.plan.ics}
          </button>
        </div>
        {reminder.until && <p className="muted">{STR.plan.until}</p>}
      </section>
    </div>
  )
}
