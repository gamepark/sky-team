import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { RuleId } from '@gamepark/sky-team/rules/RuleId'
import { isMoveItemType, MaterialGame, MaterialItem, MaterialMove, MaterialMoveBuilder } from '@gamepark/rules-api'
import { isAbilityView } from './abilityInUse'

/**
 * The die the player is about to place, and the value they want to give it with coffee.
 * It only exists on their screen: it is stored in game.view, and the coffee is spent when the die is placed.
 */
type SelectedDie = { index: number; value: number }

export const selectDie = (index: number, value: number) => MaterialMoveBuilder.changeView((index + 1) * 10 + value)
export const unselectDie = MaterialMoveBuilder.changeView(0)

/** A die that waits to be placed: behind the screen of a player, or the traffic die given by Synchronization */
export const isDieToPlace = (type?: LocationType, ruleId?: RuleId) =>
  ruleId === RuleId.PlaceTrafficDie ? type === LocationType.TrafficDieSpot : type === LocationType.PlayerDice

/** The rules during which a player selects a die, then where it goes */
const placingRules = [RuleId.PlaceDice, RuleId.PlaceTrafficDie, RuleId.SwapDice]

export const isPlacing = (item: MaterialItem, ruleId?: RuleId) =>
  ruleId !== undefined && placingRules.includes(ruleId) && isDieToPlace(item.location.type, ruleId)

export const getDisplayedValue = (item: MaterialItem, index: number, game: MaterialGame): number | undefined =>
  isPlacing(item, game.rule?.id) ? getChosenValue(index, game) : item.location.rotation

export function getSelectedDie(game: MaterialGame): SelectedDie | undefined {
  // Below 10, it is the view of the table: see TableView
  if (!game.view || game.view < 10 || isAbilityView(game.view)) return
  const index = Math.floor(game.view / 10) - 1
  const value = game.view % 10
  const flight = new FlightHelper(game)
  const die = flight.material(MaterialType.Die).getItem(index)
  if (!die || !isDieToPlace(die.location.type, game.rule?.id) || die.location.rotation === undefined) return
  // The coffee may have been spent, or the die rolled again, since the choice was made
  if (Math.abs(die.location.rotation - value) > flight.coffees.getQuantity()) return { index, value: die.location.rotation }
  return { index, value }
}

/** The value the player sees on a die: the one rolled, unless they chose to modify it */
export function getChosenValue(index: number, game: MaterialGame): number | undefined {
  const selected = getSelectedDie(game)
  if (selected?.index === index) return selected.value
  return new FlightHelper(game).material(MaterialType.Die).getItem(index).location.rotation
}

/** The coffee only changes the value of a die placed on a space: an exchange gives the value rolled */
export const isMoveWithChosenValue = (move: MaterialMove, index: number, game: MaterialGame) =>
  isMoveItemType(MaterialType.Die)(move) &&
  move.itemIndex === index &&
  (move.location.type === LocationType.SwapSpace || (move.location.type === LocationType.DiceSpace && move.location.rotation === getChosenValue(index, game)))
