import { MaterialGameAnimations } from '@gamepark/react-game'
import { isMoveItemType, isRollItemType, MaterialMove, MoveItem, RollItem } from '@gamepark/rules-api'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'

type Move = MaterialMove<PlayerRole, MaterialType, LocationType>
type Action = Parameters<MaterialGameAnimations<PlayerRole, MaterialType, LocationType>['getItemAnimation']>[2]
type DieMove = RollItem<PlayerRole, MaterialType, LocationType> | MoveItem<PlayerRole, MaterialType, LocationType>

/** The dice of a hand, whose value I see. The traffic die is not one of them: there is only one, rolled several times. */
const isHandRoll = (move: Move): move is DieMove =>
  isRollItemType(MaterialType.Die)(move) && move.location.type === LocationType.PlayerDice && move.location.rotation !== undefined

const isPutAside = (move: Move): move is DieMove => isMoveItemType(MaterialType.Die)(move) && move.location.type === LocationType.AsideDice

const sameGesture = (move: Move) => [isHandRoll, isPutAside].find((isGesture) => isGesture(move))

const getMoves = (action: Action) => [action.move, ...action.consequences]

/** The rules roll the dice, or put them aside, one by one: on the table they all move during the first one, which this move is */
export const getDiceTogether = (move: Move, action: Action): DieMove[] => {
  const isGesture = sameGesture(move)
  if (!isGesture) return []
  const next = getMoves(action).slice(action.played)
  const end = next.findIndex((move) => !isGesture(move))
  return (end === -1 ? next : next.slice(0, end)).filter(isGesture)
}

/** This die already moved with the first one */
export const hasMovedWithPrevious = (move: Move, action: Action) => {
  const previous = getMoves(action)[action.played - 1]
  return previous !== undefined && !!sameGesture(move)?.(previous)
}
