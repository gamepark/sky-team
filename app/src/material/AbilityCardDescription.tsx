import { CardDescription, ItemContext } from '@gamepark/react-game'
import { MaterialGame, MaterialItem, MaterialMove } from '@gamepark/rules-api'
import { Ability } from '@gamepark/sky-team/material/Ability'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { ComponentProps } from 'react'
import { canUseAbility, getAbilityInUse } from '../dice/abilityInUse'
import { getSelectedDie } from '../dice/diceSelection'
import { abilityTopic, topicHelp } from '../help/HelpTopic'
import { abilityCardSize, chosenAbilityScale } from '../locators/ModuleLayout'
import { isShortScreen } from '../views/shortScreen'
import { AbilityFace } from './AbilityFace'
import { AbilityUse } from './AbilityUse'
import { abilityImages } from './abilityTexts'
import { UseAbilityButton } from './UseAbilityButton'

class AbilityCardDescription extends CardDescription {
  width = abilityCardSize.width
  height = abilityCardSize.height
  borderRadius = 0.55
  images = abilityImages

  getImages(game?: MaterialGame) {
    return game && new FlightHelper(game).scenario.abilities ? super.getImages() : []
  }

  /** The cards are printed without any text, which is written in the language of the player */
  content = (props: ComponentProps<typeof this.contentWithBackChildren>) =>
    this.contentWithBackChildren({
      ...props,
      children: (
        <>
          <AbilityFace ability={props.itemId as Ability} />
          <AbilityUse ability={props.itemId as Ability} />
          {props.children}
        </>
      )
    })

  displayHelp(item: MaterialItem) {
    return topicHelp(abilityTopic(item.id as Ability))
  }

  getItemTransform(item: MaterialItem, context: ItemContext) {
    const transform = super.getItemTransform(item, context)
    return item.location.type === LocationType.AbilitySlot ? [...transform, `scale(${chosenAbilityScale})`] : transform
  }

  isMenuAlwaysVisible() {
    return true
  }

  /** The dice then show what the ability does to each of them */
  getItemMenu(item: MaterialItem, { rules: { game }, screen }: ItemContext, legalMoves: MaterialMove[]) {
    const ability = item.id as Ability
    if (item.location.type !== LocationType.AbilitySlot || !canUseAbility(ability, game, legalMoves)) return
    // The selected die can be dropped on the squares of this card
    if (ability === Ability.WorkingTogether && getSelectedDie(game)) return
    return (
      <UseAbilityButton ability={ability} game={game} isInUse={getAbilityInUse(game, legalMoves) === ability} isOnPhone={screen?.orientation === 'portrait' || isShortScreen()} />
    )
  }

  canLongClick() {
    return false
  }
}

export const abilityCardDescription = new AbilityCardDescription()
