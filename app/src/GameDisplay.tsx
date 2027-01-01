import { css } from '@emotion/react'
import { DevToolsHub, GameTable, GameTableNavigation } from '@gamepark/react-game'
import { Clock } from './clock/Clock'
import { TestStates } from './dev/TestStates'
import { useFlight } from './help/useFlight'
import { getTable } from './locators/ModuleLayout'
import { LiveLog } from './logs/LiveLog'
import { PlayerPanels } from './panels/PlayerPanels'
import { usePortraitLayout } from './portrait/usePortraitLayout'
import { usePortraitTable } from './portrait/usePortraitTable'
import { useShortScreen } from './views/shortScreen'
import { useNoNativeZoom } from './views/useNoNativeZoom'

/** The corners at the top belong to the players */
const navigationCss = css`
  top: auto;
  right: 1em;
  bottom: 1em;
  left: auto;
`

const margin = { top: 7, left: 0, right: 0, bottom: 0 }

export function GameDisplay() {
  const isPortrait = usePortraitLayout() !== undefined
  useNoNativeZoom()
  useShortScreen()
  return (
    <GameTable {...getTable(useFlight())} margin={margin} portrait={usePortraitTable()}>
      {/* Two fingers zoom the table on a phone, and there is no room left for buttons */}
      {!isPortrait && <GameTableNavigation css={navigationCss} />}
      <PlayerPanels />
      <Clock />
      <LiveLog />
      {process.env.NODE_ENV === 'development' && (
        <DevToolsHub fabBottom="calc(5em)">
          <TestStates />
        </DevToolsHub>
      )}
    </GameTable>
  )
}
