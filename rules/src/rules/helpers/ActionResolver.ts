import { MaterialMove, MaterialRulesPart } from '@gamepark/rules-api'
import { GameResult } from '../../GameResult'
import { Ability } from '../../material/Ability'
import { maxCoffee, spinTilt } from '../../material/constants'
import { DiceSpace, DiceSpaces, PanelAction } from '../../material/DiceSpace'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { Module } from '../../material/Module'
import { PlayerRole } from '../../PlayerRole'
import { FlightEvents } from './FlightEvents'
import { FlightHelper } from './FlightHelper'

/** The effect of a value played on a space, with a die or with an intern token */
export class ActionResolver extends MaterialRulesPart<PlayerRole, MaterialType, LocationType> {
  flight = new FlightHelper(this.game)
  events = new FlightEvents(this.game)

  resolve(space: DiceSpace, value: number): MaterialMove[] {
    if (this.flight.isAlarmed(space)) return []
    switch (DiceSpaces[space].action) {
      case PanelAction.Axis:
        return this.resolveAxis()
      case PanelAction.Engines:
        return this.resolveEngines()
      case PanelAction.Radio:
        return this.flight.getPlanes(this.flight.position + value - 1).deleteItems(1)
      case PanelAction.LandingGear:
      case PanelAction.Flaps:
        return this.deploy(space)
      case PanelAction.Brakes:
        return this.flight.isDeployed(space) ? [] : [this.turnSwitch(space), this.moveBrakeMarker()]
      case PanelAction.IceBrakes:
        return this.flight.currentIceBrakes.every((step) => this.flight.isOccupied(step)) ? [this.moveBrakeMarker()] : []
      case PanelAction.Concentration:
        return this.gainCoffee()
      case PanelAction.Kerosene:
        return this.events.useKerosene(value)
      case PanelAction.Alarm:
        return this.resetAlarm(space, value)
      case PanelAction.Intern:
        return []
    }
  }

  resolveAxis(): MaterialMove[] {
    const pilot = this.flight.getValue(DiceSpace.PilotAxis)
    const copilot = this.flight.getValue(DiceSpace.CopilotAxis)
    if (pilot === undefined || copilot === undefined) return []
    const moves: MaterialMove[] = []
    const tilt = Math.max(-spinTilt, Math.min(spinTilt, this.flight.tilt + copilot - pilot))
    if (pilot !== copilot) moves.push(this.flight.axisDial.moveItem({ type: LocationType.AxisGauge, x: tilt }))
    if (Math.abs(tilt) === spinTilt) return [...moves, ...this.events.end(GameResult.Spin)]
    if (this.flight.hasWind && tilt) {
      moves.push(this.flight.windPlane.moveItem((plane) => ({ type: LocationType.WindGauge, x: plane.location.x! + tilt })))
    }
    if (pilot === copilot && this.flight.hasAbility(Ability.Control)) moves.push(...this.gainCoffee())
    return moves
  }

  resolveEngines(): MaterialMove[] {
    const pilot = this.flight.getValue(DiceSpace.PilotEngine)
    const copilot = this.flight.getValue(DiceSpace.CopilotEngine)
    if (pilot === undefined || copilot === undefined) return []
    const moves: MaterialMove[] = []
    if (this.flight.hasModule(Module.KeroseneLeak)) moves.push(...this.events.useKerosene(Math.abs(pilot - copilot) + 1))
    if (this.events.hasEnded) return moves
    const speed = pilot + copilot + this.flight.wind
    if (this.flight.isLastRound) {
      if (speed > this.flight.maxLandingSpeed) moves.push(...this.events.end(GameResult.TooFast))
    } else {
      moves.push(...this.events.advance(this.getAdvance(speed)))
    }
    if (!this.events.hasEnded && pilot === copilot && this.flight.hasAbility(Ability.Mastery) && this.flight.isRerollTokenAvailable) {
      moves.push(this.material(MaterialType.RerollToken).createItem({ location: { type: LocationType.RerollReserve } }))
    }
    return moves
  }

  getAdvance(speed: number) {
    const [low, high] = [PlayerRole.Pilot, PlayerRole.Copilot].map((player) => this.flight.getAerodynamicsMarker(player).getItem()!.location.x!)
    return speed <= low ? 0 : speed <= high ? 1 : 2
  }

  /** A space whose light is already green can be played again, without any effect */
  deploy(space: DiceSpace): MaterialMove[] {
    if (this.flight.isDeployed(space)) return []
    const { action, player } = DiceSpaces[space]
    if (action === PanelAction.LandingGear && this.flight.hasModule(Module.StuckGear)) return [this.turnSwitch(space)]
    return [this.turnSwitch(space), this.flight.getAerodynamicsMarker(player!).moveItem((item) => ({ ...item.location, x: item.location.x! + 1 }))]
  }

  turnSwitch(space: DiceSpace): MaterialMove {
    return this.flight.getSwitch(space).moveItem((item) => ({ ...item.location, rotation: true }))
  }

  moveBrakeMarker(): MaterialMove {
    return this.flight.brakeMarker.moveItem((item) => ({ ...item.location, x: this.flight.brakePositions[this.flight.brakesDeployed + 1] }))
  }

  gainCoffee(): MaterialMove[] {
    if (this.flight.coffees.getQuantity() >= maxCoffee) return []
    return [this.material(MaterialType.CoffeeToken).createItem({ location: { type: LocationType.CoffeeReserve } })]
  }

  /** The die leaves the board with the token, until the end of the round */
  resetAlarm(space: DiceSpace, value: number): MaterialMove[] {
    return [
      this.flight.placedDice.locationId(space).moveItem((die) => ({ type: LocationType.SpentDice, rotation: die.location.rotation })),
      this.flight.getActiveAlarm(value).deleteItem()
    ]
  }
}
