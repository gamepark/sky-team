import { css } from '@emotion/react'
import { ItemMenuButton } from '@gamepark/react-game'
import { isCustomMoveType, isMoveItemType, MaterialMove } from '@gamepark/rules-api'
import { Ability } from '@gamepark/sky-team/material/Ability'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { CustomMoveType } from '@gamepark/sky-team/rules/CustomMoveType'
import { FC } from 'react'
import { Trans } from 'react-i18next'
import { medallionCss } from '../medallions/medallion.css'
import { RerollDieMedallion, SwapDiceMedallion, TurnDieMedallion } from '../medallions/Medallions'
import { keyTouchAreaCss } from '../theme/buttons'

type Props = {
  index: number
  legalMoves: MaterialMove[]
  /** On a vertical screen, the place of the die among the dice of the player */
  portraitSlot?: number
  /** When the dice are under the panel of the player, from the die to the place where no label leaves the screen */
  offset?: number
}

type ButtonPlace = { x: number; y: number; labelPosition: 'left' | 'right' }

/** In a single line, under the last spaces of the control panel: the flights have two abilities at most */
const getPlaces = (count: number, portraitSlot?: number, offset = 0): ButtonPlace[] => {
  if (portraitSlot === undefined) {
    const y = -1.2
    if (count === 1) return [{ x: 0, y, labelPosition: 'right' }]
    return [
      { x: offset - 0.55, y, labelPosition: 'left' },
      { x: offset + 0.55, y, labelPosition: 'right' }
    ]
  }
  // On the top corners of the die, opposite to the coffees. The labels never leave the screen.
  const y = -0.42
  const isOnRight = portraitSlot >= 2
  const side = isOnRight ? -1 : 1
  const labelPosition = isOnRight ? 'left' : 'right'
  const first: ButtonPlace = { x: 0.87 * side, y, labelPosition }
  // The second one is between the two dice at the other end, so as not to hide a value
  const isOnEdge = portraitSlot === 0 || portraitSlot === 3
  return [first, isOnEdge ? { x: 5.95 * side, y, labelPosition } : { x: -0.87 * side, y, labelPosition: isOnRight ? 'right' : 'left' }]
}

/** Above each die, what the ability chosen on its card does to it: no label fits between the dice */
export const AbilityButton: FC<{ ability: Ability; move: MaterialMove }> = ({ ability, move }) => (
  <ItemMenuButton x={0} y={-1.25} move={move} css={[medallionCss, buttonCss]}>
    {ability === Ability.Anticipation ? (
      <RerollDieMedallion />
    ) : ability === Ability.WorkingTogether ? (
      <SwapDiceMedallion />
    ) : (
      <TurnDieMedallion value={isMoveItemType(MaterialType.Die)(move) ? move.location.rotation : undefined} />
    )}
  </ItemMenuButton>
)

/** What the abilities allow with the selected die */
export const AbilityButtons: FC<Props> = ({ index, legalMoves, portraitSlot, offset }) => {
  const moveTo = (type: LocationType) =>
    legalMoves.find((move) => isMoveItemType(MaterialType.Die)(move) && move.itemIndex === index && move.location.type === type)
  const anticipate = legalMoves.find((move) => isCustomMoveType(CustomMoveType.Anticipate)(move) && move.data === index)
  const adapt = moveTo(LocationType.PlayerDice)
  const swap = moveTo(LocationType.SwapSpace)
  const adaptedValue = adapt && isMoveItemType(MaterialType.Die)(adapt) ? adapt.location.rotation : undefined
  const buttons = [
    anticipate && { move: anticipate, icon: <RerollDieMedallion />, label: <Trans i18nKey="ability.1.use" defaults="Reroll this die" /> },
    adapt && { move: adapt, icon: <TurnDieMedallion value={adaptedValue && 7 - adaptedValue} />, label: <Trans i18nKey="ability.2.use" defaults="Turn it to {value}" values={{ value: adaptedValue }} /> },
    swap && { move: swap, icon: <SwapDiceMedallion />, label: <Trans i18nKey="ability.5.use" defaults="Exchange it" /> }
  ].filter((button) => !!button)
  const places = getPlaces(buttons.length, portraitSlot, offset)
  return buttons.map(({ move, icon, label }, place) => (
    <ItemMenuButton key={place} {...places[place]} move={move} label={label} css={[medallionCss, portraitSlot === undefined ? [buttonCss, keyTouchAreaCss('-0.5em -0.15em -0.05em')] : portraitButtonCss]}>
      {icon}
    </ItemMenuButton>
  ))
}

const buttonCss = css`
  font-size: 1.4em;
`

/** As large as the buttons of the coffees */
const portraitButtonCss = css`
  font-size: 1.2em;

  /* Above the value of the next die */
  > span {
    top: 26%;
    font-size: 0.38em;
  }
`
