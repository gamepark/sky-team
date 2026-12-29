import { isMoveItemType, ItemMove, Location, MaterialMove, MaterialRulesPart } from '@gamepark/rules-api'
import { GameResult } from '../GameResult'
import { keroseneWithoutDie, trafficDie } from '../material/constants'
import { DiceSpace, PanelAction } from '../material/DiceSpace'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { Module } from '../material/Module'
import { PlayerRole } from '../PlayerRole'
import { FlightEvents } from './helpers/FlightEvents'
import { FlightHelper } from './helpers/FlightHelper'
import { RuleId } from './RuleId'

/** Where a die waits for the next round, from its id: the role of its player, or the traffic die */
export const getDieHome = (id: number): Location<PlayerRole, LocationType> =>
  id === trafficDie ? { type: LocationType.TrafficDieSpot } : { type: LocationType.PlayerDice, player: id }

export class RoundEndRule extends MaterialRulesPart<PlayerRole, MaterialType, LocationType> {
  flight = new FlightHelper(this.game)
  events = new FlightEvents(this.game)

  onRuleStart(): MaterialMove[] {
    if (this.isMandatoryDieMissing) return this.events.end(GameResult.MissingMandatoryDice)
    const moves: MaterialMove[] = []
    if (this.flight.hasModule(Module.Kerosene) && !this.flight.isOccupied(DiceSpace.Kerosene)) {
      moves.push(...this.events.useKerosene(keroseneWithoutDie))
    }
    // The speed of the last round was checked when the second engine die was placed
    if (!this.events.hasEnded && this.flight.isLastRound) moves.push(...this.events.end(this.landing))
    if (!this.events.hasEnded && this.flight.hasModule(Module.Gliding)) moves.push(...this.events.advance(1))
    if (this.events.hasEnded) return moves
    return [...moves, ...this.events.stopChronometers(), this.flight.altitudeTrack.moveItem({ type: LocationType.AltitudeSlot, x: this.flight.altitude + 1 })]
  }

  get isMandatoryDieMissing() {
    const mandatory = this.flight.hasModule(Module.Gliding) ? [PanelAction.Axis] : [PanelAction.Axis, PanelAction.Engines]
    return mandatory.some((action) => this.flight.getActionValues(action).length < this.game.players.length)
  }

  get landing() {
    if (!this.flight.isReadyToLand) return GameResult.LandingFailed
    if (!this.flight.isInternTrained) return GameResult.InternNotTrained
    return this.flight.areIceBrakesDeployed ? GameResult.Landed : GameResult.BrakesNotDeployed
  }

  afterItemMove(move: ItemMove): MaterialMove[] {
    if (!isMoveItemType(MaterialType.AltitudeTrack)(move)) return []
    if (this.flight.isLastRound && !this.flight.isAtAirport) return this.events.end(GameResult.CrashBeforeAirport)
    return [
      // The values are dropped: the dice are rolled again after the briefing
      ...[...this.game.players, trafficDie].flatMap((id) => {
        const dice = this.material(MaterialType.Die)
          .id(id)
          .location((location) => location.type !== LocationType.TrafficDieSpot)
        return dice.length ? [dice.moveItemsAtOnce(getDieHome(id))] : []
      }),
      ...this.flight.placedInternTokens.deleteItems(),
      this.flight.isSilent ? this.startRule(RuleId.RoundStart) : this.startSimultaneousRule(RuleId.Briefing)
    ]
  }
}
