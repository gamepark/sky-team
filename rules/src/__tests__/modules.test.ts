import { MaterialMove, MaterialMoveBuilder } from '@gamepark/rules-api'
import { describe, expect, it } from 'vitest'
import { GameResult } from '../GameResult'
import { trafficDie } from '../material/constants'
import { DiceSpace } from '../material/DiceSpace'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { Scenario } from '../material/Scenario'
import { RuleId } from '../rules/RuleId'
import { SkyTeamRules } from '../SkyTeamRules'
import { chooseAbilities, Copilot, flightOf, itemOf, newGame, Pilot, place, placeAll, placements, play, startRound } from './testUtils'

const S = DiceSpace

/** A game of the scenario, after the first roll with these dice */
const start = (scenario: Scenario, pilot = [3, 3, 3, 3], copilot = [3, 3, 3, 3]) => {
  const rules = newGame(scenario)
  if (rules.game.rule?.id === RuleId.ChooseAbilities) {
    const count = flightOf(rules).scenario.abilities
    chooseAbilities(rules, ...[5, 6].slice(0, count))
  }
  startRound(rules, pilot, copilot)
  return rules
}
const setX = (rules: SkyTeamRules, type: MaterialType, x: number) => (itemOf(rules, type).location.x = x)
const removePlanes = (rules: SkyTeamRules) => (rules.game.items[MaterialType.PlaneToken] = [])

describe('Traffic', () => {
  it('rolls one die per icon and adds an airplane each time, at the airport at the furthest', () => {
    for (let i = 0; i < 20; i++) {
      const rules = newGame(Scenario.TguYellow)
      chooseAbilities(rules, 1, 2)
      startRound(rules, [1, 1, 1, 1], [1, 1, 1, 1])
      expect(flightOf(rules).planes.getQuantity()).toBe(4 + 3)
      expect(
        flightOf(rules)
          .planes.getItems()
          .every(({ location }) => location.x! <= 4)
      ).toBe(true)
    }
  })

  it('stops when the 12 airplanes are on the track', () => {
    const rules = newGame(Scenario.TguYellow)
    chooseAbilities(rules, 1, 2)
    rules.game.items[MaterialType.PlaneToken] = [{ quantity: 11, location: { type: LocationType.ApproachSpace, x: 4 } }]
    startRound(rules, [1, 1, 1, 1], [1, 1, 1, 1])
    expect(flightOf(rules).planes.getQuantity()).toBe(12)
  })
})

describe('Turns', () => {
  const fly = (tilt: number, position: number, engines: [number, number]) => {
    const rules = start(Scenario.HndGreen, [engines[0], 3, 3, 3], [engines[1], 3, 3, 3])
    removePlanes(rules)
    setX(rules, MaterialType.AxisDial, tilt)
    setX(rules, MaterialType.ApproachTrack, position)
    placeAll(rules, [S.PilotEngine, engines[0]], [S.CopilotEngine, engines[1]])
    return rules
  }

  it('lets the plane leave the space with the right tilt', () => {
    expect(flightOf(fly(-1, 2, [3, 3])).position).toBe(3)
    expect(flightOf(fly(0, 2, [3, 3])).position).toBe(3)
  })

  it('is lost with another tilt, even when the space is only crossed', () => {
    expect(fly(1, 2, [3, 3]).result).toBe(GameResult.MissedTurn)
    expect(fly(1, 1, [3, 3]).result).toBeUndefined()
    expect(fly(1, 1, [6, 6]).result).toBe(GameResult.MissedTurn)
  })

  it('does not matter while the plane stays', () => {
    expect(fly(1, 2, [1, 2]).result).toBeUndefined()
  })
})

