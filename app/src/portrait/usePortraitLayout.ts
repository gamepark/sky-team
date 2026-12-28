import { usePlayerId, useRules, useScreen } from '@gamepark/react-game'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { useFlight } from '../help/useFlight'
import { getPortraitLayout, PortraitLayout } from './PortraitLayout'
import { getTableView } from './TableView'

/** Nothing when the screen is horizontal */
export const usePortraitLayout = (): PortraitLayout | undefined => {
  const screen = useScreen()
  const flight = useFlight()
  const player = usePlayerId<PlayerRole>()
  const rules = useRules<SkyTeamRules>()!
  return screen.orientation === 'portrait' ? getPortraitLayout(screen, flight, getTableView(rules), player) : undefined
}
