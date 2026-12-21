import { useState } from 'react'
import { packs } from '../content'
import { chooseMode, type Goal } from '../mode'

/** Pack « apprendre le français » (interface en anglais pour l'instant). */
function frenchPackId(): string {
  return packs['en-fr'] ? 'en-fr' : (Object.values(packs).find((p) => p.targetLang === 'fr')?.id ?? Object.keys(packs)[0])
}

/**
 * Premier lancement, bilingue (l'interface n'a pas encore de langue), en deux
 * questions : 1) l'objectif — apprendre le français ou préparer l'examen civique ;
 * 2) le format — normal (sobre) ou jeu. Les deux restent modifiables dans les réglages.
 */
export function LanguagePicker() {
  const [goal, setGoal] = useState<Goal | null>(null)

  if (!goal) {
    return (
      <div className="app">
        <div className="screen lang-picker">
          <h1 className="intro-title">Bienvenue · Welcome</h1>
          <p className="lang-title">Naturalisation française : que voulez-vous préparer ?<br />French citizenship: what do you want to prepare?</p>
          <div className="lang-options">
            <button className="lang-option path-study" onClick={() => setGoal('french')}>
              <span className="lang-pair">1 · FRANÇAIS · FRENCH</span>
              <span className="lang-name">Apprendre le français</span>
              <span className="lang-name-alt">Learn French</span>
              <span className="lang-sub">Test de niveau, puis leçons et révisions jusqu’au niveau de l’examen. · Level test, then lessons and reviews up to exam level.</span>
            </button>
            <button className="lang-option path-study" onClick={() => setGoal('civic')}>
              <span className="lang-pair">2 · EXAMEN CIVIQUE · CIVIC EXAM</span>
              <span className="lang-name">Préparer l’examen civique</span>
              <span className="lang-name-alt">Prepare the civic exam</span>
              <span className="lang-sub">Les 14 notions officielles, séances du jour et examens blancs de 40 questions. · The 14 official notions, daily sessions and 40-question mock exams.</span>
            </button>
          </div>
          <p className="intro-note">Les deux restent accessibles ensuite · Both stay available afterwards</p>
          {packs['fr-en'] && (
            <button className="intro-other" onClick={() => chooseMode('game', 'fr-en', 'french')}>
              Je parle français et je veux apprendre l’anglais (jeu Word Forge)
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <div className="screen lang-picker">
        <h1 className="intro-title">Quel format ? · Which format?</h1>
        <div className="lang-options">
          <button className="lang-option path-study" onClick={() => chooseMode('study', frenchPackId(), goal)}>
            <span className="lang-pair">NORMAL · STANDARD</span>
            <span className="lang-name">Format normal</span>
            <span className="lang-name-alt">Standard format</span>
            <span className="lang-sub">Sobre, sans éléments de jeu. · Plain, no game elements.</span>
          </button>
          <button className="lang-option" onClick={() => chooseMode('game', frenchPackId(), goal)}>
            <span className="lang-pair">JEU · GAME</span>
            <span className="lang-name">Format jeu</span>
            <span className="lang-name-alt">Game format</span>
            <span className="lang-sub">Le même contenu, avec une mascotte, des récompenses et des défis. · Same content, with a mascot, rewards and challenges.</span>
          </button>
        </div>
        <p className="intro-note">Modifiable dans les réglages · You can change it in Settings</p>
        <button className="ghost-btn" style={{ marginTop: 12 }} onClick={() => setGoal(null)}>
          ← Retour · Back
        </button>
      </div>
    </div>
  )
}
