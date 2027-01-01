import {
  isCustomMoveType,
  isDeleteItemType,
  isEndPlayerTurn,
  isMoveItemType,
  isSelectItemType,
  MaterialGame,
  MaterialMove,
  RandomBot
} from '@gamepark/rules-api'
import { maxBy, randomInt, range, sumBy } from 'es-toolkit'
import { Ability } from '../material/Ability'
import { DiceSpace, DiceSpaces } from '../material/DiceSpace'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { PlayerRole } from '../PlayerRole'
import { CustomMoveType } from '../rules/CustomMoveType'
import { FlightHelper } from '../rules/helpers/FlightHelper'
import { PlaceDiceRule } from '../rules/PlaceDiceRule'
import { RuleId } from '../rules/RuleId'
import { SkyTeamRules } from '../SkyTeamRules'
import { Plan, RoundPlanner, weights } from './RoundPlanner'

type Game = MaterialGame<PlayerRole, MaterialType, LocationType>
type Move = MaterialMove<PlayerRole, MaterialType, LocationType>

/** From the most useful to the bot to the least */
const favoriteAbilities = [Ability.Adaptation, Ability.Control, Ability.Mastery, Ability.Anticipation, Ability.Synchronization, Ability.WorkingTogether]

/** Rolls imagined for each choice of dice to reroll */
const REROLL_SAMPLES = 10
const ANTICIPATION_GAIN = 2

/** A crewmate who flies the plane: the same information as a player, without the dice of the other one */
export class SkyTeamBot extends RandomBot<Game, Move, PlayerRole> {
  private hasProposedAbilities = false

  constructor(player: PlayerRole) {
    super(SkyTeamRules, player)
  }

  /** The choice of the abilities is left to a human crewmate: two bots decide by themselves */
  override run(game: Game, isAloneWithBots = true): Move[] {
    const rules = new SkyTeamRules(new SkyTeamRules(game).getView(this.player) as Game)
    const legalMoves = rules.getLegalMoves(this.player) as Move[]
    if (rules.game.rule?.id === RuleId.ChooseAbilities) return this.chooseAbilities(rules, legalMoves, isAloneWithBots)
    if (legalMoves.length < 2) return legalMoves
    switch (rules.game.rule?.id) {
      case RuleId.PlaceDice:
        return [this.placeDie(rules, legalMoves)]
      case RuleId.Reroll:
        return this.reroll(rules, legalMoves)
      case RuleId.SwapDice:
        return [this.swapDie(rules, legalMoves)]
      default:
        return [this.placeOne(rules, legalMoves)]
    }
  }

  /** Agrees with the abilities once they are chosen. Between bots, proposes some once. */
  private chooseAbilities(rules: SkyTeamRules, legalMoves: Move[], isAloneWithBots: boolean): Move[] {
    const confirm = legalMoves.filter((move) => isEndPlayerTurn(move))
    if (confirm.length) return confirm
    if (!isAloneWithBots || this.hasProposedAbilities) return []
    this.hasProposedAbilities = true
    const flight = new FlightHelper(rules.game)
    return favoriteAbilities
      .flatMap(
        (ability) => legalMoves.find((move) => isCustomMoveType<CustomMoveType, Ability>(CustomMoveType.ChooseAbility)(move) && move.data === ability) ?? []
      )
      .slice(0, flight.scenario.abilities - flight.chosenAbilities.length)
  }

  private placeDie(rules: SkyTeamRules, legalMoves: Move[]): Move {
    const flight = new FlightHelper(rules.game)
    const indexes = flight.getPlayerDice(this.player).getIndexes()
    const dice = this.getDice(flight)
    const getPlan = this.createPlanner(flight)
    const plan = getPlan(dice)

    const rerollToken = legalMoves.find((move) => isDeleteItemType(MaterialType.RerollToken)(move))
    if (rerollToken && plan.score < 0 && this.getBestReroll(dice, getPlan).score > plan.score + (flight.isLastRound ? 5 : weights.reroll)) return rerollToken

    const flips = legalMoves.filter((move) => isMoveItemType(MaterialType.Die)(move) && move.location.type === LocationType.PlayerDice)
    const flip = maxBy(
      flips.map((move) => ({ move, score: getPlan(dice.map((die, i) => (indexes[i] === (move as { itemIndex: number }).itemIndex ? 7 - die : die))).score })),
      ({ score }) => score
    )
    if (flip && flip.score > plan.score + (flight.isLastRound ? 1 : weights.adaptation)) return flip.move

    // One die against an unknown one: rolled again, or exchanged with the other player
    const getUnknown = (move: Move, itemIndex: number, gain: number) => {
      const index = indexes.indexOf(itemIndex)
      const scores = range(1, 7).map(
        (value) =>
          getPlan(
            dice.map((die, i) => (i === index ? value : die)),
            true
          ).score
      )
      return { move, score: sumBy(scores, (score) => score) / scores.length - gain }
    }
    const unknown = maxBy(
      legalMoves.flatMap((move) => {
        if (isCustomMoveType<CustomMoveType, number>(CustomMoveType.Anticipate)(move)) return getUnknown(move, move.data!, ANTICIPATION_GAIN)
        if (isMoveItemType(MaterialType.Die)(move) && move.location.type === LocationType.SwapSpace) return getUnknown(move, move.itemIndex, weights.swap)
        return []
      }),
      ({ score }) => score
    )
    if (unknown && unknown.score > plan.score) return unknown.move

    const planner = new RoundPlanner(flight, this.player)
    const next = [...plan.placements].sort((a, b) => planner.getPriority(a) - planner.getPriority(b))[0]
    const planned =
      next &&
      legalMoves.find(
        (move) =>
          isMoveItemType(MaterialType.Die)(move) &&
          move.location.type === LocationType.DiceSpace &&
          move.itemIndex === indexes[next.die] &&
          move.location.id === next.space &&
          move.location.rotation === next.value
      )
    return planned || this.placeOne(rules, legalMoves)
  }

