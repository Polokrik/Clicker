/** Empreinte stable d'une chaîne (FNV-1a) : sert à mélanger toujours de la même façon. */
function hash(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193)
  // Dernier mélange : sans lui, deux chaînes voisines restent dans un ordre prévisible.
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b)
  return (h ^ (h >>> 13)) >>> 0
}

/**
 * Mélange reproductible : même graine, même ordre. Les propositions d'une question ne
 * bougent donc pas quand on y revient, ni quand on reprend une épreuve interrompue.
 */
export function seededOrder(items: readonly string[], seed: number | string): string[] {
  return items
    .map((x) => ({ x, h: hash(`${seed}|${x}`) }))
    .sort((a, b) => a.h - b.h || (a.x < b.x ? -1 : 1))
    .map(({ x }) => x)
}
