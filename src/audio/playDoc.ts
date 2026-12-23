import type { ListeningDoc } from '../oral'

/**
 * Lecture d'un document : le MP3 s'il existe, sinon la voix du téléphone, segment par
 * segment, en changeant de voix française quand l'interlocuteur change (si l'appareil en a plusieurs).
 */
export function playDoc(doc: ListeningDoc, onEnd: () => void): () => void {
  if (doc.audio) {
    const a = new Audio(`${import.meta.env.BASE_URL}${doc.audio}`)
    a.onended = onEnd
    void a.play().catch(() => undefined)
    return () => a.pause()
  }
  if (typeof speechSynthesis === 'undefined') {
    onEnd()
    return () => undefined
  }
  // Garde-fou : certains appareils ne signalent jamais la fin de la lecture.
  let ended = false
  const finish = () => {
    if (!ended) {
      ended = true
      onEnd()
    }
  }
  const chars = doc.segments.reduce((n, s) => n + s.text.length, 0)
  const guard = setTimeout(finish, (chars / 12) * 1000 + 3000)
  const fr = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('fr'))
  const roles = [...new Set(doc.segments.map((s) => s.voice))]
  speechSynthesis.cancel()
  doc.segments.forEach((s, i) => {
    const u = new SpeechSynthesisUtterance(s.text)
    u.lang = 'fr-FR'
    if (fr.length > 0) u.voice = fr[roles.indexOf(s.voice) % fr.length]
    u.rate = 0.95
    if (i === doc.segments.length - 1) u.onend = finish
    speechSynthesis.speak(u)
  })
  return () => {
    clearTimeout(guard)
    speechSynthesis.cancel()
  }
}
