/**
 * Rappel quotidien sans serveur : l'app ne peut pas envoyer de notification quand elle est
 * fermée, l'agenda du téléphone si. On lui donne un évènement qui se répète chaque jour.
 */
export interface Reminder {
  /** Heure locale HH:MM. */
  time: string
  minutes: number
  title: string
  description: string
  url: string
  /** Dernier jour utile, AAAA-MM-JJ (date d'examen) ; sans date, le rappel est sans fin. */
  until?: string
}

const pad = (n: number) => String(n).padStart(2, '0')
const localStamp = (d: Date) =>
  `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`

/** Prochaine occurrence de l'heure choisie. */
function firstDay(time: string, now: Date): Date {
  const [h, m] = time.split(':').map(Number)
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m)
  if (d <= now) d.setDate(d.getDate() + 1)
  return d
}

const rrule = (until?: string) => `FREQ=DAILY${until ? `;UNTIL=${until.replaceAll('-', '')}T235959` : ''}`
const escapeText = (s: string) => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n')

/** RFC 5545 : une ligne ne dépasse pas 75 octets, la suite commence par une espace. */
function fold(line: string): string {
  const enc = new TextEncoder()
  const out: string[] = []
  let cur = ''
  let size = 0
  for (const ch of line) {
    const n = enc.encode(ch).length
    if (size + n > 73) {
      out.push(cur)
      cur = ''
      size = 0
    }
    cur += ch
    size += n
  }
  return [...out, cur].join('\r\n ')
}

export function buildIcs(r: Reminder, now: Date = new Date()): string {
  const start = firstDay(r.time, now)
  const end = new Date(start.getTime() + r.minutes * 60_000)
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Word Forge//Rappel//FR',
    'BEGIN:VEVENT',
    `UID:${start.getTime()}-rappel@word-forge`,
    `DTSTAMP:${now.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART:${localStamp(start)}`,
    `DTEND:${localStamp(end)}`,
    `RRULE:${rrule(r.until)}`,
    `SUMMARY:${escapeText(r.title)}`,
    `DESCRIPTION:${escapeText(`${r.description}\n${r.url}`)}`,
    `URL:${r.url}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(r.title)}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return lines.map(fold).join('\r\n') + '\r\n'
}

export function googleCalendarUrl(r: Reminder, timeZone: string, now: Date = new Date()): string {
  const start = firstDay(r.time, now)
  const end = new Date(start.getTime() + r.minutes * 60_000)
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: r.title,
    details: `${r.description}\n${r.url}`,
    dates: `${localStamp(start)}/${localStamp(end)}`,
    ctz: timeZone,
    recur: `RRULE:${rrule(r.until)}`,
  })
  return `https://calendar.google.com/calendar/render?${q}`
}
