import { useEffect, useMemo, useState } from 'react'
import { useGame } from './store/gameStore'
import { passiveRate } from './engine/economy'
import { isDue } from './engine/scheduler'
import { STR, UI_LANG } from './i18n/strings'
import { Tutorial, tutorialSeen } from './ui/Tutorial'
import { LanguagePicker } from './ui/LanguagePicker'
import { appGoal, isStudy } from './mode'
import { activePackId, choosePack, needsLanguageChoice, packs } from './content'
import { TabIcon } from './ui/components/TabIcon'
import { ForgeScreen } from './ui/screens/ForgeScreen'
import { RackScreen } from './ui/screens/RackScreen'
import { VeinsScreen } from './ui/screens/VeinsScreen'
import { WorkshopScreen } from './ui/screens/WorkshopScreen'
import { LessonScreen } from './ui/screens/LessonScreen'
import { PlacementScreen } from './ui/screens/PlacementScreen'
import { CivicScreen } from './ui/screens/CivicScreen'
import { FrenchSessionScreen } from './ui/screens/FrenchSessionScreen'
import { ReadingScreen } from './ui/screens/ReadingScreen'
import { WritingScreen } from './ui/screens/WritingScreen'
import { OralScreen } from './ui/screens/OralScreen'
import { QuickRoundScreen } from './ui/screens/QuickRoundScreen'
import { ChallengeScreen, type ChallengeStart } from './ui/screens/ChallengeScreen'
import { challengeFromHash } from './engine/challenge'
import { WelcomeBackModal } from './ui/WelcomeBackModal'

type Tab = 'forge' | 'rack' | 'veins' | 'workshop' | 'civic'

/** En mode étude, des icônes neutres (révision, progrès, leçons, réglages). */
const STUDY_ICON: Record<Tab, string> = { forge: 'review', rack: 'progress', veins: 'lessons', workshop: 'workshop', civic: 'civic' }

/** Révisions, examen civique, progression (français / civique), leçons, réglages — dans les deux formats. */
const TABS: Tab[] = ['forge', 'civic', 'rack', 'veins', 'workshop']

