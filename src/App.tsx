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
import { TodayScreen } from './ui/screens/TodayScreen'
import { PlanScreen } from './ui/screens/PlanScreen'
import { InterviewScreen } from './ui/screens/InterviewScreen'
import type { RunKey } from './ui/components/RunControls'
import type { ReadinessId } from './engine/readiness'
import { ReadingScreen } from './ui/screens/ReadingScreen'
import { WritingScreen } from './ui/screens/WritingScreen'
import { OralScreen } from './ui/screens/OralScreen'
import { QuickRoundScreen } from './ui/screens/QuickRoundScreen'
import { ChallengeScreen, type ChallengeStart } from './ui/screens/ChallengeScreen'
import { challengeFromHash } from './engine/challenge'
import { WelcomeBackModal } from './ui/WelcomeBackModal'

type Tab = 'forge' | 'rack' | 'veins' | 'workshop' | 'civic'

/** En mode étude, des icônes neutres (jour, progrès, leçons, réglages). */
const STUDY_ICON: Record<Tab, string> = { forge: 'today', rack: 'progress', veins: 'lessons', workshop: 'workshop', civic: 'civic' }

/** Aujourd'hui (ou la forge), examen civique, progression (français / civique), leçons, réglages — dans les deux formats. */
/** Écrans ouverts par-dessus les onglets. */
type Overlay = 'today' | 'review' | 'reading' | 'listening' | 'writing' | 'speaking' | 'interview' | 'placement' | 'placement-result' | 'quick' | 'plan'

const TABS: Tab[] = ['forge', 'civic', 'rack', 'veins', 'workshop']

export default function App() {
  const { loaded, init, player, lesson, tickPassive } = useGame()
  const [tab, setTab] = useState<Tab>(!isStudy && appGoal === 'civic' ? 'civic' : 'forge')
  const [overlay, setOverlay] = useState<Overlay | null>(null)
  /** Une épreuve ou une séance occupe tout l'écran : la barre d'onglets disparaît. */
  const [focused, setFocused] = useState(false)
  /** Épreuve à ouvrir directement : en pause, nouvelle, ou à refaire à l'identique (`preset`). */
  const [resume, setResume] = useState<{ key: RunKey; preset?: string[] } | null>(null)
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

  const close = () => {
    setOverlay(null)
    setResume(null)
  }
  function openRun(key: RunKey, preset?: string[]) {
    setResume({ key, preset })
    if (key === 'mock') setTab('civic')
    else setOverlay(key === 'listening' ? 'listening' : 'reading')
  }
  function openSkill(id: ReadinessId) {
    if (id === 'civic') setTab('civic')
    else setOverlay(id)
  }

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
      ) : overlay === 'today' ? (
        <TodayScreen onFocus={setFocused} onOpenPlacement={() => setOverlay('placement')} onOpenPlan={() => setOverlay('plan')} onOpenRun={openRun} onClose={close} />
      ) : overlay === 'review' ? (
        <ForgeScreen onClose={close} onOpenVeins={() => (close(), setTab('veins'))} onOpenPlacement={() => setOverlay('placement')} onOpenQuick={() => setOverlay('quick')} onOpenDaily={() => setOverlay('today')} />
      ) : overlay === 'listening' || overlay === 'speaking' ? (
        <OralScreen key={overlay} part={overlay} openTest={resume?.key === 'listening'} preset={resume?.preset} onClose={close} />
      ) : overlay === 'writing' ? (
        <WritingScreen onClose={close} />
      ) : overlay === 'interview' ? (
        <InterviewScreen onClose={close} />
      ) : overlay === 'plan' ? (
        <PlanScreen onClose={close} />
      ) : overlay === 'reading' ? (
        <ReadingScreen openTest={resume?.key} preset={resume?.preset} onClose={close} />
      ) : overlay === 'quick' ? (
        <QuickRoundScreen onClose={close} />
      ) : overlay === 'placement' || overlay === 'placement-result' ? (
        <PlacementScreen key={overlay} showResult={overlay === 'placement-result'} onClose={close} onStartDaily={() => (isStudy ? (close(), setTab('forge')) : setOverlay('today'))} />
      ) : (
        <>
          {tab === 'forge' &&
            (isStudy ? (
              <TodayScreen onFocus={setFocused} onOpenPlacement={() => setOverlay('placement')} onOpenPlan={() => setOverlay('plan')} onOpenRun={openRun} />
            ) : (
              <ForgeScreen
                onOpenVeins={() => setTab('veins')}
                onOpenPlacement={() => setOverlay('placement')}
                onOpenQuick={() => setOverlay('quick')}
                onOpenDaily={() => setOverlay('today')}
              />
            ))}
          {tab === 'civic' && <CivicScreen onFocus={setFocused} openMock={resume?.key === 'mock'} preset={resume?.preset} />}
          {tab === 'rack' && <RackScreen onOpen={openSkill} onOpenRun={openRun} onOpenPlacement={(result) => setOverlay(result ? 'placement-result' : 'placement')} />}
          {tab === 'veins' && <VeinsScreen onOpen={setOverlay} dueCount={dueCount} />}
          {tab === 'workshop' && (
            <WorkshopScreen
              onReplayTutorial={() => setTutorialOpen(true)}
              onOpenPlacement={() => setOverlay('placement')}
              onStartChallenge={(scope) => setChallenge({ mode: 'create', scope })}
              onOpenQuick={() => setOverlay('quick')}
              onOpenPlan={() => setOverlay('plan')}
            />
          )}
        </>
      )}

      {!lesson && !challenge && !overlay && !focused && (
        <nav className="tabbar">
          {TABS.map((id) => (
            <button
              key={id}
              className={tab === id ? 'active' : ''}
              onClick={() => {
                setResume(null)
                setTab(id)
              }}
            >
              <TabIcon name={isStudy ? STUDY_ICON[id] : id} />
              {id === 'civic' ? STR.civic.tab : STR.tabs[id]}
              {!isStudy && id === 'forge' && dueCount > 0 && <span className="badge">{dueCount}</span>}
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
        !isStudy && <WelcomeBackModal />
      )}
    </div>
  )
}
