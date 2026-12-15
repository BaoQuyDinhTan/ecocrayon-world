import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { World, type CameraInput, type CameraStatus } from '../engine/World'
import { CharacterPreview } from '../engine/player/CharacterPreview'
import { getPlayerPose, requestInteract, resetPlayerPose, SPAWN_PLAYER_POSE } from '../engine/player/pose'
import { HERO_FOOTPRINTS, WORLD_BOUNDS, ZONE_ANCHORS } from '../engine/worldLayout'
import { DEFAULT_CAMERA_SETTINGS } from '../game/cameraSettings'
import { COPY } from '../game/data/copy.vi'
import { activeSave } from '../game/practice'
import { applyActiveEvent, useActiveScene, useSession } from '../game/session'
import { useGame } from '../game/store'
import { entryFor, isUnlocked } from '../game/world'
import { hasTransientUserActivation } from '../lib/userActivation'
import { isWorldEnter } from '../lib/worldEnter'
import { Button } from '../ui/common/Button'
import { RewardFlight } from '../ui/common/RewardFlight'
import { NotebookIcon } from '../ui/common/NotebookIcon'
import { ControlsReminder } from '../ui/hud/ControlsReminder'
import { FactoryProgress } from '../ui/hud/FactoryProgress'
import { HudActions } from '../ui/hud/HudActions'
import { InteractPrompt } from '../ui/hud/InteractPrompt'
import { InventoryStrip } from '../ui/hud/InventoryStrip'
import { MiniMap } from '../ui/hud/MiniMap'
import { ObjectiveBar } from '../ui/hud/ObjectiveBar'
import { PlayerCard, StatsBar } from '../ui/hud/StatsBar'
import { TutorialSequence } from '../ui/hud/TutorialSequence'
import { AvatarSetup } from '../ui/screens/AvatarSetup'
import { DevPanel, isDevPanelAvailable } from '../ui/screens/DevPanel'
import { Title } from '../ui/screens/Title'
import { exitPracticeToWorld } from './practiceExit'

export type ScreenId = 'title' | 'avatar' | 'world'

// Keep the direct env comparison for dead-code elimination in the Vite build.
const WorldDevPanel = import.meta.env.VITE_TEST_HOOKS === '1' && isDevPanelAvailable(import.meta.env)
  ? DevPanel : null

const villageLayout = {
  bounds: WORLD_BOUNDS,
  landmarks: [
    { zone: 'plaza', ...ZONE_ANCHORS.plaza },
    ...(['school', 'garden', 'factory', 'studio', 'gallery'] as const)
      .map((zone) => ({ zone, ...HERO_FOOTPRINTS[zone] })),
  ],
} as const

function WorldMiniMap({ visible }: { visible: boolean }) {
  const lastSample = useRef(SPAWN_PLAYER_POSE)
  const [pose, setPose] = useState(SPAWN_PLAYER_POSE)

  // This bridge is keyed by world epoch, even while its map is hidden.
  // Clear the previous world's pose before seeding the visible marker.
  useLayoutEffect(resetPlayerPose, [])
  useLayoutEffect(() => {
    if (!visible) return

    function sample() {
      const next = getPlayerPose()
      const previous = lastSample.current
      if (next.x === previous.x && next.z === previous.z && next.yaw === previous.yaw) return
      lastSample.current = next
      setPose(next)
    }

    sample()
    const timer = window.setInterval(sample, 100)
    return () => window.clearInterval(timer)
  }, [visible])

  return visible ? <MiniMap layout={villageLayout} pose={pose} /> : null
}

// Both handlers consult the same claim: the tutorial never depends on
// the world listener running first and canceling the event.
function zoneClaimsEnter() {
  const session = useSession.getState()
  const { nearbyZone, nearbyGarden, panel, frameloop, mode } = session
  if (panel !== null || frameloop !== 'always') return false
  const save = activeSave(session, useGame.getState().state)
  if (save.world.sceneId !== 'village') return false
  // A garden action claims Enter in both quest and practice.
  if (nearbyGarden !== null) return true
  if (nearbyZone === null || mode !== 'quest') return false
  // A locked walk-in still records the same denial attempt as a locked door.
  return !isUnlocked(save, nearbyZone) || entryFor(nearbyZone) !== 'walk'
}

