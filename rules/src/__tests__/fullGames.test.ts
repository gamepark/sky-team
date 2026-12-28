import { getEnumValues, isCustomMoveType, isMoveItemType, MaterialMove } from '@gamepark/rules-api'
import { describe, expect, it } from 'vitest'
import { DiceSpace } from '../material/DiceSpace'
import { MaterialType } from '../material/MaterialType'
import { Scenario } from '../material/Scenario'
import { PlayerRole } from '../PlayerRole'
import { CustomMoveType } from '../rules/CustomMoveType'
import { RuleId } from '../rules/RuleId'
import { SkyTeamRules } from '../SkyTeamRules'
import { Copilot, flightOf, newGame, Pilot, setCoffee, startRound } from './testUtils'

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value))
const players = [Pilot, Copilot]
/** Pilot, copilot, and a spectator */
const viewers: (PlayerRole | undefined)[] = [...players, undefined]

/** Plays on the server and, with what each viewer is told, on each screen */
class Table {
  rules: SkyTeamRules
  screens: SkyTeamRules[]

  constructor(scenario?: Scenario) {
    this.rules = newGame(scenario)
    this.screens = viewers.map((viewer) => new SkyTeamRules(clone(this.rules.getView(viewer))))
  }

  play(move: MaterialMove, player: PlayerRole) {
    const queue: MaterialMove[] = [move]
    let first = true
    while (queue.length) {
      const next = this.rules.randomize(queue.shift()!, first ? player : undefined)
      first = false
      viewers.forEach((viewer, i) => this.screens[i].play(clone(this.rules.getMoveView(next, viewer))))
      queue.unshift(...this.rules.play(next))
    }
    viewers.forEach((viewer, i) => expect(clone(this.screens[i].game)).toEqual(clone(this.rules.getView(viewer))))
  }
}

describe('Full games', { timeout: 30_000 }, () => {
  const playGame = (choose: (moves: MaterialMove[], rules: SkyTeamRules) => MaterialMove, scenario?: Scenario) => {
    const table = new Table(scenario)
    const dice = table.rules.material(MaterialType.Die).length
    let actions = 0
    let rounds = 0
    while (table.rules.game.rule) {
      const active = players.filter((player) => table.rules.isTurnToPlay(player))
      const legalMoves = (player: PlayerRole) => table.rules.getLegalMoves(player).filter((move) => !isCustomMoveType(CustomMoveType.TimeUp)(move))
      expect(active.length).toBeGreaterThan(0)
      for (const player of active) expect(legalMoves(player).length).toBeGreaterThan(0)
      const movers = players.filter((player) => legalMoves(player).length)
      const player = movers[Math.floor(Math.random() * movers.length)]
      table.play(choose(legalMoves(player), table.rules), player)
      expect(table.rules.material(MaterialType.Die).length).toBe(dice)
      expect(++actions).toBeLessThan(2000)
      rounds = flightOf(table.rules).altitude + 1
    }
    expect(table.rules.result).toBeDefined()
    return { result: table.rules.result!, rounds }
  }

  const random = (moves: MaterialMove[]) => moves[Math.floor(Math.random() * moves.length)]

  /** Keeps the plane level and clears the way: enough to fly to the last rounds */
  const careful = (moves: MaterialMove[], rules: SkyTeamRules) => {
    const flight = flightOf(rules)
    const score = (move: MaterialMove) => {
      if (!isMoveItemType(MaterialType.Die)(move)) return Math.random() - (rules.game.rule?.id === RuleId.PlaceDice ? 50 : 0)
      const value = move.location.rotation!
      const other = (space: DiceSpace) => flight.placedDice.locationId(space).getItem()?.location.rotation
      const spin = (pilot: number, copilot: number) => Math.abs(flight.tilt + copilot - pilot)
      const engines = (engine?: number) => {
        if (engine === undefined) return 5 - value
        const speed = engine + value
        const steps = speed + flight.wind <= 4 ? 0 : speed + flight.wind <= 8 ? 1 : 2
        const blocked = Array.from({ length: steps }, (_, i) => flight.position + i).some((x) => x >= flight.airport || flight.getPlanes(x).length)
        return blocked ? -100 : steps * 5
      }
      switch (move.location.id as DiceSpace) {
        case DiceSpace.PilotAxis: {
          const copilot = other(DiceSpace.CopilotAxis)
          return copilot === undefined ? 20 - Math.abs(value - 3.5) : 20 - 10 * spin(value, copilot)
        }
        case DiceSpace.CopilotAxis: {
          const pilot = other(DiceSpace.PilotAxis)
          return pilot === undefined ? 20 - Math.abs(value - 3.5) : 20 - 10 * spin(pilot, value)
        }
        case DiceSpace.PilotEngine:
          return 10 + engines(other(DiceSpace.CopilotEngine))
        case DiceSpace.CopilotEngine:
          return 10 + engines(other(DiceSpace.PilotEngine))
        case DiceSpace.PilotRadio:
        case DiceSpace.CopilotRadio1:
        case DiceSpace.CopilotRadio2:
          return flight.getPlanes(flight.position + value - 1).length ? 9 - value : 0
        default:
          return 3 * Math.random()
      }
    }
    return moves.map((move) => ({ move, score: score(move) })).reduce((best, next) => (next.score > best.score ? next : best)).move
  }

  it('always end, with the same state on every screen', () => {
    for (let i = 0; i < 100; i++) playGame(random)
  })

  it('go through every round, with the same state on every screen', () => {
    const games = Array.from({ length: 80 }, () => playGame(careful))
    expect(Math.max(...games.map(({ rounds }) => rounds))).toBe(7)
    expect(new Set(games.map(({ result }) => result)).size).toBeGreaterThan(2)
  })

  it.each(getEnumValues(Scenario).map((scenario) => [Scenario[scenario], scenario] as const))(
    '%s: always end, with the same state on every screen',
    (_, scenario) => {
      for (let i = 0; i < 6; i++) playGame(random, scenario)
      for (let i = 0; i < 6; i++) playGame(careful, scenario)
    }
  )

  it('never tells the other player what was rolled', () => {
    const table = new Table()
    for (const player of players) table.play(table.rules.getLegalMoves(player)[0], player)
    const [, copilotScreen, spectator] = table.screens
    for (const screen of [copilotScreen, spectator]) {
      for (const die of screen.material(MaterialType.Die).player(Pilot).getItems()) expect(die.location.rotation).toBeUndefined()
    }
    for (const die of copilotScreen.material(MaterialType.Die).player(Copilot).getItems()) expect(die.location.rotation).toBeDefined()
  })

  it('hides the value rolled when coffee changes it', () => {
    const rules = newGame()
    startRound(rules, [5, 5, 5, 5], [1, 1, 1, 1])
    setCoffee(rules, 2)
    const move = rules.getLegalMoves(Pilot).find((move: any) => move.location?.rotation === 3)!
    const view = rules.getMoveView(rules.randomize(move, Pilot), Copilot)
    expect(JSON.stringify(view)).not.toContain('5,"')
    expect(view).toMatchObject({ location: { rotation: 3 }, reveal: {} })
    const screen = new SkyTeamRules(clone(rules.getView(Copilot)))
    screen.play(view)
    expect(screen.material(MaterialType.Die).getItem((view as any).itemIndex).location.rotation).toBe(3)
  })
})
