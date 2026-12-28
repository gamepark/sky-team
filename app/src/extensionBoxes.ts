import { ExtensionBox } from '@gamepark/react-game'
import { MaterialGame } from '@gamepark/rules-api'
import { Box } from '@gamepark/sky-team/material/Scenario'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'

/** The promotional flights were given away without any box: only Turbulence has its own */
export const getExtensionBoxes = (game?: MaterialGame): ExtensionBox[] => [
  { image: '/box-turbulence-640.png', played: !!game && new FlightHelper(game).scenario.box === Box.Turbulence }
]