describe('Kerosene', () => {
  const engines: [DiceSpace, number][] = [
    [S.PilotAxis, 3],
    [S.CopilotAxis, 3],
    [S.PilotEngine, 1],
    [S.CopilotEngine, 1]
  ]

  it('goes down by the value of the die, only once per round', () => {
    const rules = start(Scenario.OslGreen, [3, 1, 4, 1], [3, 1, 1, 1])
    placeAll(rules, ...engines, [S.Kerosene, 4])
    expect(flightOf(rules).kerosene).toBe(16)
    expect(placements(rules, Copilot, S.Kerosene)).toHaveLength(0)
    placeAll(rules, [S.Concentration1, 1], [S.LandingGear1, 1], [S.Flaps1, 1])
    expect(flightOf(rules).kerosene).toBe(16)
  })

  it('goes down by 6 without any die', () => {
    const rules = start(Scenario.OslGreen, [3, 1, 1, 1], [3, 1, 1, 1])
    placeAll(rules, ...engines, [S.LandingGear1, 1], [S.Flaps1, 1], [S.Concentration1, 1], [S.Concentration2, 1])
    expect(flightOf(rules).kerosene).toBe(14)
  })

  it('is lost on the cross, not on 0', () => {
    for (const [left, result] of [
      [4, undefined],
      [3, GameResult.OutOfKerosene]
    ] as const) {
      const rules = start(Scenario.OslGreen, [4, 1, 1, 1])
      setX(rules, MaterialType.KeroseneMarker, left)
      place(rules, S.Kerosene, 4)
      expect(rules.result).toBe(result)
    }
  })

  it('leaks with the difference between the engines, plus 1', () => {
    const rules = start(Scenario.PromoBlqGreen, [5, 3, 3, 3], [2, 3, 3, 3])
    removePlanes(rules)
    placeAll(rules, [S.PilotEngine, 5], [S.CopilotEngine, 2])
    expect(flightOf(rules).kerosene).toBe(16)
    expect(flightOf(rules).spaces).not.toContain(S.Kerosene)
  })
})

describe('Intern', () => {
  const ready = (pilot: number[], tokens: number[]) => {
    const rules = start(Scenario.AtlGreen, pilot)
    rules
      .material(MaterialType.InternToken)
      .getItems()
      .forEach((token, i) => (token.id = tokens[i]))
    return rules
  }

  it('gives the first token of the side, played at once like a die', () => {
    const rules = ready([2, 3, 3, 3], [5, 1, 2, 3, 4, 6])
    place(rules, S.PilotIntern, 2)
    expect(rules.game.rule?.id).toBe(RuleId.PlaceInternToken)
    expect(rules.getActivePlayer()).toBe(Pilot)
    const spaces = rules.getLegalMoves(Pilot).map((move: any) => move.location.id)
    expect(spaces).toContain(S.LandingGear3)
    expect(spaces).not.toContain(S.LandingGear1)
    expect(spaces).not.toContain(S.Concentration1)
    expect(spaces).not.toContain(S.CopilotAxis)
    play(
      rules,
      rules.getLegalMoves(Pilot).find((move: any) => move.location.id === S.LandingGear3)!
    )
    expect(flightOf(rules).isDeployed(S.LandingGear3)).toBe(true)
    expect(rules.getActivePlayer()).toBe(Copilot)
    expect(flightOf(rules).getInternToken(S.PilotIntern).getItem()?.id).toBe(1)
    expect(flightOf(rules).getInternToken(S.CopilotIntern).getItem()?.id).toBe(6)
  })

  it('places the token by itself when a single space takes it', () => {
    const rules = ready([2, 3, 3, 3], [5, 1, 2, 3, 4, 6])
    // Every space is taken, except the last landing gear
    const taken = [S.PilotAxis, S.PilotEngine, S.PilotRadio, S.LandingGear1, S.LandingGear2, S.Brakes1, S.Brakes2, S.Brakes3]
    const dice = rules.material(MaterialType.Die).player(Copilot).getItem()!
    taken.forEach((id) => rules.game.items[MaterialType.Die]!.push({ id: dice.id, location: { type: LocationType.DiceSpace, id, rotation: 1 } }))
    place(rules, S.PilotIntern, 2)
    expect(rules.game.rule?.id).not.toBe(RuleId.PlaceInternToken)
    expect(flightOf(rules).isDeployed(S.LandingGear3)).toBe(true)
  })

  it('refuses a die with the value of the token', () => {
    expect(placements(ready([2, 3, 3, 3], [2, 1, 5, 3, 4, 6]), Pilot, S.PilotIntern, 2)).toHaveLength(0)
  })

  it('counts on the axis and the engines, then leaves the game', () => {
    const rules = ready([2, 1, 1, 1], [3, 1, 2, 5, 4, 6])
    place(rules, S.PilotIntern, 2)
    play(
      rules,
      rules.getLegalMoves(Pilot).find((move: any) => move.location.id === S.PilotAxis)!
    )
    place(rules, S.CopilotAxis, 3)
    expect(flightOf(rules).tilt).toBe(0)
    placeAll(rules, [S.PilotEngine, 1], [S.CopilotEngine, 3], [S.LandingGear1, 1], [S.CopilotRadio1, 3], [S.Concentration1, 1], [S.Concentration2, 3])
    expect(rules.game.rule?.id).toBe(RuleId.Briefing)
    expect(rules.material(MaterialType.InternToken).length).toBe(5)
  })
})

