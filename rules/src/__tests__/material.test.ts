import { getEnumValues } from '@gamepark/rules-api'
import { describe, expect, it } from 'vitest'
import { AltitudeTrack, AltitudeTracks } from '../material/AltitudeTrack'
import { DiceSpace, DiceSpaces, switchSpaces } from '../material/DiceSpace'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { Scenario, Scenarios } from '../material/Scenario'
import { Copilot, flightOf, newGame, Pilot } from './testUtils'

describe('Material', () => {
  it('describes every die space, scenario and altitude track', () => {
    for (const space of getEnumValues(DiceSpace)) expect(DiceSpaces[space]?.action).toBeDefined()
    for (const scenario of getEnumValues(Scenario)) expect(Scenarios[scenario]?.approach.length).toBeGreaterThan(1)
    for (const track of getEnumValues(AltitudeTrack)) expect(AltitudeTracks[track]).toHaveLength(7)
    expect(switchSpaces).toHaveLength(10)
  })

  it('sets up Montréal as in the rulebook', () => {
    const rules = newGame()
    const flight = flightOf(rules)
    expect(flight.scenario.approach.map((_, x) => flight.getPlanes(x).getQuantity())).toEqual([0, 0, 1, 2, 1, 3, 2])
    expect(
      rules
        .material(MaterialType.RerollToken)
        .location(LocationType.AltitudeSpace)
        .getItems()
        .map((item) => item.location.x)
    ).toEqual([0, 4])
    expect(flight.getAerodynamicsMarker(Pilot).getItem()!.location.x).toBe(4)
    expect(flight.getAerodynamicsMarker(Copilot).getItem()!.location.x).toBe(8)
    expect(flight.brakeMarker.getItem()!.location.x).toBe(1)
    expect(flight.tilt).toBe(0)
    expect(flight.getPlayerDice(Pilot).length).toBe(4)
    expect(flight.getPlayerDice(Copilot).length).toBe(4)
    expect(flight.coffees.length).toBe(0)
  })
})
