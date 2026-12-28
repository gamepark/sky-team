import { MaterialMove } from '@gamepark/rules-api'
import { DiceSpace } from '../material/DiceSpace'
import { LocationType } from '../material/LocationType'
import { Memory } from './Memory'
import { PlacementRule } from './PlacementRule'

/** The die placed on the intern board gives a token, played at once like a die */
export class PlaceInternTokenRule extends PlacementRule {
  getPlayerMoves(): MaterialMove[] {
    const token = this.flight.getInternToken(this.remind<DiceSpace>(Memory.InternSpace))
    const value = token.getItem<number>()?.id
    if (value === undefined) return []
    return this.getInternSpaces(this.player, value).map((id) => token.moveItem({ type: LocationType.DiceSpace, id }))
  }

  onRuleEnd() {
    this.forget(Memory.InternSpace)
    return []
  }
}
