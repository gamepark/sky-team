import { Ability } from '@gamepark/sky-team/material/Ability'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { CustomMoveType } from '@gamepark/sky-team/rules/CustomMoveType'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { RuleId } from '@gamepark/sky-team/rules/RuleId'
import { isCustomMoveType, isMoveItemType, MaterialGame, MaterialMove, MaterialMoveBuilder } from '@gamepark/rules-api'

/**
 * The ability the player wants to use, chosen on its card: then each of their dice shows what it would become.
 * Like the selected die, it only exists on their screen, in game.view. It is over at the end of the round.
 */
const firstView = 1000

const getView = (ability: Ability, game: MaterialGame) => firstView + new FlightHelper(game).altitude * 10 + ability

export const startAbility = (ability: Ability, game: MaterialGame) => MaterialMoveBuilder.changeView(getView(ability, game))

/** From 10000, game.view tells the selected die */
export const isAbilityView = (view: number) => view >= firstView && view < 10000

/** The abilities a player uses on one of their dice. The others happen by themselves. */
const abilitiesOnDice = [Ability.Anticipation, Ability.Adaptation, Ability.WorkingTogether]

/** The die on which this move uses the ability */
export const getAbilityDie = (ability: Ability, move: MaterialMove): number | undefined => {
  if (ability === Ability.Anticipation) return isCustomMoveType(CustomMoveType.Anticipate)(move) ? (move.data as number) : undefined
  const destination = ability === Ability.Adaptation ? LocationType.PlayerDice : LocationType.SwapSpace
  return isMoveItemType(MaterialType.Die)(move) && move.location.type === destination ? move.itemIndex : undefined
}

export const canUseAbility = (ability: Ability, game: MaterialGame, legalMoves: MaterialMove[]) =>
  game.rule?.id === RuleId.PlaceDice && abilitiesOnDice.includes(ability) && legalMoves.some((move) => getAbilityDie(ability, move) !== undefined)

export const getAbilityInUse = (game: MaterialGame, legalMoves: MaterialMove[]): Ability | undefined =>
  abilitiesOnDice.find((ability) => game.view === getView(ability, game) && canUseAbility(ability, game, legalMoves))
