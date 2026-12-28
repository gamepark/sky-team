import { MaterialGame } from '@gamepark/rules-api'
import { PanelAction } from '../../material/DiceSpace'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { Module } from '../../material/Module'
import { PlayerRole } from '../../PlayerRole'
import { FlightHelper } from './FlightHelper'

/** What it takes to land, in the order of the rulebook */
export enum LandingCondition {
  Airport = 1,
  Planes,
  LandingGear,
  Flaps,
  Axis,
  Speed,
  Intern,
  IceBrakes
}

/** The conditions of the landing in this flight, met or not on the table as it is now */
export class LandingHelper {
  readonly flight: FlightHelper

  constructor(game: MaterialGame<PlayerRole, MaterialType, LocationType>) {
    this.flight = new FlightHelper(game)
  }

  get conditions(): { condition: LandingCondition; isMet: boolean }[] {
    const { flight } = this
    return [
      { condition: LandingCondition.Airport, isMet: flight.isAtAirport },
      { condition: LandingCondition.Planes, isMet: !flight.planes.length },
      ...(flight.hasModule(Module.BellyLanding) ? [] : [{ condition: LandingCondition.LandingGear, isMet: flight.isEveryDeployed(PanelAction.LandingGear) }]),
      { condition: LandingCondition.Flaps, isMet: flight.isEveryDeployed(PanelAction.Flaps) },
      { condition: LandingCondition.Axis, isMet: flight.tilt === 0 },
      ...(this.speed === undefined ? [] : [{ condition: LandingCondition.Speed, isMet: this.speed <= flight.maxLandingSpeed }]),
      ...(flight.hasModule(Module.Intern) ? [{ condition: LandingCondition.Intern, isMet: flight.isInternTrained }] : []),
      ...(flight.hasModule(Module.IceBrakes) ? [{ condition: LandingCondition.IceBrakes, isMet: flight.areIceBrakesDeployed }] : [])
    ]
  }

  /** The first condition that is missing */
  get missing(): LandingCondition | undefined {
    return this.conditions.find(({ isMet }) => !isMet)?.condition
  }

  /** Known once both engine dice are placed. Without engines, there is no speed. */
  get speed(): number | undefined {
    const values = this.flight.getActionValues(PanelAction.Engines)
    return values.length < 2 ? undefined : values[0] + values[1] + this.flight.wind
  }
}
