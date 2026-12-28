import { CardDescription, ItemContext } from '@gamepark/react-game'
import { MaterialGame, MaterialItem } from '@gamepark/rules-api'
import { Ability } from '@gamepark/sky-team/material/Ability'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { ComponentProps } from 'react'
import { abilityTopic, topicHelp } from '../help/HelpTopic'
import { abilityCardSize, chosenAbilityScale } from '../locators/ModuleLayout'
import { AbilityFace } from './AbilityFace'
import { abilityImages } from './abilityTexts'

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

  canLongClick() {
    return false
  }
}

export const abilityCardDescription = new AbilityCardDescription()
