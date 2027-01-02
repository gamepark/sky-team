import { isCustomMoveType, isEndPlayerTurn } from '@gamepark/rules-api'
import { describe, expect, it } from 'vitest'
import { GameResult } from '../GameResult'
import { Ability } from '../material/Ability'
import { trafficDie } from '../material/constants'
import { DiceSpace } from '../material/DiceSpace'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { Scenario } from '../material/Scenario'
import { CustomMoveType } from '../rules/CustomMoveType'
import { RuleId } from '../rules/RuleId'
import { SkyTeamRules } from '../SkyTeamRules'
import { chooseAbilities, Copilot, flightOf, itemOf, newGame, Pilot, place, placeAll, placements, play, setCoffee, startRound } from './testUtils'

const S = DiceSpace

const start = (ability: Ability, pilot = [3, 3, 3, 3], copilot = [3, 3, 3, 3]) => {
  const rules = newGame(Scenario.PrgGreen)
  chooseAbilities(rules, ability, ability === Ability.Adaptation ? Ability.Control : Ability.Adaptation)
  startRound(rules, pilot, copilot)
  return rules
}
const values = (rules: SkyTeamRules, player: number) =>
  flightOf(rules)
    .getPlayerDice(player)
    .getItems()
    .map((die) => die.location.rotation)
const swaps = (rules: SkyTeamRules, player: number) => rules.getLegalMoves(player).filter((move: any) => move.location?.type === LocationType.SwapSpace)

describe('Choice of the abilities', () => {
  it('needs the right number of cards, and the agreement of both players', () => {
    const rules = newGame(Scenario.PrgGreen)
    const add = (player: number) => rules.getLegalMoves(player).find(isCustomMoveType(CustomMoveType.ChooseAbility))
    const confirm = (player: number) => rules.getLegalMoves(player).find(isEndPlayerTurn)
    play(rules, add(Pilot)!)
    expect(confirm(Pilot)).toBeUndefined()
    play(rules, add(Copilot)!)
    const [first, second] = flightOf(rules).chosenAbilities
    play(rules, add(Pilot)!)
    expect(flightOf(rules).chosenAbilities).toHaveLength(2)
    expect(flightOf(rules).chosenAbilities).not.toContain(first)
    expect(flightOf(rules).chosenAbilities).toContain(second)
    play(rules, confirm(Pilot)!)
    expect(rules.isTurnToPlay(Pilot)).toBe(false)
    play(rules, rules.getLegalMoves(Copilot).find(isCustomMoveType(CustomMoveType.RemoveAbility))!)
    expect(rules.isTurnToPlay(Pilot)).toBe(true)
    play(rules, add(Copilot)!)
    play(rules, confirm(Pilot)!)
    expect(rules.material(MaterialType.AbilityCard).length).toBe(0)
    play(rules, confirm(Copilot)!)
    expect(rules.game.rule?.id).toBe(RuleId.Briefing)
    expect(rules.material(MaterialType.AbilityCard).length).toBe(2)
  })
})

describe('Anticipation', () => {
  const rerolls = (rules: SkyTeamRules, player: number) => rules.getLegalMoves(player).filter((move: any) => move.data !== undefined)

  it('rolls one die of the first player again, once, before their first die', () => {
    const rules = start(Ability.Anticipation)
    expect(rerolls(rules, Copilot)).toHaveLength(0)
    expect(rerolls(rules, Pilot)).toHaveLength(4)
    play(rules, rerolls(rules, Pilot)[0])
    expect(rerolls(rules, Pilot)).toHaveLength(0)
    expect(rules.getActivePlayer()).toBe(Pilot)
  })

  it('is too late after the first die', () => {
    const rules = start(Ability.Anticipation)
    place(rules, S.PilotAxis, 3)
    place(rules, S.CopilotAxis, 3)
    expect(rerolls(rules, Pilot)).toHaveLength(0)
  })
})

describe('Adaptation', () => {
  const flips = (rules: SkyTeamRules, player: number) => rules.getLegalMoves(player).filter((move: any) => move.location?.type === LocationType.PlayerDice)

  it('turns a die once per game for each player, even out of their turn', () => {
    const rules = start(Ability.Adaptation, [1, 3, 3, 3], [2, 3, 3, 3])
    play(
      rules,
      flips(rules, Copilot).find((move: any) => move.location.rotation === 5)!
    )
    expect(values(rules, Copilot).sort()).toEqual([3, 3, 3, 5])
    expect(flips(rules, Copilot)).toHaveLength(0)
    expect(flips(rules, Pilot)).toHaveLength(4)
    expect(rules.getActivePlayer()).toBe(Pilot)
  })

  it('does not tell the other player the new value', () => {
    const rules = start(Ability.Adaptation, [1, 1, 1, 1])
    expect(rules.getMoveView(flips(rules, Pilot)[0], Copilot)).not.toHaveProperty('location.rotation')
    expect(rules.getMoveView(flips(rules, Pilot)[0], Pilot)).toHaveProperty('location.rotation', 6)
  })
})