export default function App() {
  const { loaded, init, player, lesson, tickPassive } = useGame()
  const [tab, setTab] = useState<Tab>(appGoal === 'civic' ? 'civic' : 'forge')
  const [civicFocus, setCivicFocus] = useState(false)
  // Lien de défi reçu (#c=…), uniquement si son pack existe.
  const [incoming] = useState(() => {
    const c = challengeFromHash(location.hash)
    return c && packs[c.pack] ? c : null
  })
  const [chooseLanguage] = useState(needsLanguageChoice)
  const [challenge, setChallenge] = useState<ChallengeStart | null>(
    incoming && incoming.pack === activePackId ? { mode: 'incoming', challenge: incoming } : null,
  )
  const [challengeDismissed, setChallengeDismissed] = useState(false)
  const [placementOpen, setPlacementOpen] = useState(false)
  const [quickOpen, setQuickOpen] = useState(false)
  const [dailyOpen, setDailyOpen] = useState(false)
  const [readingOpen, setReadingOpen] = useState(false)
  const [writingOpen, setWritingOpen] = useState(false)
  const [oralOpen, setOralOpen] = useState(false)
  const [tutorialOpen, setTutorialOpen] = useState(() => !tutorialSeen() && !incoming)

  useEffect(() => {
    void init()
  }, [init])

  // Revenu passif pendant que l'app est ouverte (tick 5 s).
  useEffect(() => {
    if (!loaded) return
    const interval = setInterval(() => tickPassive(5), 5_000)
    return () => clearInterval(interval)
  }, [loaded, tickPassive])

  const rate = useMemo(
    () => passiveRate(player.items, player.upgrades.anvil),
    [player.items, player.upgrades.anvil],
  )
  const dueCount = useMemo(
    () => Object.values(player.items).filter((i) => isDue(i)).length,
    [player.items],
  )

  // Premier lancement via un défi : on prend directement la langue du défi.
  if (chooseLanguage && incoming) {
    choosePack(incoming.pack)
    return null
  }
  if (chooseLanguage) return <LanguagePicker />

  function closeChallenge() {
    setChallenge(null)
    history.replaceState(null, '', location.pathname + location.search)
  }

  if (!loaded) {
    return (
      <div className="app">
        <div className="resting">
          <h2>{STR.appName}</h2>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="hud">
        <span className="hud-title">{STR.appName}</span>
        {!isStudy && <span>
          <span className="hud-sparks">
            ✦ {Math.floor(player.sparks).toLocaleString(UI_LANG)}
          </span>
          {rate > 0 && (
            <span className="hud-rate">
              +{rate.toFixed(1)}
              {STR.forge.perSec}
            </span>
          )}
        </span>}
      </header>

      {lesson ? (
        <LessonScreen />
      ) : challenge ? (
        <ChallengeScreen start={challenge} onClose={closeChallenge} />
      ) : oralOpen ? (
        <OralScreen onClose={() => setOralOpen(false)} />
      ) : writingOpen ? (
        <WritingScreen onClose={() => setWritingOpen(false)} />
      ) : readingOpen ? (
        <ReadingScreen onClose={() => setReadingOpen(false)} />
      ) : dailyOpen ? (
        <FrenchSessionScreen onClose={() => setDailyOpen(false)} />
      ) : quickOpen ? (
        <QuickRoundScreen onClose={() => setQuickOpen(false)} />
      ) : placementOpen ? (
        <PlacementScreen
          onClose={() => setPlacementOpen(false)}
          onStartDaily={() => {
            setPlacementOpen(false)
            setDailyOpen(true)
          }}
        />
      ) : (
        <>
          {tab === 'forge' && (
            <ForgeScreen
              onOpenVeins={() => setTab('veins')}
              onOpenPlacement={() => setPlacementOpen(true)}
              onOpenQuick={() => setQuickOpen(true)}
              onOpenDaily={() => setDailyOpen(true)}
            />
          )}
          {tab === 'civic' && <CivicScreen onFocus={setCivicFocus} />}
          {tab === 'rack' && <RackScreen />}
          {tab === 'veins' && <VeinsScreen onOpenReading={() => setReadingOpen(true)} onOpenWriting={() => setWritingOpen(true)} onOpenOral={() => setOralOpen(true)} />}
          {tab === 'workshop' && <WorkshopScreen
              onReplayTutorial={() => setTutorialOpen(true)}
              onOpenPlacement={() => setPlacementOpen(true)}
              onStartChallenge={(scope) => setChallenge({ mode: 'create', scope })}
              onOpenQuick={() => setQuickOpen(true)}
            />}
        </>
      )}

      {!lesson && !placementOpen && !challenge && !quickOpen && !dailyOpen && !readingOpen && !writingOpen && !oralOpen && !(tab === 'civic' && civicFocus) && (
        <nav className="tabbar">
          {TABS.map((id) => (
            <button
              key={id}
              className={tab === id ? 'active' : ''}
              onClick={() => setTab(id)}
            >
              <TabIcon name={isStudy ? STUDY_ICON[id] : id} />
              {id === 'civic' ? STR.civic.tab : STR.tabs[id]}
              {id === 'forge' && dueCount > 0 && <span className="badge">{dueCount}</span>}
            </button>
          ))}
        </nav>
      )}

      {incoming && incoming.pack !== activePackId && !challengeDismissed && (
        <div className="modal-backdrop" role="alertdialog" aria-modal="true">
          <div className="modal">
            <h2>{incoming.name}</h2>
            <p className="muted" style={{ marginBottom: 16 }}>
              {STR.challenge.mismatch} ({packs[incoming.pack].name})
            </p>
            <button className="primary-btn" onClick={() => choosePack(incoming.pack)}>
              {STR.challenge.switchTo}
            </button>
            <button className="ghost-btn" style={{ marginTop: 10 }} onClick={() => setChallengeDismissed(true)}>
              {STR.challenge.ignore}
            </button>
          </div>
        </div>
      )}

      {tutorialOpen ? (
        <Tutorial onClose={() => setTutorialOpen(false)} />
      ) : (
        <WelcomeBackModal />
      )}
    </div>
  )
}
