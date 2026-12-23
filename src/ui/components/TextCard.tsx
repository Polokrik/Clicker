import type { ReadingText } from '../../reading'

/** Texte avec le passage justificatif surligné (après correction). */
export function TextCard({ text, highlight }: { text: ReadingText; highlight?: string }) {
  const parts = highlight && text.body.includes(highlight) ? text.body.split(highlight) : [text.body]
  return (
    <article className="reading-text" lang="fr">
      <div className="reading-kind">
        {text.kind} · {text.level}
      </div>
      <h3>{text.title}</h3>
      <p>
        {parts.map((p, i) => (
          <span key={i}>
            {p}
            {i < parts.length - 1 && <mark>{highlight}</mark>}
          </span>
        ))}
      </p>
    </article>
  )
}
