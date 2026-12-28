import { FailuresDialog, FullscreenDialog, MaterialGameSounds, MaterialHeader, MaterialLoadingScreen, Menu, useGame } from '@gamepark/react-game'
import { MaterialGame } from '@gamepark/rules-api'
import { useCallback, useEffect, useState } from 'react'
import { AbilitiesChoice } from './abilities/AbilitiesChoice'
import { AbilitiesDialogContext } from './abilities/AbilitiesDialogContext'
import { getExtensionBoxes } from './extensionBoxes'
import { GameDisplay } from './GameDisplay'
import { Headers } from './headers/Headers'
import { FlightIntro } from './intro/FlightIntro'

/** The table is shown even when an image cannot be loaded: in milliseconds */
const maxLoadingTime = 30000

export function App() {
  const game = useGame<MaterialGame>()
  const [isJustDisplayed, setJustDisplayed] = useState(true)
  const [isImagesLoading, setImagesLoading] = useState(true)
  // Kept: a new one at each render would render all the images again
  const onImagesLoad = useCallback(() => setImagesLoading(false), [])
  const [isOpen, setIsOpen] = useState(false)
  useEffect(() => {
    const timeouts = [
      setTimeout(() => setJustDisplayed(false), process.env.NODE_ENV === 'development' ? 0 : 2000),
      setTimeout(() => setImagesLoading(false), maxLoadingTime)
    ]
    return () => timeouts.forEach(clearTimeout)
  }, [])
  const loading = !game || isJustDisplayed || isImagesLoading
  return (
    <AbilitiesDialogContext value={{ isOpen, setIsOpen }}>
      {!!game && <GameDisplay />}
      {!loading && (
        <FlightIntro>
          <AbilitiesChoice />
        </FlightIntro>
      )}
      <MaterialLoadingScreen extensionBoxes={getExtensionBoxes(game)} display={loading} onImagesLoad={onImagesLoad} />
      <MaterialHeader rulesStepsHeaders={Headers} loading={loading} />
      <MaterialGameSounds />
      <Menu />
      <FailuresDialog />
      <FullscreenDialog />
    </AbilitiesDialogContext>
  )
}