describe('Mastery', () => {
  it('gives a reroll token for two equal dice on the engines, up to the 2 of the box', () => {
    const rules = start(Ability.Mastery, [1, 3, 3, 3], [1, 3, 3, 3])
    expect(flightOf(rules).rerollTokens.getQuantity()).toBe(1)
    placeAll(rules, [S.PilotEngine, 1], [S.CopilotEngine, 1])
    // The second token is still on the altitude track
    expect(flightOf(rules).rerollTokens.getQuantity()).toBe(1)
    const other = start(Ability.Mastery, [1, 3, 3, 3], [1, 3, 3, 3])
    other.game.items[MaterialType.RerollToken] = []
    placeAll(other, [S.PilotEngine, 1], [S.CopilotEngine, 1])
    expect(flightOf(other).rerollTokens.getQuantity()).toBe(1)
  })
})

describe('Control', () => {
  it('gives a coffee for two equal dice on the axis', () => {
    const rules = start(Ability.Control)
    placeAll(rules, [S.PilotAxis, 3], [S.CopilotAxis, 3])
    expect(flightOf(rules).coffees.getQuantity()).toBe(1)
  })
})

describe('Synchronization', () => {
  it('makes the copilot place the traffic die anywhere, once per round', () => {
    const rules = start(Ability.Synchronization, [1, 3, 3, 3], [1, 3, 3, 3])
    placeAll(rules, [S.LandingGear1, 1], [S.Flaps1, 1])
    expect(rules.game.rule?.id).toBe(RuleId.PlaceTrafficDie)
    expect(rules.getActivePlayer()).toBe(Copilot)
    const move = placements(rules, Copilot, S.PilotAxis)[0]
    play(rules, move)
    expect(rules.game.rule?.id).toBe(RuleId.PlaceDice)
    expect(rules.getActivePlayer()).toBe(Pilot)
    expect(placements(rules, Pilot, S.PilotAxis)).toHaveLength(0)
    place(rules, S.LandingGear2, 3)
    expect(rules.game.rule?.id).toBe(RuleId.PlaceDice)
  })

  it('can still save a round with a die too few, until its die is placed elsewhere', () => {
    const rules = start(Ability.Synchronization, [1, 3, 3, 3], [1, 3, 3, 3])
    placeAll(rules, [S.PilotRadio, 3], [S.CopilotAxis, 3], [S.Concentration1, 3], [S.CopilotEngine, 3], [S.LandingGear1, 1])
    expect(rules.result).toBeUndefined()
    place(rules, S.Flaps1, 1)
    expect(rules.game.rule?.id).toBe(RuleId.PlaceTrafficDie)
    play(rules, placements(rules, Copilot, S.CopilotRadio1)[0])
    expect(rules.result).toBe(GameResult.MissingMandatoryDice)
  })

  it('brings the traffic die back at the end of the round', () => {
    const rules = start(Ability.Synchronization, [1, 3, 1, 3], [1, 3, 1, 3])
    placeAll(rules, [S.LandingGear1, 1], [S.Flaps1, 1])
    setCoffee(rules, 3)
    play(rules, placements(rules, Copilot, S.CopilotRadio1)[0])
    placeAll(rules, [S.PilotAxis, 3], [S.CopilotAxis, 3], [S.PilotEngine, 1], [S.CopilotEngine, 1], [S.LandingGear2, 3], [S.CopilotRadio2, 3])
    expect(rules.game.rule?.id).toBe(RuleId.Briefing)
    expect(rules.material(MaterialType.Die).id(trafficDie).getItem()?.location.type).toBe(LocationType.TrafficDieSpot)
  })
})

describe('Working together', () => {
  it('exchanges two values, then the turn goes on', () => {
    const rules = start(Ability.WorkingTogether, [1, 3, 3, 3], [6, 4, 4, 4])
    // Out of turn
    play(
      rules,
      swaps(rules, Copilot).find((move: any) => move.location.rotation === 6)!
    )
    expect(rules.game.rule?.id).toBe(RuleId.SwapDice)
    expect(rules.getActivePlayer()).toBe(Pilot)
    play(
      rules,
      swaps(rules, Pilot).find((move: any) => move.location.rotation === 1)!
    )
    expect(rules.game.rule?.id).toBe(RuleId.PlaceDice)
    expect(rules.getActivePlayer()).toBe(Pilot)
    expect(values(rules, Pilot).sort()).toEqual([3, 3, 3, 6])
    expect(values(rules, Copilot).sort()).toEqual([1, 4, 4, 4])
    expect(swaps(rules, Pilot)).toHaveLength(0)
  })

  it('takes the last die of the other player without asking', () => {
    const rules = start(Ability.WorkingTogether, [1, 3, 3, 3], [6, 4, 4, 4])
    rules
      .material(MaterialType.Die)
      .location(LocationType.PlayerDice)
      .player(Pilot)
      .filter((die) => die.location.rotation !== 1)
      .getItems()
      .forEach((die) => (die.location = { type: LocationType.SpentDice }))
    play(
      rules,
      swaps(rules, Copilot).find((move: any) => move.location.rotation === 6)!
    )
    expect(rules.game.rule?.id).toBe(RuleId.PlaceDice)
    expect(values(rules, Pilot)).toEqual([6])
    expect(values(rules, Copilot).sort()).toEqual([1, 4, 4, 4])
  })

  it('needs a die on both sides', () => {
    const rules = start(Ability.WorkingTogether)
    for (const die of flightOf(rules).getPlayerDice(Copilot).getItems()) die.location = { type: LocationType.SpentDice }
    expect(swaps(rules, Pilot)).toHaveLength(0)
    expect(itemOf(rules, MaterialType.AbilityCard)).toBeDefined()
  })
})
