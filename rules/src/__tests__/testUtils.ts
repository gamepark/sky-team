import { isCustomMoveType, isEndPlayerTurn, MaterialItem, MaterialMove } from '@gamepark/rules-api'
import { DiceSpace } from '../material/DiceSpace'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { Ability } from '../material/Ability'
import { Scenario } from '../material/Scenario'
import { PlayerRole } from '../PlayerRole'
import { CustomMoveType } from '../rules/CustomMoveType'
import { FlightHelper } from '../rules/helpers/FlightHelper'
import { RuleId } from '../rules/RuleId'
import { SkyTeamRules } from '../SkyTeamRules'
import { SkyTeamSetup } from '../SkyTeamSetup'

export const { Pilot, Copilot } = PlayerRole

export const newGame = (scenario?: Scenario) => new SkyTeamRules(new SkyTeamSetup().setup({ players: [{ id: Pilot }, { id: Copilot }], scenario }))

/** Plays a move and its consequences the way the server does: depth first */
export const play = (rules: SkyTeamRules, move: MaterialMove) => {
  const queue: MaterialMove[] = [move]
  while (queue.length) queue.unshift(...rules.play(rules.randomize(queue.shift()!)))
}

export const flightOf = (rules: SkyTeamRules) => new FlightHelper(rules.game)

export const setDice = (rules: SkyTeamRules, player: PlayerRole, values: number[]) => {
  flightOf(rules)
    .getPlayerDice(player)
    .getItems()
    .forEach((die, i) => (die.location.rotation = values[i]))
}

/** Starts the round with known dice */
export const startRound = (rules: SkyTeamRules, pilot: number[], copilot: number[]) => {
  if (rules.game.rule?.id === RuleId.Briefing) {
    for (const player of [Pilot, Copilot]) play(rules, rules.getLegalMoves(player)[0])
  }
  setDice(rules, Pilot, pilot)
  setDice(rules, Copilot, copilot)
}

export const placements = (rules: SkyTeamRules, player: PlayerRole, space: DiceSpace, value?: number) =>
  rules
    .getLegalMoves(player)
    .filter((move: any) => move.itemType === MaterialType.Die && move.location?.id === space && (value === undefined || move.location.rotation === value))

/** The active player places a die showing this value, without coffee when they have one */
export const place = (rules: SkyTeamRules, space: DiceSpace, value: number) => {
  const player = rules.getActivePlayer()!
  const moves = placements(rules, player, space, value)
  const exact = moves.find((move: any) => rules.material(MaterialType.Die).getItem(move.itemIndex).location.rotation === value)
  const move = exact ?? moves[0]
  if (!move) throw new Error(`${PlayerRole[player]} cannot place a ${value} on ${DiceSpace[space]} in ${RuleId[rules.game.rule!.id]}`)
  play(rules, move)
}

export const setQuantity = (rules: SkyTeamRules, type: MaterialType, location: MaterialItem['location'], quantity: number) => {
  rules.game.items[type] = quantity ? [{ quantity, location }] : []
}

export const setCoffee = (rules: SkyTeamRules, quantity: number) => setQuantity(rules, MaterialType.CoffeeToken, { type: LocationType.CoffeeReserve }, quantity)

/** Chooses these abilities, then goes to the briefing */
export const chooseAbilities = (rules: SkyTeamRules, ...abilities: Ability[]) => {
  for (const ability of abilities) {
    play(
      rules,
      rules.getLegalMoves(Pilot).find((move) => isCustomMoveType(CustomMoveType.ChooseAbility)(move) && move.data === ability)!
    )
  }
  for (const player of [Pilot, Copilot]) play(rules, rules.getLegalMoves(player).find(isEndPlayerTurn)!)
}

export const itemOf = (rules: SkyTeamRules, type: MaterialType) => rules.material(type).getItem<number>()!

/** The players place these dice in turn, as [space, value] */
export const placeAll = (rules: SkyTeamRules, ...dice: [DiceSpace, number][]) => dice.forEach(([space, value]) => place(rules, space, value))