describe('Wind', () => {
  it('starts at the top and changes the speed', () => {
    const rules = start(Scenario.PromoBudYellow, [1, 1, 1, 1], [1, 1, 1, 1])
    removePlanes(rules)
    expect(flightOf(rules).wind).toBe(3)
    placeAll(rules, [S.PilotEngine, 1], [S.CopilotEngine, 1])
    expect(flightOf(rules).position).toBe(1)
  })

  it('blows from the front with the board upside down', () => {
    expect(flightOf(start(Scenario.PromoNzirRed)).wind).toBe(-3)
  })

  it('turns by the tilt after each check of the axis, even when the axis does not move', () => {
    const rules = start(Scenario.PromoBudYellow)
    setX(rules, MaterialType.AxisDial, -2)
    placeAll(rules, [S.PilotAxis, 3], [S.CopilotAxis, 3])
    expect(itemOf(rules, MaterialType.WindPlane).location.x).toBe(-2)
    expect(flightOf(rules).wind).toBe(2)
    itemOf(rules, MaterialType.WindPlane).location.x = 29
    expect(flightOf(rules).wind).toBe(-3)
  })
})

describe('Ice brakes', () => {
  it('needs both dice of a step in the same round, in order', () => {
    const rules = start(Scenario.TurbulenceTerYellow, [2, 3, 3, 3], [2, 3, 3, 3])
    expect(flightOf(rules).spaces).not.toContain(S.Brakes1)
    expect(placements(rules, Pilot, S.PilotIceBrakes3)).toHaveLength(0)
    place(rules, S.PilotIceBrakes2, 2)
    expect(flightOf(rules).maxLandingSpeed).toBe(1)
    place(rules, S.SharedIceBrakes2, 2)
    expect(flightOf(rules).maxLandingSpeed).toBe(2)
    place(rules, S.PilotIceBrakes3, 3)
    place(rules, S.SharedIceBrakes3, 3)
    expect(flightOf(rules).maxLandingSpeed).toBe(3)
    expect(flightOf(rules).areIceBrakesDeployed).toBe(false)
  })
})