function WorldScreen() {
  const frameloop = useSession((session) => session.frameloop)
  const worldEpoch = useSession((session) => session.worldEpoch)
  const mode = useSession((session) => session.mode)
  const panelOpen = useSession((session) => session.panel !== null)
  const activeScene = useActiveScene()
  const chapter = useGame((store) => store.state.quest.chapter)
  const [tutorialDoneForEpoch, setTutorialDoneForEpoch] = useState<number | null>(null)
  const mapVisible = useSession((session) => session.mapVisible)
  const cameraMode = useGame((store) => (store.state.settings.camera ?? DEFAULT_CAMERA_SETTINGS).mode)
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>('idle')
  const cameraInput = useRef<CameraInput | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const tutorialOpen = chapter === 'intro' && tutorialDoneForEpoch !== worldEpoch
  const pendingLookEntry = useRef(false)
  const entryCaptureQueued = useRef(false)
  const lookEntryState = useRef({ cameraMode, tutorialOpen })
  lookEntryState.current = { cameraMode, tutorialOpen }

  const runEntryCapture = () => {
    if (!pendingLookEntry.current || cameraInput.current === null) return
    const state = lookEntryState.current
    pendingLookEntry.current = false
    if (state.cameraMode !== 'free-look' || state.tutorialOpen) return
    if (!hasTransientUserActivation()) return
    cameraInput.current.request()
  }

  // Defer by one microtask so React StrictMode's setup/cleanup/setup replay
  // and R3F's canvas-input bind settle before the single capture attempt.
  const scheduleEntryCapture = () => {
    if (entryCaptureQueued.current) return
    entryCaptureQueued.current = true
    queueMicrotask(() => {
      entryCaptureQueued.current = false
      runEntryCapture()
    })
  }

  useEffect(() => {
    heading.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (isWorldEnter(event) && zoneClaimsEnter()) {
        event.preventDefault()
        requestInteract()
        return
      }
      if (event.defaultPrevented || event.repeat || event.key !== 'Escape') return
      const session = useSession.getState()
      event.preventDefault()
      if (session.panel !== null) session.closePanel()
      else if (session.frameloop === 'always') {
        // A release we initiated is enough; a release the browser just made
        // (pointerlockchange before this keydown) must not also open Pause.
        if (cameraInput.current?.release()) return
        if (cameraInput.current?.consumeNativeUnlock?.()) return
        session.openPanel('pause')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // One trusted Title/Continue/Avatar gesture arms capture. Try once as soon
  // as the canvas is ready only if the entry activation is still live; if the
  // onboarding tutorial or browser policy blocks it, the visible single-click
  // capture control takes over without retrying in a loop.
  useEffect(() => {
    const armed = useSession.getState().consumeLookEntry()
    if (!armed || cameraMode !== 'free-look' || tutorialOpen) return
    pendingLookEntry.current = true
    // The deferred attempt runs once after effects settle when input is bound;
    // otherwise onCameraReady schedules the same one-shot attempt later.
    scheduleEntryCapture()
  }, [worldEpoch, cameraMode, tutorialOpen])

  return (
    <main className="world-screen" aria-labelledby="world-heading">
      <div className="world-scene">
        <World
          key={worldEpoch}
          frameloop={frameloop}
          cameraInputRef={cameraInput}
          onCameraStatus={setCameraStatus}
          onCameraReady={scheduleEntryCapture}
        />
      </div>
      <h1 id="world-heading" className="hud-chip hud-location" tabIndex={-1} ref={heading}>
        {activeScene === 'factory' ? COPY['hud.factory'] : COPY['hud.plaza']}
      </h1>
      <PlayerCard />
      <div className="hud-pocket">
        <div className="hud-chip hud-rewards">
          <StatsBar />
          <InventoryStrip className="hud-inventory inventory-strip" />
        </div>
        <HudActions mapVisible={mapVisible} onToggleMap={() => useSession.getState().toggleMap()} />
      </div>
      <WorldMiniMap key={`map-${worldEpoch}`} visible={mapVisible && activeScene === 'village'} />
      <FactoryProgress />
      <div className="hud-lower">
        <InteractPrompt />
        <ObjectiveBar />
        {mode === 'practice' && !panelOpen && (
          <Button className="hud-practice-exit" variant="plain" onClick={exitPracticeToWorld}>
            <NotebookIcon name="arrow" />{COPY['practice.exit']}
          </Button>
        )}
        <ControlsReminder freeLook={cameraMode === 'free-look'} cameraStatus={cameraStatus} onCapture={() => {
          cameraInput.current?.request()
          heading.current?.focus()
        }} />
      </div>
      {tutorialOpen && (
        <TutorialSequence key={worldEpoch} zoneClaimsEnter={zoneClaimsEnter} onComplete={() => {
          applyActiveEvent({ type: 'TUTORIAL_DONE' })
          setTutorialDoneForEpoch(worldEpoch)
          heading.current?.focus()
          // The final tutorial button is the first play-focused trusted
          // gesture, so free-look capture can begin here.
          if (cameraMode === 'free-look') cameraInput.current?.request()
        }} />
      )}
      <RewardFlight />
      {WorldDevPanel && <WorldDevPanel />}
    </main>
  )
}

export function Screens() {
  const [screen, setScreen] = useState<ScreenId>('title')
  const hasProfile = useGame((store) => Boolean(store.state.player.name.trim()))
  const restartRequested = useSession((session) => session.restartRequested)

  const armLookEntry = () => useSession.getState().armLookEntry()

  if (restartRequested) {
    return (
      <AvatarSetup
        renderPreview={(preset) => <CharacterPreview preset={preset} />}
        onBack={() => {
          useSession.getState().clearRestartRequest()
          setScreen('title')
        }}
        onReady={() => {
          armLookEntry()
          setScreen('world')
        }}
      />
    )
  }

  switch (screen) {
    case 'title':
      return (
        <Title
          hasProfile={hasProfile}
          onPlay={() => {
            armLookEntry()
            setScreen(hasProfile ? 'world' : 'avatar')
          }}
          onNewGame={() => {
            armLookEntry()
            setScreen('avatar')
          }}
        />
      )
    case 'avatar':
      return (
        <AvatarSetup
          renderPreview={(preset) => <CharacterPreview preset={preset} />}
          onBack={() => setScreen('title')}
          onReady={() => {
            armLookEntry()
            setScreen('world')
          }}
        />
      )
    case 'world':
      return <WorldScreen />
  }
}
