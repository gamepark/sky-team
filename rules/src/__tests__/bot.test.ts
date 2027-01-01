import { getEnumValues, MaterialMove } from '@gamepark/rules-api'
import { describe, expect, it } from 'vitest'
import * as rulesPackage from '..'
import { SkyTeamBot } from '../bot/SkyTeamBot'
import { GameResult } from '../GameResult'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { Scenario } from '../material/Scenario'
import { SkyTeamRules } from '../SkyTeamRules'
import { Copilot, flightOf, newGame, Pilot, play, startRound } from './testUtils'

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value))

const playFlight = (scenario: Scenario) => {
  const rules = newGame(scenario)
  const bots = [Pilot, Copilot].map((player) => ({ player, bot: new SkyTeamBot(player) }))
  let round = 1
  for (let actions = 0; rules.game.rule; actions++) {
    expect(actions, 'the game ends').toBeLessThan(400)
    const { player, bot } = bots.find(({ player }) => rules.isTurnToPlay(player))!
    const moves = bot.run(clone(rules.game))
    expect(moves.length, 'the bot plays').toBeGreaterThan(0)
    for (const move of moves) {
      expect(rules.isLegalMove(player, move)).toBe(true)
      play(rules, move as MaterialMove)
    }
    round = flightOf(rules).round
  }
  return { result: rules.result!, round, rounds: flightOf(rules).rounds }
}

const fly = (scenario: Scenario, games: number) => {
  const flights = Array.from({ length: games }, () => playFlight(scenario))
  const landed = flights.filter(({ result }) => result === GameResult.Landed).length
  return { landed: landed / games, round: flights.reduce((sum, { round }) => sum + round, 0) / games }
}

describe('Bot', { timeout: 60_000 }, () => {
  it.each(getEnumValues(Scenario))('%s: plays legal moves until the end', (scenario) => {
    fly(scenario, 1)
  })

  it('flies the first scenario to its last rounds, and often lands', () => {
    const { landed, round } = fly(Scenario.YulGreen, 20)
    expect(round).toBeGreaterThan(5)
    expect(landed).toBeGreaterThan(0.3)
  })

  it.each([Scenario.TurbulenceTerYellow, Scenario.TurbulenceTerBlack])('%s: takes the turns without engines', (scenario) => {
    expect(fly(scenario, 20).round).toBeGreaterThan(3)
  })

  it('does not look at the dice of the other player', () => {
    const rules = newGame()
    startRound(rules, [1, 3, 4, 6], [1, 1, 1, 1])
    const other: SkyTeamRules = new SkyTeamRules(clone(rules.game))
    for (const die of other.material(MaterialType.Die).location(LocationType.PlayerDice).player(Copilot).getItems()) die.location.rotation = 6
    const [move] = new SkyTeamBot(Pilot).run(clone(rules.game))
    expect(new SkyTeamBot(Pilot).run(clone(other.game))).toEqual([move])
  })
})

describe('Bot for the platform', () => {
  it('is exported by the package, under the name the platform looks for', () => {
    expect(rulesPackage.SkyTeamBot).toBe(SkyTeamBot)
  })

  it('never changes the real game', () => {
    const rules = newGame()
    startRound(rules, [1, 3, 4, 6], [2, 2, 5, 5])
    const before = clone(rules.game)
    new SkyTeamBot(Pilot).run(rules.game)
    expect(rules.game).toEqual(before)
  })
})