  private getDice(flight: FlightHelper) {
    return flight
      .getPlayerDice(this.player)
      .getItems()
      .map((die) => die.location.rotation!)
  }

  /** With turbulence, only the next die is known: the others are rolled again once it is placed */
  private createPlanner(flight: FlightHelper) {
    const planner = new RoundPlanner(flight, this.player)
    const placement = new PlaceDiceRule(flight.game)
    const free = placement.getFreeSpaces(this.player)
    // The next switches can follow in the same round
    const following = flight.spaces.filter((space) => {
      const { player, previous } = DiceSpaces[space]
      return player === this.player && previous !== undefined && !flight.isDeployed(space) && !free.includes(space)
    })
    const spaces = [...free, ...following]
    const allowed = new Map(spaces.map((space) => [space, range(1, 7).filter((value) => placement.isValueAllowed(space, value, this.player))]))
    const canPlace = (space: DiceSpace, value: number) => allowed.get(space)!.includes(value)
    const toPlay = flight.getDiceToPlay(this.player)
    return (dice: number[], isQuick = false): Plan => {
      if (!flight.altitudeSpace.turbulence) return planner.getPlan(dice, toPlay, canPlace, spaces, isQuick)
      const plans = dice.map((die, i) => {
        const plan = planner.getPlan([die], toPlay, canPlace, spaces, isQuick)
        return { ...plan, placements: plan.placements.map((placement) => ({ ...placement, die: i })) }
      })
      return (
        maxBy(
          plans.filter((plan) => plan.placements.length),
          ({ score }) => score
        ) ?? plans[0]
      )
    }
  }

  /** The dice to roll again: the average result of each choice */
  private getBestReroll(dice: number[], getPlan: (dice: number[], isQuick?: boolean) => Plan): { score: number; rerolled: boolean[] } {
    const choices = range(1, 2 ** dice.length).map((mask) => dice.map((_, i) => !!(mask & (1 << i))))
    const results = choices.map((rerolled) => ({
      rerolled,
      score:
        sumBy(
          range(REROLL_SAMPLES),
          () =>
            getPlan(
              dice.map((die, i) => (rerolled[i] ? randomInt(1, 7) : die)),
              true
            ).score
        ) / REROLL_SAMPLES
    }))
    return maxBy(results, ({ score }) => score)!
  }

  private reroll(rules: SkyTeamRules, legalMoves: Move[]): Move[] {
    const flight = new FlightHelper(rules.game)
    const confirm = legalMoves.filter((move) => isEndPlayerTurn(move))
    const hand = flight.getPlayerDice(this.player)
    const dice = this.getDice(flight)
    if (!dice.length || hand.getItems().some((die) => die.selected)) return confirm
    const getPlan = this.createPlanner(flight)
    const best = this.getBestReroll(dice, getPlan)
    if (best.score <= getPlan(dice, true).score) return confirm
    const indexes = hand.getIndexes().filter((_, i) => best.rerolled[i])
    return [...legalMoves.filter((move) => isSelectItemType(MaterialType.Die)(move) && indexes.includes(move.itemIndex)), ...confirm]
  }

  /** Gives the die that is missed the least */
  private swapDie(rules: SkyTeamRules, legalMoves: Move[]): Move {
    const flight = new FlightHelper(rules.game)
    const indexes = flight.getPlayerDice(this.player).getIndexes()
    const dice = this.getDice(flight)
    const getPlan = this.createPlanner(flight)
    return maxBy(legalMoves, (move) =>
      isMoveItemType(MaterialType.Die)(move) ? getPlan(dice.filter((_, i) => indexes[i] !== move.itemIndex)).score : -Infinity
    )!
  }

  /** The traffic die, an intern token, or a die without any use: the best space for it alone */
  private placeOne(rules: SkyTeamRules, legalMoves: Move[]): Move {
    const flight = new FlightHelper(rules.game)
    const planner = new RoundPlanner(flight, this.player)
    const getScore = (move: Move) => {
      if (isMoveItemType(MaterialType.InternToken)(move)) {
        return planner.getActionScore(move.location.id as DiceSpace, flight.internTokens.getItem<number>(move.itemIndex).id)
      }
      if (!isMoveItemType(MaterialType.Die)(move) || move.location.type !== LocationType.DiceSpace) return -Infinity
      const coffee = Math.abs(rules.material(MaterialType.Die).getItem(move.itemIndex).location.rotation! - move.location.rotation!)
      return planner.getActionScore(move.location.id as DiceSpace, move.location.rotation!) - coffee * 4
    }
    return maxBy(legalMoves, getScore)!
  }
}
