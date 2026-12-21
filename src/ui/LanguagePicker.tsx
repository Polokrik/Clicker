import { useState } from 'react'
import { packs } from '../content'
import { chooseMode } from '../mode'
import { Miner } from './components/Miner'

/** Ce que dit un locuteur de chaque langue source, dans sa propre langue. */
const I_SPEAK: Record<string, string> = {
  en: 'I speak English',
  fr: 'Je parle français',
  hi: 'मैं हिन्दी बोलता हूँ',
}

/** Pack du parcours citoyenneté : apprendre le français. */
function studyPackId(): string {
  return packs['en-fr'] ? 'en-fr' : (Object.values(packs).find((p) => p.targetLang === 'fr')?.id ?? Object.keys(packs)[0])
}

/**
 * Premier lancement, en deux temps et bilingue (l'interface n'a pas encore de
 * langue) : 1) le parcours — jeu ou préparation sérieuse à la citoyenneté ;
 * 2) pour le jeu, la langue (celle du navigateur en premier).
 */
export function LanguagePicker() {
  const [step, setStep] = useState<'path' | 'language'>('path')
  const browser = (typeof navigator !== 'undefined' ? navigator.language : 'en').slice(0, 2)
  const options = Object.values(packs).sort(
    (a, b) => Number(b.sourceLang === browser) - Number(a.sourceLang === browser),
  )

  if (step === 'path') {
    return (
      <div className="app">
        <div className="screen lang-picker">
          <h1 className="intro-title">Welcome · Bienvenue</h1>
          <p className="lang-title">What brings you here? · Qu’est-ce qui t’amène ?</p>
          <div className="lang-options">
            <button className="lang-option path-study" onClick={() => chooseMode('study', studyPackId())}>
              <span className="lang-pair">STUDY · ÉTUDE</span>
              <span className="lang-name">Prepare for French citizenship</span>
              <span className="lang-name-alt">Préparer la citoyenneté française</span>
              <span className="lang-sub">
                Structured French lessons and reviews, no game elements. Civic-knowledge module in preparation.
              </span>
            </button>
            <button className="lang-option" onClick={() => setStep('language')}>
              <span className="lang-pair">GAME · JEU</span>
              <span className="lang-name">Learn by playing</span>
              <span className="lang-name-alt">Apprendre en jouant</span>
              <span className="lang-sub">Word Forge: short game sessions, French ↔ English.</span>
            </button>
          </div>
          <p className="intro-note">You can switch later in Settings · Modifiable ensuite dans les réglages</p>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <div className="screen lang-picker">
        <Miner pose="idle" height={150} />
        <h1>Word Forge</h1>
        <p className="lang-title">Choose your language · Choisis ta langue</p>
        <div className="lang-options">
          {options.map((pack) => (
            <button key={pack.id} className="lang-option" onClick={() => chooseMode('game', pack.id)}>
              <span className="lang-pair">
                {pack.sourceLang.toUpperCase()} → {pack.targetLang.toUpperCase()}
              </span>
              <span className="lang-name">{pack.name}</span>
              <span className="lang-sub">{I_SPEAK[pack.sourceLang] ?? pack.sourceLang}</span>
            </button>
          ))}
        </div>
        <button className="ghost-btn" style={{ marginTop: 16 }} onClick={() => setStep('path')}>
          ← Back · Retour
        </button>
      </div>
    </div>
  )
}