describe('Real time', () => {
  const timeUp = MaterialMoveBuilder.timeUp()

  it('starts the chronometer with the time to see the dice roll', () => {
    const rules = start(Scenario.PbhRed, [3, 1, 3, 3], [3, 1, 3, 3])
    // 3 rolls of the traffic die, then the dice of the players
    expect(rules.game.chronometers).toEqual([{ duration: 68 }])
    placeAll(rules, [S.PilotAxis, 3], [S.CopilotAxis, 3], [S.PilotEngine, 1], [S.CopilotEngine, 1])
    play(rules, timeUp)
    for (const player of [Pilot, Copilot]) play(rules, rules.getLegalMoves(player)[0])
    expect(rules.game.chronometers).toEqual([{ duration: 60 + 2 * (1 + (flightOf(rules).approachSpace.traffic ?? 0)) }])
  })

  it('ends the round for both players', () => {
    const rules = start(Scenario.PbhRed)
    place(rules, S.PilotAxis, 3)
    play(rules, timeUp)
    expect(rules.result).toBe(GameResult.MissingMandatoryDice)
  })

  it('ignores the dice that are not placed', () => {
    const rules = start(Scenario.PbhRed, [3, 1, 3, 3], [3, 1, 3, 3])
    placeAll(rules, [S.PilotAxis, 3], [S.CopilotAxis, 3], [S.PilotEngine, 1], [S.CopilotEngine, 1])
    play(rules, timeUp)
    expect(rules.game.rule?.id).toBe(RuleId.Briefing)
    for (const player of [Pilot, Copilot]) {
      expect(
        flightOf(rules)
          .getPlayerDice(player)
          .getItems()
          .map((die) => die.location.rotation)
      ).toEqual([undefined, undefined, undefined, undefined])
    }
  })

  it('stops the chronometer when the round ends before the time is up', () => {
    const rules = start(Scenario.PbhRed)
    while (flightOf(rules).altitude === 0 && rules.game.rule) {
      const player = [Pilot, Copilot].find((player) => rules.isTurnToPlay(player))!
      play(rules, rules.getLegalMoves(player)[0])
    }
    expect(rules.game.rule?.id ?? RuleId.Briefing).toBe(RuleId.Briefing)
    expect(rules.game.chronometers).toBeUndefined()
  })

  it('does not exist in the other scenarios', () => {
    expect(start(Scenario.OslGreen).game.chronometers).toBeUndefined()
  })
})

describe('Alarms', () => {
  /** The first token of the board, already turned, becomes this alarm */
  const alarm = (id: number, pilot?: number[], copilot?: number[]) => {
    const rules = start(Scenario.TurbulenceSydGreen, pilot, copilot)
    const tokens = rules.material(MaterialType.AlarmToken).getItems<number>()
    const active = tokens.find((token) => token.location.rotation)!
    const other = tokens.find((token) => token.id === id)!
    ;[active.id, other.id] = [other.id, active.id]
    return rules
  }

  it('turns one token per icon, and hides the others', () => {
    const rules = start(Scenario.TurbulenceSydGreen)
    expect(flightOf(rules).activeAlarms.length).toBe(1)
    const seen = new SkyTeamRules(rules.getView(Pilot) as any).material(MaterialType.AlarmToken).getItems()
    expect(seen.filter((token) => token.id !== undefined)).toHaveLength(1)
  })

  it('cancels the effect of the action until the right die resets it', () => {
    const rules = alarm(4, [4, 3, 3, 3], [1, 1, 3, 3])
    expect(placements(rules, Pilot, S.Alarm4)).toHaveLength(1)
    place(rules, S.PilotAxis, 3)
    place(rules, S.Flaps1, 1)
    expect(flightOf(rules).isDeployed(S.Flaps1)).toBe(false)
    place(rules, S.Alarm4, 4)
    expect(rules.material(MaterialType.AlarmToken).length).toBe(5)
    expect(rules.material(MaterialType.Die).location(LocationType.SpentDice).length).toBe(1)
    expect(flightOf(rules).isAlarmed(S.Flaps1)).toBe(false)
  })

  it('only concerns the radio of one player', () => {
    const rules = alarm(6)
    expect(flightOf(rules).isAlarmed(S.CopilotRadio2)).toBe(true)
    expect(flightOf(rules).isAlarmed(S.PilotRadio)).toBe(false)
  })

  it('is only reset by the player of its color', () => {
    const rules = alarm(2, [2, 3, 3, 3], [2, 3, 3, 3])
    expect(placements(rules, Pilot, S.Alarm2)).toHaveLength(0)
    place(rules, S.PilotAxis, 3)
    expect(placements(rules, Copilot, S.Alarm2)).toHaveLength(1)
  })
})

