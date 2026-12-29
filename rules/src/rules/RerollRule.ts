import { EndPlayerTurn, MaterialMove, SimultaneousRule } from '@gamepark/rules-api'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { PlayerRole } from '../PlayerRole'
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
    return [...dice.filter((die) => !die.selected).selectItems(), ...dice.filter((die) => !!die.selected).unselectItems(), this.endPlayerTurn(player)]
  }

  onPlayerTurnEnd(move: EndPlayerTurn<PlayerRole>): MaterialMove[] {
    const dice = this.flight.getPlayerDice(move.player).filter((die) => !!die.selected)
    return dice.getIndexes().flatMap((index) => {
      const die = this.material(MaterialType.Die).index(index)
      return [die.unselectItem(), die.rollItem()]
    })
  }

  getMovesAfterPlayersDone(): MaterialMove[] {
    return [this.startPlayerTurn(RuleId.PlaceDice, this.remind<PlayerRole>(Memory.InterruptedPlayer))]
  }

  onRuleEnd() {
    this.forget(Memory.InterruptedPlayer)
    return []
  }
}
