import { ItemContext, Locator, MaterialContext } from '@gamepark/react-game'
import { Location, MaterialItem } from '@gamepark/rules-api'
import { dicePerPlayer } from '@gamepark/sky-team/material/constants'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { myDiceY } from './ModuleLayout'
import { isShortScreen } from '../views/shortScreen'
import { isMyDice, seatDiceY, seatX } from './TableLayout'

/** On a phone held horizontally, my dice are at the same place as the ones of my teammate: under the panel of their player */
export const hasDiceUnderPanel = (item: MaterialItem, context: ItemContext) =>
  context.screen?.orientation !== 'portrait' && isShortScreen() && isMyDice(item.location.player as PlayerRole, context)

const underPanel = { gap: 2.35, scale: 1.28 }

/** The buttons of the dice at the edge of the screen stand a little closer to the control panel, for their labels not to be cut */
export const getButtonsOffset = (item: MaterialItem, selectedScale: number) => {
  const slot = item.location.x ?? 0
  const shownSlot = item.location.player === PlayerRole.Pilot ? Math.max(slot, 2) : Math.min(slot, 1)
  return ((shownSlot - slot) * underPanel.gap) / underPanel.scale / selectedScale
}

/** Each die keeps its place until the end of the round, even when others are placed */
class PlayerDiceLocator extends Locator {
  getItemCoordinates(item: MaterialItem, context: ItemContext) {
    const slot = (context.index % dicePerPlayer) - (dicePerPlayer - 1) / 2
    const player = item.location.player as PlayerRole
    if (!isMyDice(player, context)) return { x: seatX[player] + slot * 2.2, y: seatDiceY }
    if (isShortScreen()) return { x: seatX[player] + slot * underPanel.gap, y: seatDiceY + 0.2 }
    return { x: slot * 3.4, y: myDiceY(new FlightHelper(context.rules.game)) }
  }

  /** Under my panel, my dice are larger than the ones of my teammate: I touch them */
  placeItem(item: MaterialItem, context: ItemContext) {
    const transform = super.placeItem(item, context)
    return hasDiceUnderPanel(item, context) ? [...transform, `scale(${underPanel.scale})`] : transform
  }

  getPositionDependencies(_location: Location, _context: MaterialContext) {
    return {}
  }
}

export const playerDiceLocator = new PlayerDiceLocator()
