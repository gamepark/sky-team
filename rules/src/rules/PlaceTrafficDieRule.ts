import { MaterialMove } from '@gamepark/rules-api'
import { DiceSpaces, PanelAction } from '../material/DiceSpace'
import { PlacementRule } from './PlacementRule'

/** Synchronization: the copilot places the traffic die on any free space, whatever its color */
export class PlaceTrafficDieRule extends PlacementRule {
  onRuleStart(): MaterialMove[] {
    return this.getPlayerMoves().length ? [] : this.continueRound()
  }

  getPlayerMoves(): MaterialMove[] {
    // An alarm is only reset by a die of its color
    const spaces = this.getFreeSpaces().filter((space) => DiceSpaces[space].action !== PanelAction.Alarm)
    return this.getDicePlacements(this.player, this.flight.trafficDie, spaces)
  }
}
