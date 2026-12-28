import { getEnumValues, resolveOptions } from '@gamepark/rules-api'
import { describe, expect, it } from 'vitest'
import { airportNames } from '../material/Airport'
import { AltitudeTrack, AltitudeTracks } from '../material/AltitudeTrack'
import { maxPlanes, windModifiers } from '../material/constants'
import { Module, Modules } from '../material/Module'
import { Box, Difficulty, Scenario, Scenarios } from '../material/Scenario'
import { SkyTeamOptionsSpecV2 } from '../SkyTeamOptions'

const scenarios = getEnumValues(Scenario)

describe('Scenarios', () => {
  it('come in three boxes, from the easiest to the hardest', () => {
    const count = (box: Box) => scenarios.filter((scenario) => Scenarios[scenario].box === box).length
    expect([count(Box.Base), count(Box.Turbulence), count(Box.Promo)]).toEqual([21, 20, 20])
    for (const box of getEnumValues(Box)) {
      const difficulties = scenarios.filter((scenario) => Scenarios[scenario].box === box).map((scenario) => Scenarios[scenario].difficulty)
      expect(difficulties).toEqual([...difficulties].sort())
    }
  })

  it.each(scenarios.map((scenario) => [scenario, Scenarios[scenario]] as const))(
    '%s is complete',
    (_, { airport, approach, modules, altitude, abilities, box, difficulty }) => {
      expect(airportNames[airport]).toBeTruthy()
      expect(approach.length).toBeGreaterThanOrEqual(5)
      expect(approach.reduce((sum, { planes }) => sum + planes, 0)).toBeLessThanOrEqual(maxPlanes)
      expect(approach[approach.length - 1].turn).toBeUndefined()
      expect(approach.some(({ alarms }) => alarms)).toBe(modules.includes(Module.Alarms))
      expect(abilities).toBeLessThanOrEqual(2)
      if (box === Box.Base) {
        expect(altitude).toBe(difficulty <= Difficulty.Yellow ? AltitudeTrack.GreenYellow : AltitudeTrack.RedBlack)
      }
      for (const { turn } of approach) {
        if (!turn) continue
        expect(turn.length).toBeGreaterThan(0)
        // The allowed tilts are always side by side
        expect(turn[turn.length - 1] - turn[0]).toBe(turn.length - 1)
      }
    }
  )
})

describe('Descriptions', () => {
  it('cover every module and altitude track', () => {
    for (const module of getEnumValues(Module)) expect(Modules[module]).toBeDefined()
    for (const track of getEnumValues(AltitudeTrack)) expect(AltitudeTracks[track]).toHaveLength(7)
  })

  it('has a symmetrical wind: upside down, every value is the opposite', () => {
    expect(windModifiers).toHaveLength(20)
    windModifiers.forEach((value, notch) => expect(value + windModifiers[(notch + 10) % 20]).toBe(0))
    windModifiers.forEach((value, notch) => expect(windModifiers[(20 - notch) % 20]).toBe(value))
  })

  it('offers the flights of Turbulence with the expansion only', () => {
    const { scenario } = SkyTeamOptionsSpecV2.options as any
    expect(scenario.values).toHaveLength(61)
    const isOffered = (scenario: Scenario, turbulence: boolean) => !resolveOptions(SkyTeamOptionsSpecV2, { turbulence, scenario }, 2).issues.length
    for (const scenario of getEnumValues(Scenario)) {
      const isTurbulence = Scenarios[scenario].box === Box.Turbulence
      expect([scenario, isOffered(scenario, true), isOffered(scenario, false)]).toEqual([scenario, isTurbulence, !isTurbulence])
    }
    expect(JSON.parse(JSON.stringify(SkyTeamOptionsSpecV2))).toEqual(SkyTeamOptionsSpecV2)
  })
})
