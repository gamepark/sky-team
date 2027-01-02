import { css } from '@emotion/react'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { CubicDiceDescription, ItemContext, ItemMenuButton, MaterialContentProps } from '@gamepark/react-game'
import { isMoveItemType, MaterialItem, MaterialMove } from '@gamepark/rules-api'
import { getButtonsOffset, hasDiceUnderPanel } from '../locators/PlayerDiceLocator'
import { dieTopic, topicHelp } from '../help/HelpTopic'
import { medallionCss } from '../medallions/medallion.css'
import { CoffeeMedallion } from '../medallions/Medallions'
import { AbilityButton, AbilityButtons } from './AbilityButtons'
import { getAbilityDie, getAbilityInUse, isAbilityView } from './abilityInUse'
import { DieBody } from './DieBody'
import { DiePicture } from './DiePicture'
import { dieSize } from './diePicture.css'
import { dieRenders } from './dieRenders'
import { getSelectedDie, isMoveWithChosenValue, isPlacing, selectDie, unselectDie } from './diceSelection'
import { keyTouchAreaCss } from '../theme/buttons'
import { litSoft } from '../theme/colors'

class DieDescription extends CubicDiceDescription<PlayerRole, MaterialType, LocationType, PlayerRole> {
  // Without a height, the die has no surface to be dropped on a space
  width = dieSize
  height = dieSize

  images = dieRenders

  content = ({ itemId, itemIndex, highlight, preview, playDown = preview }: MaterialContentProps<PlayerRole, MaterialType>) =>
    itemIndex === undefined ? (
      <DiePicture id={itemId!} isPlayedDown={playDown} />
    ) : (
      <DieBody id={itemId!} index={itemIndex} isHighlighted={highlight} isPlayedDown={playDown} />
    )

  /** The volume of the die is in its pictures: nothing turns in 3D */
  getRotations() {
    return []
  }

  getItemExtraCss(item: MaterialItem<PlayerRole, LocationType, PlayerRole>, context: ItemContext<PlayerRole, MaterialType, LocationType>) {
    // In bad visibility, the last dice are rolled later
    if (item.location.type === LocationType.AsideDice) return asideCss
    return [hasDiceUnderPanel(item, context) && touchCss, this.isSelected(item, context) && selectedCss]
  }

  /** The selected die is larger, and out of the line of the others */
  getItemTransform(item: MaterialItem<PlayerRole, LocationType, PlayerRole>, context: ItemContext<PlayerRole, MaterialType, LocationType>) {
    const transform = super.getItemTransform(item, context)
    return this.isSelected(item, context) ? [...transform, 'translateY(-0.4em)', `scale(${selectedScale})`] : transform
  }

  private isSelected(item: MaterialItem<PlayerRole, LocationType, PlayerRole>, { index, rules }: ItemContext<PlayerRole, MaterialType, LocationType>) {
    if (item.location.rotation === undefined) return false
    if (item.location.type !== LocationType.PlayerDice && item.location.type !== LocationType.TrafficDieSpot) return false
    return isPlacing(item, rules.game.rule?.id) ? getSelectedDie(rules.game)?.index === index : !!item.selected
  }

  protected canDragToMove(move: MaterialMove<PlayerRole, MaterialType, LocationType>, context: ItemContext<PlayerRole, MaterialType, LocationType>) {
    return isMoveWithChosenValue(move, context.index, context.rules.game)
  }

  /** Once an ability is chosen on its card, a click on a die uses it. Otherwise, it selects the dice to reroll */
  canShortClick(move: MaterialMove<PlayerRole, MaterialType, LocationType>, context: ItemContext<PlayerRole, MaterialType, LocationType>) {
    const ability = this.getAbilityInUse(context)
    return ability === undefined ? super.canShortClick(move, context) : getAbilityDie(ability, move) === context.index
  }

  private getAbilityInUse({ rules, player }: ItemContext<PlayerRole, MaterialType, LocationType>) {
    return player !== undefined && isAbilityView(rules.game.view ?? 0) ? getAbilityInUse(rules.game, rules.getLegalMoves(player)) : undefined
  }

  canLongClick() {
    return false
  }

  /** The dice can be selected during the turn of the teammate, to think ahead: they only shine when they have to be played */
  highlight(item: MaterialItem<PlayerRole, LocationType, PlayerRole>, { rules, player }: ItemContext<PlayerRole, MaterialType, LocationType>) {
    const isWaiting = player !== undefined && isPlacing(item, rules.game.rule?.id) && !rules.isTurnToPlay(player)
    return isWaiting ? false : undefined
  }