describe('Altitude tracks', () => {
  const atAltitude = (scenario: Scenario, altitude: number) => {
    const rules = newGame(scenario)
    if (rules.game.rule?.id === RuleId.ChooseAbilities) chooseAbilities(rules, ...[5, 6].slice(0, flightOf(rules).scenario.abilities))
    setX(rules, MaterialType.AltitudeTrack, altitude)
    startRound(rules, [1, 1, 1, 1], [1, 1, 1, 1])
    return rules
  }
  const hand = (rules: SkyTeamRules, player = Pilot) => flightOf(rules).getPlayerDice(player).length

  it('starts at 5000 feet without the reroll token', () => {
    const rules = start(Scenario.TurbulenceMadYellow)
    expect(flightOf(rules).altitude).toBe(1)
    expect(rules.material(MaterialType.RerollToken).getQuantity()).toBe(1)
    expect(flightOf(rules).rerollTokens.getQuantity()).toBe(0)
    expect(rules.getActivePlayer()).toBe(Copilot)
  })

  it('gives two dice at a time when the visibility is bad', () => {
    const rules = atAltitude(Scenario.TurbulencePekGreen, 2)
    expect([hand(rules), flightOf(rules).getAsideDice(Pilot).length]).toEqual([2, 2])
    place(rules, S.PilotRadio, 1)
    expect([hand(rules), flightOf(rules).getAsideDice(Pilot).length]).toEqual([2, 1])
    expect(
      flightOf(rules)
        .getPlayerDice(Pilot)
        .getItems()
        .every((die) => die.location.rotation! >= 1)
    ).toBe(true)
    expect(flightOf(rules).getDiceToPlay(Pilot)).toBe(3)
  })

  it('rolls the other dice again after each die in the turbulence', () => {
    const rolls = Array.from({ length: 10 }, () => {
      const rules = atAltitude(Scenario.TurbulenceCptGreen, 2)
      place(rules, S.PilotRadio, 1)
      return flightOf(rules)
        .getPlayerDice(Pilot)
        .getItems()
        .map((die) => die.location.rotation)
    })
    expect(new Set(rolls.flat()).size).toBeGreaterThan(1)
  })
})

describe('Rules of a single airport', () => {
  it('glides without engines: 3 dice each, and one space per round', () => {
    const rules = start(Scenario.TurbulenceTerYellow, [3, 1, 1, 1], [3, 1, 1, 1])
    removePlanes(rules)
    expect(flightOf(rules).spaces).not.toContain(S.PilotEngine)
    itemOf(rules, MaterialType.AxisDial).location.x = -1
    placeAll(rules, [S.PilotAxis, 3], [S.CopilotAxis, 3], [S.LandingGear1, 1], [S.Flaps1, 1], [S.Concentration1, 1], [S.Concentration2, 1])
    expect(rules.game.rule?.id).toBe(RuleId.Briefing)
    expect([flightOf(rules).position, flightOf(rules).altitude]).toEqual([1, 1])
  })

  it('only needs the axis, with the die left in hand not counted', () => {
    const rules = start(Scenario.TurbulenceTerYellow, [3, 1, 1, 1], [3, 1, 1, 1])
    removePlanes(rules)
    placeAll(rules, [S.PilotRadio, 1], [S.CopilotAxis, 3], [S.LandingGear1, 1], [S.Flaps1, 1])
    expect(rules.result).toBeUndefined()
    place(rules, S.Concentration1, 1)
    expect(rules.result).toBe(GameResult.MissingMandatoryDice)
  })

  it('misses the turn when the plane does not tilt', () => {
    const rules = start(Scenario.TurbulenceTerYellow, [3, 1, 1, 1], [3, 1, 1, 1])
    removePlanes(rules)
    placeAll(rules, [S.PilotAxis, 3], [S.CopilotAxis, 3], [S.LandingGear1, 1], [S.Flaps1, 1], [S.Concentration1, 1], [S.Concentration2, 1])
    expect(rules.result).toBe(GameResult.MissedTurn)
  })

  it('lands on the belly in Warsaw, with 3 alarms only', () => {
    const rules = start(Scenario.TurbulenceWawYellow)
    expect(flightOf(rules).spaces).not.toContain(S.LandingGear1)
    expect(
      rules
        .material(MaterialType.AlarmToken)
        .getItems<number>()
        .map(({ id }) => id)
        .sort()
    ).toEqual([1, 4, 6])
  })

  it('keeps the blue marker in place in the promo of Warsaw, with a single brake', () => {
    const rules = start(Scenario.PromoWawYellow, [1, 2, 4, 3])
    place(rules, S.LandingGear1, 1)
    expect(flightOf(rules).isDeployed(S.LandingGear1)).toBe(true)
    expect(flightOf(rules).getAerodynamicsMarker(Pilot).getItem()?.location.x).toBe(4)
    expect(flightOf(rules).spaces).not.toContain(S.Brakes2)
  })

  it('skips the briefing in silence', () => {
    const rules = newGame(Scenario.PromoKbpYellow)
    chooseAbilities(rules, 1, 2)
    expect(rules.game.rule?.id).toBe(RuleId.PlaceDice)
  })
})

