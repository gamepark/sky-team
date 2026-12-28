import { MoveComponentContext } from '@gamepark/react-game'
import {
  isCreateItemType,
  isDeleteItemType,
  isEndGame,
  isMoveItemType,
  isStartPlayerTurn,
  isStartRule,
  MaterialGame,
  MaterialMove
} from '@gamepark/rules-api'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { Module } from '@gamepark/sky-team/material/Module'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { RuleId } from '@gamepark/sky-team/rules/RuleId'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'

type Context = MoveComponentContext<MaterialMove, PlayerRole, MaterialGame>

/** What an action changes, with the game just before this change */
export type Effect = { move: MaterialMove; game: MaterialGame }

const placingRules = [RuleId.PlaceDice, RuleId.PlaceInternToken, RuleId.PlaceTrafficDie]
/** During these rules, what changes on the control panel comes from the die just placed, and is told with it */
export const isPlacing = (game: MaterialGame) => game.rule !== undefined && placingRules.includes(game.rule.id)

const isEffect = (move: MaterialMove, game: MaterialGame) =>
  isMoveItemType(MaterialType.AxisDial)(move) ||
  isMoveItemType(MaterialType.WindPlane)(move) ||
  isMoveItemType(MaterialType.ApproachTrack)(move) ||
  isMoveItemType(MaterialType.KeroseneMarker)(move) ||
  isMoveItemType(MaterialType.Switch)(move) ||
  (isMoveItemType(MaterialType.BrakeMarker)(move) && new FlightHelper(game).hasModule(Module.IceBrakes)) ||
  isDeleteItemType(MaterialType.PlaneToken)(move) ||
  isDeleteItemType(MaterialType.AlarmToken)(move) ||
  isDeleteItemType(MaterialType.CoffeeToken)(move) ||
  isCreateItemType(MaterialType.CoffeeToken)(move) ||
  isCreateItemType(MaterialType.RerollToken)(move)

const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T

/** Plays the action again, to tell in a single line everything it changes */
export const getEffects = (move: MaterialMove, { game, action }: Context): Effect[] => {
  const rules = new SkyTeamRules(copy(game))
  const effects: Effect[] = []
  const add = (effect: MaterialMove) => {
    // The plane that crosses two spaces: only where it arrives
    const last = effects[effects.length - 1]
    if (last && isMoveItemType(MaterialType.ApproachTrack)(effect) && isMoveItemType(MaterialType.ApproachTrack)(last.move)) last.move = effect
    else effects.push({ move: effect, game: copy(rules.game) })
  }
  const consequences = rules.play(copy(move))
  // The coffee spent by the other player: the value they rolled is unknown here, the server tells it
  const isCoffeeSpent = isDeleteItemType(MaterialType.CoffeeToken)
  if (!consequences.some((consequence) => isCoffeeSpent(consequence))) {
    const spent = (action.consequences as MaterialMove[] | undefined)?.find((consequence) => isCoffeeSpent(consequence))
    if (spent) consequences.unshift(copy(spent))
  }
  for (const consequence of consequences) {
    if (isStartRule(consequence) || isStartPlayerTurn(consequence) || isEndGame(consequence)) break
    if (!isEffect(consequence, rules.game)) continue
    add(consequence)
    rules.play(consequence)
  }
  return effects
}
