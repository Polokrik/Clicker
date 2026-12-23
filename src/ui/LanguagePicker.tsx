import { useState } from 'react'
import { packs } from '../content'
import { chooseMode, rememberUiLang, type Goal } from '../mode'

/** Pack « apprendre le français » : ses explications existent en anglais et en français. */
function frenchPackId(): string {
  return packs['en-fr'] ? 'en-fr' : (Object.values(packs).find((p) => p.targetLang === 'fr')?.id ?? Object.keys(packs)[0])
}

/**
 * Textes de l'accueil : ici l'interface n'a pas encore de langue, STR ne sert donc pas.
 * Une seule langue à la fois, que l'on change d'un geste.
 */
const TEXT = {
  fr: {
    other: 'English',
    goalTitle: 'Que voulez-vous préparer ?',
    goalNote: 'Les deux restent disponibles ensuite.',
    french: { name: 'Le français', sub: 'Lire, écouter, écrire et parler, jusqu’au niveau B2.' },
    civic: { name: 'L’examen civique', sub: 'Les 14 notions officielles et des examens blancs de 40 questions.' },
    formatTitle: 'Quel format ?',
    formatNote: 'Vous pourrez changer dans les réglages.',
    study: { name: 'Normal', sub: 'Simple et calme. Une séance par jour.' },
    game: { name: 'Jeu', sub: 'Le même contenu, avec une mascotte, des points et des défis.' },
    back: 'Retour',
  },
  en: {
    other: 'Français',
    goalTitle: 'What do you want to prepare?',
    goalNote: 'Both stay available afterwards.',
    french: { name: 'French', sub: 'Reading, listening, writing and speaking, up to level B2.' },
    civic: { name: 'The civic exam', sub: 'The 14 official notions and 40-question mock exams.' },
    formatTitle: 'Which format?',
    formatNote: 'You can change it in Settings.',
    study: { name: 'Standard', sub: 'Simple and calm. One session a day.' },
    game: { name: 'Game', sub: 'The same content, with a mascot, points and challenges.' },
    back: 'Back',
  },
}
type Lang = keyof typeof TEXT

/** Téléphone en anglais → anglais ; sinon français, la langue que tout le monde apprend ici. */
function guessLang(): Lang {
  return typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('en') ? 'en' : 'fr'
}

/** Premier lancement, en deux questions : l'objectif, puis le format. Tout se change dans les réglages. */
export function LanguagePicker() {
  const [lang, setLang] = useState<Lang>(guessLang)
  const [goal, setGoal] = useState<Goal | null>(null)
  const t = TEXT[lang]

  function start(mode: 'study' | 'game') {
    rememberUiLang(lang)
    chooseMode(mode, frenchPackId(), goal ?? 'french')
  }
  const option = (o: { name: string; sub: string }, onClick: () => void) => (
    <button key={o.name} className="lang-option path-study" onClick={onClick}>
      <span className="lang-name">{o.name}</span>
      <span className="lang-sub">{o.sub}</span>
    </button>
  )

  return (
    <div className="app" lang={lang}>
      <div className="screen lang-picker">
        <button className="lang-toggle" lang={lang === 'fr' ? 'en' : 'fr'} onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}>
          {t.other}
        </button>
        {!goal ? (
          <>
            <h1 className="intro-title">{t.goalTitle}</h1>
            <div className="lang-options">
              {option(t.french, () => setGoal('french'))}
              {option(t.civic, () => setGoal('civic'))}
            </div>
            <p className="intro-note">{t.goalNote}</p>
            {packs['fr-en'] && (
              <button
                className="intro-other"
                lang="fr"
                onClick={() => {
                  rememberUiLang('fr')
                  chooseMode('game', 'fr-en', 'french')
                }}
              >
                Je parle français et je veux apprendre l’anglais (jeu Word Forge)
              </button>
            )}
          </>
        ) : (
          <>
            <h1 className="intro-title">{t.formatTitle}</h1>
            <div className="lang-options">
              {option(t.study, () => start('study'))}
              {option(t.game, () => start('game'))}
            </div>
            <p className="intro-note">{t.formatNote}</p>
            <button className="text-btn" onClick={() => setGoal(null)}>
              ← {t.back}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
