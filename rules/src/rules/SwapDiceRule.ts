import { CustomMove, isCustomMoveType, isMoveItemType, ItemMove, MaterialMove, PlayerTurnRule } from '@gamepark/rules-api'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { PlayerRole } from '../PlayerRole'
import { CustomMoveType } from './CustomMoveType'
import { FlightHelper } from './helpers/FlightHelper'
import { getTimeUpMoves } from './helpers/realTime'
import { Memory } from './Memory'
import { RuleId } from './RuleId'

/** Working together: the other player must place a die on the card too, then the dice come back with each other's value */
export class SwapDiceRule extends PlayerTurnRule<PlayerRole, MaterialType, LocationType> {
  flight = new FlightHelper(this.game)

  getLegalMoves(player: PlayerRole): MaterialMove[] {
    return [...super.getLegalMoves(player), ...getTimeUpMoves(this.game)]
  }

  getPlayerMoves(): MaterialMove[] {
    return this.flight
      .getPlayerDice(this.player)
      .moveItems(({ location }) => ({ type: LocationType.SwapSpace, player: this.player, rotation: location.rotation }))
  }

  onCustomMove(move: CustomMove): MaterialMove[] {
    return isCustomMoveType(CustomMoveType.TimeUp)(move) ? [this.startRule(RuleId.RoundEnd)] : []
  }

  afterItemMove(move: ItemMove): MaterialMove[] {
    if (!isMoveItemType(MaterialType.Die)(move) || move.location.type !== LocationType.SwapSpace) return []
    const dice = this.material(MaterialType.Die).location(LocationType.SwapSpace)
    const values = dice.getItems().map(({ location }) => location.rotation!)
    return [
      ...dice.moveItems(({ location }) => ({
        type: LocationType.PlayerDice,
        player: location.player,
        rotation: values[0] + values[1] - location.rotation!
      })),
      this.startPlayerTurn(RuleId.PlaceDice, this.remind<PlayerRole>(Memory.InterruptedPlayer))
    ]
  }

  onRuleEnd() {
    this.forget(Memory.InterruptedPlayer)
    return []
  }
}
