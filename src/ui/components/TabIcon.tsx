/** Icônes d'onglets : un seul jeu de traits, même épaisseur, héritent de la couleur. */
const PATHS: Record<string, string> = {
  // flamme
  forge: 'M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.2 1 2 2 2 0-3-1-5 1-8z',
  // barres empilées = lingots au râtelier
  rack: 'M4 8h16M4 12h16M4 16h16M7 8v8M17 8v8',
  // pioche
  veins: 'M5 6c4-3 10-3 14 0M12 5v15M9.5 20h5',
  // curseurs de réglage
  workshop: 'M5 7h14M5 12h14M5 17h14M9 5v4M15 10v4M8 15v4',
  // parcours étude : flèches de révision, barres de progrès, livre ouvert
  review: 'M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4',
  progress: 'M5 20v-8M12 20V6M19 20v-11',
  // fronton : institutions
  civic: 'M4 20h16M6 17v-6M10 17v-6M14 17v-6M18 17v-6M3 10l9-6 9 6z',
  lessons: 'M12 6.5C10.5 5 8 4.5 4 5v13c4-.5 6.5 0 8 1.5 1.5-1.5 4-2 8-1.5V5c-4-.5-6.5 0-8 1.5zM12 6.5v13',
}

export function TabIcon({ name }: { name: string }) {
  return (
    <svg
      className="tab-icon"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
