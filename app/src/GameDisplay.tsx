import { css } from '@emotion/react'
import { DevToolsHub, GameTable, GameTableNavigation } from '@gamepark/react-game'
import { FC } from 'react'
import { Clock } from './clock/Clock'
import { TestStates } from './dev/TestStates'
import { DefeatAlarm } from './end/DefeatAlarm'
import { FlightEnd } from './end/useFlightEnd'
import { leavingCss } from './end/leaving.css'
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

export const GameDisplay: FC<{ end: FlightEnd }> = ({ end }) => {
  const isPortrait = usePortraitLayout() !== undefined
  useNoNativeZoom()
  useShortScreen()
  return (
    <GameTable {...getTable(useFlight())} margin={margin} portrait={usePortraitTable()} css={leavingCss(end.isVictory, '130%')}>
      {/* Two fingers zoom the table on a phone, and there is no room left for buttons */}
      {!isPortrait && !end.isVictory && <GameTableNavigation css={navigationCss} />}
      <PlayerPanels />
      <Clock />
      <LiveLog />
      {end.isDefeat && <DefeatAlarm />}
      {process.env.NODE_ENV === 'development' && (
        <DevToolsHub fabBottom="calc(5em)">
          <TestStates />
        </DevToolsHub>
      )}
    </GameTable>
  )
}
