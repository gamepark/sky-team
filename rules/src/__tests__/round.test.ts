import { isCustomMoveType, isDeleteItemType, isEndPlayerTurn, MaterialMove } from '@gamepark/rules-api'
import { beforeEach, describe, expect, it } from 'vitest'
import { GameResult } from '../GameResult'
import { DiceSpace } from '../material/DiceSpace'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { CustomMoveType } from '../rules/CustomMoveType'
import { LandingCondition, LandingHelper } from '../rules/helpers/LandingHelper'
import { RuleId } from '../rules/RuleId'
import { SkyTeamRules } from '../SkyTeamRules'
import { Copilot, flightOf, newGame, Pilot, place, placeAll, placements, play, setCoffee, startRound } from './testUtils'

let rules: SkyTeamRules
const S = DiceSpace

beforeEach(() => {
  rules = newGame()
})

const moveTrack = (type: MaterialType, x: number) => (rules.material(type).getItem()!.location.x = x)
const removePlanes = () => (rules.game.items[MaterialType.PlaneToken] = [])

/** A complete round where the axis does not move */
const playRound = (engines: [number, number]) => {
  startRound(rules, [3, engines[0], 1, 1], [3, engines[1], 1, 1])
  const spaces: Record<number, [DiceSpace, number][]> = {
    [Pilot]: [
      [S.PilotAxis, 3],
      [S.PilotEngine, engines[0]],
      [S.LandingGear1, 1],
      [S.Concentration1, 1]
    ],
    [Copilot]: [
      [S.CopilotAxis, 3],
      [S.CopilotEngine, engines[1]],
      [S.Flaps1, 1],
      [S.Concentration2, 1]
    ]
  }
  for (let i = 0; i < 8 && rules.game.rule?.id === RuleId.PlaceDice; i++) {
    const [space, value] = spaces[rules.getActivePlayer()!].shift()!
    place(rules, space, value)
  }
}

describe('Start of the round', () => {
  it('waits for both players, then takes the reroll token and rolls 8 dice', () => {
    play(rules, rules.getLegalMoves(Copilot)[0])
    expect(rules.game.rule?.id).toBe(RuleId.Briefing)
    play(rules, rules.getLegalMoves(Pilot)[0])
    expect(rules.game.rule?.id).toBe(RuleId.PlaceDice)
    expect(rules.getActivePlayer()).toBe(Pilot)
    expect(flightOf(rules).rerollTokens.getQuantity()).toBe(1)
    for (const die of rules.material(MaterialType.Die).getItems()) {
      expect(die.location.rotation).toBeGreaterThanOrEqual(1)
      expect(die.location.rotation).toBeLessThanOrEqual(6)
    }
  })
})

