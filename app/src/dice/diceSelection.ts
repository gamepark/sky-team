import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { RuleId } from '@gamepark/sky-team/rules/RuleId'
import { isMoveItemType, MaterialGame, MaterialItem, MaterialMove, MaterialMoveBuilder } from '@gamepark/rules-api'
/**
 * The die the player is about to place, and the value they want to give it with coffee.
 * It only exists on their screen: it is stored in game.view, and the coffee is spent when the die is placed.
 */
type SelectedDie = { index: number; value: number }

/** Digits after the first one: the round (its altitude), the die, its value when it was selected, and the value chosen */
const firstView = 10000

const getView = (index: number, value: number, flight: FlightHelper) =>
  firstView + flight.altitude * 1000 + index * 100 + (flight.material(MaterialType.Die).getItem(index).location.rotation ?? 0) * 10 + value

export const selectDie = (index: number, value: number, game: MaterialGame) =>
  MaterialMoveBuilder.changeView(getView(index, value, new FlightHelper(game)))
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
  // Below, it is the view of the table or an ability: see TableView and abilityInUse
  if (!game.view || game.view < firstView) return
  const [altitude, index, rolled, value] = [1000, 100, 10, 1].map((digit) => Math.floor(game.view! / digit) % 10)
  const flight = new FlightHelper(game)
  // The dice of the previous round were rolled again
  if (altitude !== flight.altitude) return
  const die = flight.material(MaterialType.Die).getItem(index)
  if (!die || !isDieToPlace(die.location.type, game.rule?.id) || die.location.rotation === undefined) return
  // The coffee may have been spent, or the die rolled again or turned, since the choice was made
  if (die.location.rotation !== rolled || Math.abs(die.location.rotation - value) > flight.coffees.getQuantity()) return { index, value: die.location.rotation }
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
