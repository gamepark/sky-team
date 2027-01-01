import { CustomMove, EndPlayerTurn, isCustomMoveType, MaterialMove, SimultaneousRule } from '@gamepark/rules-api'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { PlayerRole } from '../PlayerRole'
import { CustomMoveType } from './CustomMoveType'
import { FlightHelper } from './helpers/FlightHelper'
import { Memory } from './Memory'
import { RuleId } from './RuleId'

/** Both players choose the dice they want to reroll, from none to all of them, then confirm */
export class RerollRule extends SimultaneousRule<PlayerRole, MaterialType, LocationType> {
  flight = new FlightHelper(this.game)

  onTimeUp(): MaterialMove[] {
    return [this.startRule(RuleId.RoundEnd)]
  }

  getActivePlayerLegalMoves(player: PlayerRole): MaterialMove[] {
    const dice = this.flight.getPlayerDice(player)
    const selected = dice.filter((die) => !!die.selected)
    return [
      ...dice.filter((die) => !die.selected).selectItems(),
      ...selected.unselectItems(),
      ...(selected.length ? [this.customMove(CustomMoveType.KeepAllDice, player)] : []),
      this.endPlayerTurn(player)
    ]
  }

  onCustomMove(move: CustomMove): MaterialMove[] {
    if (!isCustomMoveType<CustomMoveType, PlayerRole>(CustomMoveType.KeepAllDice)(move)) return []
    const selected = this.flight.getPlayerDice(move.data!).filter((die) => !!die.selected)
    return [...selected.unselectItems(), this.endPlayerTurn(move.data!)]
  }

  onPlayerTurnEnd(move: EndPlayerTurn<PlayerRole>): MaterialMove[] {
    const dice = this.flight.getPlayerDice(move.player).filter((die) => !!die.selected)
    return [...dice.unselectItems(), ...dice.rollItems()]
  }

  getMovesAfterPlayersDone(): MaterialMove[] {
    return [this.startPlayerTurn(RuleId.PlaceDice, this.remind<PlayerRole>(Memory.InterruptedPlayer))]
  }

  onRuleEnd() {
    this.forget(Memory.InterruptedPlayer)
    return []
  }
}
