import { css } from '@emotion/react'
import { ItemMenuButton } from '@gamepark/react-game'
import { isCustomMoveType, isMoveItemType, MaterialMove } from '@gamepark/rules-api'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { CustomMoveType } from '@gamepark/sky-team/rules/CustomMoveType'
import { FC } from 'react'
import { Trans } from 'react-i18next'
import { medallionCss } from '../medallions/medallion.css'
import { RerollDieMedallion, SwapDiceMedallion, TurnDieMedallion } from '../medallions/Medallions'

type Props = { index: number; legalMoves: MaterialMove[]; labelPosition: 'left' | 'right' }

/** What the abilities allow with the selected die */
export const AbilityButtons: FC<Props> = ({ index, legalMoves, labelPosition }) => {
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
  return buttons.map(({ move, icon, label }, line) => (
    <ItemMenuButton key={line} x={0} y={-1.2 - line * 1.15} move={move} label={label} labelPosition={labelPosition} css={[medallionCss, buttonCss]}>
      {icon}
    </ItemMenuButton>
  ))
}

const buttonCss = css`
  font-size: 1.4em;
`