describe('Landing', () => {
  const land = (scenario: Scenario, change: (rules: SkyTeamRules) => void = () => {}) => {
    const rules = start(scenario, [3, 1, 1, 1], [3, 1, 1, 1])
    const flight = flightOf(rules)
    removePlanes(rules)
    setX(rules, MaterialType.ApproachTrack, flight.airport)
    setX(rules, MaterialType.AltitudeTrack, 6)
    itemOf(rules, MaterialType.BrakeMarker).location.x = flight.brakePositions[flight.brakePositions.length - 1]
    for (const item of rules.material(MaterialType.Switch).getItems()) item.location.rotation = true
    rules.game.items[MaterialType.InternToken] = []
    change(rules)
    placeAll(rules, [S.PilotAxis, 3], [S.CopilotAxis, 3], [S.PilotEngine, 1], [S.CopilotEngine, 1])
    for (let i = 0; i < 4 && !rules.result; i++) {
      const player = rules.getActivePlayer()!
      place(
        rules,
        [S.PilotRadio, S.Concentration1, S.Concentration2, S.Concentration3, S.CopilotRadio1].find((space) => placements(rules, player, space, 1).length)!,
        1
      )
    }
    return rules.result
  }

  it('is won when everything is ready', () => {
    expect(land(Scenario.AtlGreen)).toBe(GameResult.Landed)
    expect(land(Scenario.KefYellow)).toBe(GameResult.Landed)
  })

  it('needs a trained intern', () => {
    const token = { id: 4, location: { type: LocationType.InternTrack, x: 2 } }
    expect(land(Scenario.AtlGreen, (rules) => (rules.game.items[MaterialType.InternToken] = [token]))).toBe(GameResult.InternNotTrained)
  })

  it('needs every step of the ice brakes', () => {
    expect(land(Scenario.KefYellow, (rules) => setX(rules, MaterialType.BrakeMarker, 4))).toBe(GameResult.BrakesNotDeployed)
  })

  it('still needs kerosene', () => {
    expect(land(Scenario.OslGreen, (rules) => setX(rules, MaterialType.KeroseneMarker, 5))).toBe(GameResult.OutOfKerosene)
  })
})

it('has a traffic die in every scenario that rolls it', () => {
  const moves: MaterialMove[] = start(Scenario.LhrGreen).getLegalMoves(Pilot)
  expect(moves.length).toBeGreaterThan(0)
  expect(start(Scenario.LhrGreen).material(MaterialType.Die).id(trafficDie).length).toBe(1)
  expect(start(Scenario.YulGreen).material(MaterialType.Die).id(trafficDie).length).toBe(0)
})