describe('Placing dice', () => {
  it('respects colors, values and order', () => {
    startRound(rules, [1, 2, 4, 6], [1, 2, 4, 6])
    expect(placements(rules, Pilot, S.CopilotAxis)).toHaveLength(0)
    expect(placements(rules, Pilot, S.PilotRadio)).toHaveLength(4)
    expect(placements(rules, Pilot, S.LandingGear2)).toHaveLength(1)
    expect(placements(rules, Pilot, S.Brakes1)).toHaveLength(1)
    expect(placements(rules, Pilot, S.Brakes2)).toHaveLength(0)
    expect(placements(rules, Copilot, S.CopilotAxis)).toHaveLength(0)
    place(rules, S.PilotAxis, 1)
    expect(placements(rules, Copilot, S.Flaps1)).toHaveLength(2)
    expect(placements(rules, Copilot, S.Flaps2)).toHaveLength(0)
    place(rules, S.Flaps1, 1)
    place(rules, S.Brakes1, 2)
    expect(placements(rules, Copilot, S.Flaps1)).toHaveLength(0)
    expect(placements(rules, Copilot, S.Flaps2)).toHaveLength(1)
  })

  it('deploys switches and moves the markers, only once', () => {
    startRound(rules, [1, 2, 4, 6], [1, 2, 4, 6])
    place(rules, S.LandingGear1, 1)
    place(rules, S.Flaps1, 2)
    place(rules, S.Brakes1, 2)
    const flight = flightOf(rules)
    expect(flight.getAerodynamicsMarker(Pilot).getItem()!.location.x).toBe(5)
    expect(flight.getAerodynamicsMarker(Copilot).getItem()!.location.x).toBe(9)
    expect(flight.brakeMarker.getItem()!.location.x).toBe(2)
    expect(flight.isDeployed(S.LandingGear1)).toBe(true)
    // Next round: the space can be played again without effect
    rules
      .material(MaterialType.Die)
      .getItems()
      .forEach((die) => (die.location = { type: LocationType.PlayerDice, player: die.id, x: die.location.x, rotation: 1 }))
    rules.game.rule = { id: RuleId.PlaceDice, player: Pilot }
    place(rules, S.LandingGear1, 1)
    expect(flightOf(rules).getAerodynamicsMarker(Pilot).getItem()!.location.x).toBe(5)
  })

  it('tilts towards the highest die, and spins at 3', () => {
    startRound(rules, [5, 1, 1, 1], [3, 1, 1, 1])
    place(rules, S.PilotAxis, 5)
    expect(flightOf(rules).tilt).toBe(0)
    place(rules, S.CopilotAxis, 3)
    expect(flightOf(rules).tilt).toBe(-2)
    const other = newGame()
    startRound(other, [1, 1, 1, 1], [6, 1, 1, 1])
    place(other, S.PilotAxis, 1)
    place(other, S.CopilotAxis, 6)
    expect(other.game.rule).toBeUndefined()
    expect(other.result).toBe(GameResult.Spin)
  })

  it.each([
    [1, 3, 0],
    [2, 3, 1],
    [4, 4, 1],
    [3, 6, 2]
  ])('advances with engines %i + %i by %i', (pilot, copilot, advance) => {
    startRound(rules, [pilot, 1, 1, 1], [copilot, 1, 1, 1])
    place(rules, S.PilotEngine, pilot)
    place(rules, S.CopilotEngine, copilot)
    expect(flightOf(rules).position).toBe(advance)
  })

  it('collides with a plane in the space left, even when flying through', () => {
    moveTrack(MaterialType.ApproachTrack, 1)
    startRound(rules, [6, 1, 1, 1], [6, 1, 1, 1])
    place(rules, S.PilotEngine, 6)
    place(rules, S.CopilotEngine, 6)
    expect(rules.result).toBe(GameResult.Collision)
    expect(flightOf(rules).position).toBe(2)
  })

  it('loses when flying past the airport', () => {
    removePlanes()
    moveTrack(MaterialType.ApproachTrack, 5)
    startRound(rules, [6, 1, 1, 1], [6, 1, 1, 1])
    place(rules, S.PilotEngine, 6)
    place(rules, S.CopilotEngine, 6)
    expect(rules.result).toBe(GameResult.Overshoot)
  })

  it('clears one plane with the radio, counting from the current position', () => {
    startRound(rules, [4, 1, 1, 1], [4, 1, 1, 1])
    place(rules, S.PilotRadio, 4)
    expect(flightOf(rules).getPlanes(3).getQuantity()).toBe(1)
    place(rules, S.CopilotRadio1, 4)
    expect(flightOf(rules).getPlanes(3).length).toBe(0)
    place(rules, S.Concentration1, 1)
    place(rules, S.CopilotRadio2, 1)
    expect(flightOf(rules).planes.getQuantity()).toBe(7)
  })

  it('gains and spends coffee, within 1 to 6', () => {
    startRound(rules, [3, 6, 1, 1], [1, 1, 1, 1])
    place(rules, S.Concentration1, 1)
    expect(flightOf(rules).coffees.getQuantity()).toBe(1)
    setCoffee(rules, 3)
    place(rules, S.Concentration2, 1)
    expect(flightOf(rules).coffees.getQuantity()).toBe(3)
    const values = new Set(placements(rules, Pilot, S.PilotRadio).map((move: any) => move.location.rotation))
    expect([...values].sort()).toEqual([1, 2, 3, 4, 5, 6])
    place(rules, S.Brakes1, 2)
    expect(flightOf(rules).coffees.getQuantity()).toBe(2)
    expect(flightOf(rules).brakeMarker.getItem()!.location.x).toBe(2)
  })
})

describe('Reroll', () => {
  it('can be taken back until a player chooses dice', () => {
    startRound(rules, [1, 1, 1, 1], [2, 2, 2, 2])
    const act = (playerId: number, move: MaterialMove) => {
      const action = { playerId, move, consequences: [] as MaterialMove[] }
      const queue = rules.play(move)
      while (queue.length) {
        const consequence = rules.randomize(queue.shift()!) as MaterialMove
        action.consequences.push(consequence)
        queue.unshift(...rules.play(consequence))
      }
      return action
    }
    // Out of turn too
    const spend = act(Copilot, rules.getLegalMoves(Copilot).find(isDeleteItemType(MaterialType.RerollToken))!)
    expect(rules.game.rule?.id).toBe(RuleId.Reroll)
    expect(rules.canUndo(spend, [])).toBe(true)
    const keep = act(Pilot, rules.getLegalMoves(Pilot).find(isEndPlayerTurn)!)
    expect(rules.canUndo(spend, [keep])).toBe(false)
  })

  it('can be spent by the player who is not active, and gives the turn back', () => {
    startRound(rules, [1, 2, 3, 4], [1, 2, 3, 4])
    const token = rules.getLegalMoves(Copilot)
    expect(token).toHaveLength(1)
    play(rules, token[0])
    expect(rules.game.rule?.id).toBe(RuleId.Reroll)
    expect(flightOf(rules).rerollTokens.length).toBe(0)
    play(rules, rules.getLegalMoves(Pilot)[0])
    expect(
      flightOf(rules)
        .getPlayerDice(Pilot)
        .filter((die) => !!die.selected).length
    ).toBe(1)
    for (const player of [Pilot, Copilot]) {
      const moves = rules.getLegalMoves(player)
      play(rules, moves[moves.length - 1])
    }
    expect(rules.game.rule).toMatchObject({ id: RuleId.PlaceDice, player: Pilot })
    const flight = flightOf(rules)
    expect(flight.getPlayerDice(Pilot).filter((die) => !!die.selected).length).toBe(0)
    expect(
      flight
        .getPlayerDice(Pilot)
        .getItems()
        .slice(1)
        .map((die) => die.location.rotation)
    ).toEqual([2, 3, 4])
    expect(
      flight
        .getPlayerDice(Copilot)
        .getItems()
        .map((die) => die.location.rotation)
    ).toEqual([1, 2, 3, 4])
  })

  it('can keep all the dice while some are selected', () => {
    startRound(rules, [1, 2, 3, 4], [1, 2, 3, 4])
    play(rules, rules.getLegalMoves(Copilot)[0])
    const keepAll = () => rules.getLegalMoves(Pilot).find(isCustomMoveType(CustomMoveType.KeepAllDice))
    expect(keepAll()).toBeUndefined()
    for (let i = 0; i < 2; i++) play(rules, rules.getLegalMoves(Pilot)[0])
    play(rules, keepAll()!)
    expect(rules.isTurnToPlay(Pilot)).toBe(false)
    expect(rules.isTurnToPlay(Copilot)).toBe(true)
    const dice = flightOf(rules).getPlayerDice(Pilot).getItems()
    expect(dice.map((die) => die.location.rotation)).toEqual([1, 2, 3, 4])
    expect(dice.some((die) => die.selected)).toBe(false)
  })
})

