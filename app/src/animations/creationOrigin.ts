import { keyframes } from '@emotion/react'
import { ItemContext, MaterialGameAnimations } from '@gamepark/react-game'
import { isCreateItem, isMoveItemType, Location } from '@gamepark/rules-api'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'

type AnimationParameters = Parameters<MaterialGameAnimations<PlayerRole, MaterialType, LocationType>['getItemAnimation']>
type Animation = AnimationParameters[1]
type Action = AnimationParameters[2]

/** The pieces a die gives */
export const givenPieces = [MaterialType.PlaneToken, MaterialType.CoffeeToken, MaterialType.RerollToken]

/** The traffic die gives the airplanes, the last die placed gives the other pieces */
const getGivingDie = (type: MaterialType, action: Action): Location<PlayerRole, LocationType> | undefined => {
  if (type === MaterialType.PlaneToken) return { type: LocationType.TrafficDieSpot }
  const placements = [action.move, ...action.consequences]
    .slice(0, action.played)
    .map((move) => (isMoveItemType(MaterialType.Die)(move) ? move.location : undefined))
    .filter((location) => location?.type === LocationType.DiceSpace)
  return placements[placements.length - 1] as Location<PlayerRole, LocationType> | undefined
}

/** A piece comes from the die that gives it, rather than from nowhere: there is no reserve on the table */
export const getCreationAnimation = (context: ItemContext<PlayerRole, MaterialType, LocationType>, { move, duration }: Animation, action: Action) => {
  if (!isCreateItem(move) || !givenPieces.includes(move.itemType)) return
  const location = getGivingDie(move.itemType, action)
  if (!location) return
  const die = context.material[MaterialType.Die]!
  const piece = context.material[context.type]!
  const item = context.rules.material(context.type).getItem(context.index)
  const from = die.getItemTransform({ location }, { ...context, type: MaterialType.Die, index: 0, displayIndex: 0 })
  const to = piece.getItemTransform(item, context)
  const way = keyframes`
    from { transform: ${from.join(' ')}; }
    to { transform: ${to.join(' ')}; }
  `
  return piece.getAnimationCss(way, duration)
}
