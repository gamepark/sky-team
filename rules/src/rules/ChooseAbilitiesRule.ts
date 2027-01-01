import { CustomMove, getEnumValues, isCustomMoveType, MaterialMove, SimultaneousRule } from '@gamepark/rules-api'
import { Ability } from '../material/Ability'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { PlayerRole } from '../PlayerRole'
import { CustomMoveType } from './CustomMoveType'
import { FlightHelper } from './helpers/FlightHelper'
import { Memory } from './Memory'
import { RuleId } from './RuleId'

/** Both players choose the abilities of the flight together, then confirm. The cards only come on the table once they agree. */
export class ChooseAbilitiesRule extends SimultaneousRule<PlayerRole, MaterialType, LocationType> {
  flight = new FlightHelper(this.game)

  getActivePlayerLegalMoves(player: PlayerRole): MaterialMove[] {
    const { chosenAbilities } = this.flight
    const others = getEnumValues(Ability).filter((ability) => !chosenAbilities.includes(ability))
    return [
      ...chosenAbilities.map((ability) => this.customMove(CustomMoveType.RemoveAbility, ability)),
      ...others.map((ability) => this.customMove(CustomMoveType.ChooseAbility, ability)),
      ...(chosenAbilities.length === this.flight.scenario.abilities ? [this.endPlayerTurn(player)] : [])
    ]
  }

  onCustomMove(move: CustomMove): MaterialMove[] {
    const { chosenAbilities, replacedAbility } = this.flight
    if (isCustomMoveType<CustomMoveType, Ability>(CustomMoveType.ChooseAbility)(move)) {
      this.memorize(Memory.ChosenAbilities, [...chosenAbilities.filter((ability) => ability !== replacedAbility), move.data])
    } else if (isCustomMoveType<CustomMoveType, Ability>(CustomMoveType.RemoveAbility)(move)) {
      this.memorize(
        Memory.ChosenAbilities,
        chosenAbilities.filter((ability) => ability !== move.data)
      )
    } else {
      return []
    }
    // The player who had already confirmed must agree with the new choice
    return this.activePlayers.length === this.game.players.length ? [] : [this.startSimultaneousRule(RuleId.ChooseAbilities)]
  }

  getMovesAfterPlayersDone(): MaterialMove[] {
    return [
      ...this.material(MaterialType.AbilityCard).createItems(
        this.flight.chosenAbilities.map((id, x) => ({ id, location: { type: LocationType.AbilitySlot, x } }))
      ),
      this.flight.isSilent ? this.startRule(RuleId.RoundStart) : this.startSimultaneousRule(RuleId.Briefing)
    ]
  }
}
