import { useCallback, useEffect, useRef, useState } from 'react'

/** Enregistrement de la voix, gardé en mémoire le temps de se réécouter : rien n'est envoyé ni conservé. */
export function useRecorder(onStop: () => void) {
  const [recording, setRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [micError, setMicError] = useState(false)
  const recorder = useRef<MediaRecorder | null>(null)
  const done = useRef(onStop)
  useEffect(() => {
    done.current = onStop
  })

  useEffect(
    () => () => {
      const r = recorder.current
      if (!r) return
      // L'écran est quitté : on libère le micro sans déclencher la suite.
      r.onstop = null
      r.stream.getTracks().forEach((t) => t.stop())
    },
    [],
  )
  useEffect(() => () => void (audioUrl && URL.revokeObjectURL(audioUrl)), [audioUrl])

  const start = useCallback(async (): Promise<boolean> => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const r = new MediaRecorder(stream)
      const chunks: Blob[] = []
      r.ondataavailable = (e) => chunks.push(e.data)
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        setAudioUrl(URL.createObjectURL(new Blob(chunks, { type: r.mimeType })))
        setRecording(false)
        done.current()
      }
      r.start()
      recorder.current = r
      setMicError(false)
      setRecording(true)
      return true
    } catch {
      setMicError(true)
      return false
    }
  }, [])

  const stop = useCallback(() => {
    if (recorder.current?.state === 'recording') recorder.current.stop()
  }, [])

  const clear = useCallback(() => setAudioUrl(null), [])
  return { recording, audioUrl, micError, start, stop, clear }
}
