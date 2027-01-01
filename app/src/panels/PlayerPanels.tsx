import { usePlayers } from '@gamepark/react-game'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { useFlight } from '../help/useFlight'
import { getTable } from '../locators/ModuleLayout'
import { playerPanel, seatX, shortPlayerPanel } from '../locators/TableLayout'
import { usePortraitLayout } from '../portrait/usePortraitLayout'
import { useShortScreen } from '../views/shortScreen'
import { SeatPanel } from './SeatPanel'

/** The pilot sits on the left and the copilot on the right, like the blue and orange spaces of the control panel */
export const PlayerPanels = () => {
  const players = usePlayers<PlayerRole>()
  const { xMin, yMin } = getTable(useFlight())
  const portrait = usePortraitLayout()
  const { scale, width, y } = useShortScreen() ? shortPlayerPanel : playerPanel
  return (
    <>
      {players.map((player) => (
        <SeatPanel
          key={player.id}
          player={player}
          place={portrait?.seats[player.id] ?? { x: seatX[player.id] - xMin - (width * scale) / 2, y: y - yMin, scale, width }}
        />
      ))}
    </>
  )
}
