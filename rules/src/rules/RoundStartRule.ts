import { isRollItemType, ItemMove, MaterialMove, MaterialRulesPart } from '@gamepark/rules-api'
import { range } from 'es-toolkit'
import { diceRollTime, realTime, trafficDie } from '../material/constants'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { Module } from '../material/Module'
import { PlayerRole } from '../PlayerRole'
import { FlightHelper } from './helpers/FlightHelper'
import { Memory } from './Memory'
import { RuleId } from './RuleId'

/** Dice each player rolls when the visibility is bad */
const diceInTheFog = 2

export class RoundStartRule extends MaterialRulesPart<PlayerRole, MaterialType, LocationType> {
  flight = new FlightHelper(this.game)

  onRuleStart(): MaterialMove[] {
    this.forget(Memory.UsedAbilities)
    this.forget(Memory.LastPlayer)
    const { traffic = 0, alarms = 0 } = this.flight.approachSpace
    return [
      ...this.material(MaterialType.RerollToken)
        .location((location) => location.type === LocationType.AltitudeSpace && location.x === this.flight.altitude)
        .moveItems({ type: LocationType.RerollReserve }),
      ...range(traffic).map(() => this.flight.trafficDie.rollItem()),
      ...this.flight.alarms
        .rotation((rotation) => !rotation)
        .sort((token) => token.location.x!)
        .limit(alarms)
        .moveItems(({ location }) => ({ ...location, rotation: true })),
      ...this.rollDice(),
      ...(this.flight.hasModule(Module.RealTime) ? [this.startChronometer(realTime + diceRollTime * (traffic + 1))] : []),
      this.startPlayerTurn(RuleId.PlaceDice, this.flight.firstPlayer)
    ]
  }

  rollDice(): MaterialMove[] {
    const hands = this.game.players.map((player) => this.flight.getPlayerDice(player))
    if (!this.flight.altitudeSpace.badVisibility) return hands.flatMap((dice) => dice.rollItems())
    const rolled = hands.map((dice) => dice.limit(diceInTheFog))
    const indexes = rolled.flatMap((dice) => dice.getIndexes())
    return [
      ...rolled.flatMap((dice) => dice.rollItems()),
      ...hands.flatMap((dice) =>
        dice.index((index) => !indexes.includes(index)).moveItems(({ location }) => ({ type: LocationType.AsideDice, player: location.player }))
      )
    ]
  }

  /** The traffic die adds an airplane, at this distance. Beyond the airport, it is added at the airport. */
  afterItemMove(move: ItemMove): MaterialMove[] {
    if (!isRollItemType(MaterialType.Die)(move) || this.material(MaterialType.Die).getItem(move.itemIndex).id !== trafficDie) return []
    const value = this.material(MaterialType.Die).getItem(move.itemIndex).location.rotation
    if (value === undefined || !this.flight.isPlaneAvailable) return []
    const x = Math.min(this.flight.airport, this.flight.position + value - 1)
    return [this.material(MaterialType.PlaneToken).createItem({ location: { type: LocationType.ApproachSpace, x } })]
  }
}
