import { MaterialMove, SimultaneousRule } from '@gamepark/rules-api'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { PlayerRole } from '../PlayerRole'
import { RuleId } from './RuleId'

/** The players discuss their strategy. The dice are rolled once both are ready. */
export class BriefingRule extends SimultaneousRule<PlayerRole, MaterialType, LocationType> {
  getActivePlayerLegalMoves(player: PlayerRole): MaterialMove[] {
    return [this.endPlayerTurn(player)]
  }

  getMovesAfterPlayersDone(): MaterialMove[] {
    return [this.startRule(RuleId.RoundStart)]
  }
}