  getShortClickLocalMove({ rules, index, player }: ItemContext<PlayerRole, MaterialType, LocationType>) {
    const item = rules.material(MaterialType.Die).getItem<PlayerRole>(index)
    if (!isPlacing(item, rules.game.rule?.id) || item.location.rotation === undefined) return
    // The traffic die is for the copilot
    if ((item.location.player ?? PlayerRole.Copilot) !== player) return
    return getSelectedDie(rules.game)?.index === index ? unselectDie : selectDie(index, item.location.rotation, rules.game)
  }

  /** With a click, or a long click on a die that a click selects */
  displayHelp(_item: MaterialItem<PlayerRole, LocationType, PlayerRole>, { index }: ItemContext<PlayerRole, MaterialType, LocationType>) {
    return topicHelp(dieTopic(index))
  }

  isMenuAlwaysVisible() {
    return true
  }

  /** On the selected die, + and - change its value for one coffee each, and the abilities are above */
  getItemMenu(
    item: MaterialItem<PlayerRole, LocationType, PlayerRole>,
    context: ItemContext<PlayerRole, MaterialType, LocationType>,
    legalMoves: MaterialMove<PlayerRole, MaterialType, LocationType>[]
  ) {
    const { rules, index, screen } = context
    const ability = getAbilityInUse(rules.game, legalMoves)
    if (ability) {
      const move = legalMoves.find((move) => getAbilityDie(ability, move) === index)
      return move && <AbilityButton ability={ability} move={move} />
    }
    const selected = getSelectedDie(rules.game)
    if (selected?.index !== index || !isPlacing(item, rules.game.rule?.id)) return
    const canPlace = legalMoves.some(
      (move) => isMoveItemType(MaterialType.Die)(move) && move.itemIndex === index && move.location.type === LocationType.DiceSpace
    )
    const coffees = canPlace ? new FlightHelper(rules.game).coffees.getQuantity() : 0
    const canChoose = (value: number) => value >= 1 && value <= 6 && coffees > 0 && Math.abs(value - item.location.rotation!) <= coffees
    const { value } = selected
    const isPortrait = screen?.orientation === 'portrait'
    const isUnderPanel = hasDiceUnderPanel(item, context)
    const offset = isUnderPanel ? getButtonsOffset(item, selectedScale) : 0
    // Under the corners of the die on a vertical screen: beside it, the edge of the screen would cut them
    // Under the die when the others are close to it
    const [valueX, valueY] = isPortrait ? [0.85, 0.85] : isUnderPanel ? [0.68, 1.35] : [1.2, 0]
    // Only the die at the very edge needs it
    const valueOffset = Math.sign(offset) * Math.max(0, Math.abs(offset) - 2)
    return (
      <>
        <AbilityButtons index={index} legalMoves={legalMoves} portraitSlot={isPortrait ? item.location.x : undefined} offset={isUnderPanel ? offset : undefined} />
        {canChoose(value - 1) && (
          <ItemMenuButton x={valueOffset - valueX} y={valueY} move={selectDie(index, value - 1, rules.game)} options={{ local: true }} css={[medallionCss, valueButtonCss, keyTouchAreaCss('-0.1em -0.17em -0.75em -0.7em')]}>
            <CoffeeMedallion change={-1} />
          </ItemMenuButton>
        )}
        {canChoose(value + 1) && (
          <ItemMenuButton x={valueOffset + valueX} y={valueY} move={selectDie(index, value + 1, rules.game)} options={{ local: true }} css={[medallionCss, valueButtonCss, keyTouchAreaCss('-0.1em -0.7em -0.75em -0.17em')]}>
            <CoffeeMedallion change={1} />
          </ItemMenuButton>
        )}
      </>
    )
  }
}

const selectedScale = 1.18

/** Up to the next die, and higher than the die */
const touchCss = css`
  &::after {
    content: '';
    position: absolute;
    inset: -0.35em -0.06em -0.55em;
  }
`

const asideCss = css`
  opacity: 0.4;
`

const selectedCss = css`
  [data-outline] {
    box-shadow: 0 0 0 0.09em ${litSoft};
  }
`

const valueButtonCss = css`
  font-size: 1.2em;
`

export const dieDescription = new DieDescription()