describe('End of the round', () => {
  it('descends, gives the dice back and changes the first player', () => {
    playRound([1, 1])
    expect(rules.game.rule?.id).toBe(RuleId.Briefing)
    expect(flightOf(rules).altitude).toBe(1)
    expect(flightOf(rules).getPlayerDice(Pilot).length).toBe(4)
    expect(flightOf(rules).getPlayerDice(Copilot).length).toBe(4)
    for (const player of [Pilot, Copilot]) play(rules, rules.getLegalMoves(player)[0])
    expect(rules.getActivePlayer()).toBe(Copilot)
  })

  it('loses without both dice on the engines', () => {
    startRound(rules, [3, 1, 1, 1], [3, 1, 1, 1])
    for (const [space, value] of [
      [S.PilotAxis, 3],
      [S.CopilotAxis, 3],
      [S.PilotRadio, 1],
      [S.CopilotRadio1, 1],
      [S.LandingGear1, 1],
      [S.Flaps1, 1],
      [S.Concentration1, 1]
    ]) {
      place(rules, space, value)
    }
    expect(rules.result).toBe(GameResult.MissingMandatoryDice)
  })

  it('loses as soon as a player has fewer dice than mandatory spaces', () => {
    startRound(rules, [1, 1, 1, 1], [1, 1, 1, 1])
    placeAll(rules, [S.PilotRadio, 1], [S.CopilotAxis, 1], [S.LandingGear1, 1], [S.CopilotEngine, 1])
    expect(rules.result).toBeUndefined()
    place(rules, S.Concentration1, 1)
    expect(rules.result).toBe(GameResult.MissingMandatoryDice)
    expect(flightOf(rules).getPlayerDice(Pilot).length).toBe(1)
  })

  it('crashes when the ground comes before the airport', () => {
    moveTrack(MaterialType.AltitudeTrack, 5)
    playRound([1, 1])
    expect(rules.result).toBe(GameResult.CrashBeforeAirport)
  })
})

describe('Landing', () => {
  beforeEach(() => {
    moveTrack(MaterialType.AltitudeTrack, 6)
    moveTrack(MaterialType.ApproachTrack, 6)
    removePlanes()
    rules
      .material(MaterialType.Switch)
      .getItems()
      .forEach((item) => (item.location.rotation = true))
    rules.material(MaterialType.BrakeMarker).getItem()!.location.x = 2
  })

  it('wins when everything is ready', () => {
    playRound([1, 1])
    expect(rules.game.rule).toBeUndefined()
    expect(rules.result).toBe(GameResult.Landed)
    expect(new LandingHelper(rules.game).missing).toBeUndefined()
  })

  it('fails when the speed is not lower than the brakes', () => {
    playRound([1, 2])
    expect(rules.result).toBe(GameResult.TooFast)
    expect(new LandingHelper(rules.game).missing).toBe(LandingCondition.Speed)
  })

  it('fails with a tilted plane, a plane on the track or a missing flap', () => {
    for (const [missing, spoil] of [
      [LandingCondition.Axis, () => (rules.material(MaterialType.AxisDial).getItem()!.location.x = 1)],
      [LandingCondition.Planes, () => (rules.game.items[MaterialType.PlaneToken] = [{ location: { type: LocationType.ApproachSpace, x: 6 } }])],
      [LandingCondition.Flaps, () => (flightOf(rules).getSwitch(S.Flaps4).getItem()!.location.rotation = false)]
    ] as const) {
      const saved = JSON.stringify(rules.game)
      spoil()
      playRound([1, 1])
      expect(rules.result).toBe(GameResult.LandingFailed)
      expect(new LandingHelper(rules.game).missing).toBe(missing)
      rules = new SkyTeamRules(JSON.parse(saved))
    }
  })
})
