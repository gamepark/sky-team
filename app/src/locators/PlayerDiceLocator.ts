import { ItemContext, Locator, MaterialContext } from '@gamepark/react-game'
import { Location, MaterialItem } from '@gamepark/rules-api'
import { dicePerPlayer } from '@gamepark/sky-team/material/constants'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { myDiceY } from './ModuleLayout'
import { isMyDice, seatDiceY, seatX } from './TableLayout'

/** Each die keeps its place until the end of the round, even when others are placed */
class PlayerDiceLocator extends Locator {
  getItemCoordinates(item: MaterialItem, context: ItemContext) {
    const slot = (context.index % dicePerPlayer) - (dicePerPlayer - 1) / 2
    const player = item.location.player as PlayerRole
    return isMyDice(player, context) ? { x: slot * 3.4, y: myDiceY(new FlightHelper(context.rules.game)) } : { x: seatX[player] + slot * 2.2, y: seatDiceY }
  }

  getPositionDependencies(_location: Location, _context: MaterialContext) {
    return {}
  }
}

export const playerDiceLocator = new PlayerDiceLocator()
