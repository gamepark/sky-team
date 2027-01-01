import { css } from '@emotion/react'
import { DropAreaDescription, ItemContext, Locator, MaterialContext } from '@gamepark/react-game'
import { Location, MaterialItem, MaterialMove } from '@gamepark/rules-api'
import { Ability } from '@gamepark/sky-team/material/Ability'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { getSelectedDie, isMoveWithChosenValue } from '../dice/diceSelection'
import { HelpTopic, topicHelp } from '../help/HelpTopic'
import { playableCss } from './playable.css'
import { abilitySlotArea, abilitySlotPosition } from './ModuleLayout'
import { deepShade, shine } from '../theme/colors'

const flightOf = (context: MaterialContext) => new FlightHelper(context.rules.game)

class AbilitySlotDescription extends DropAreaDescription {
  getLocationSize(_location: Location, context: MaterialContext) {
    const { width, height } = abilitySlotArea(flightOf(context))
    return { width, height }
  }

  displayHelp() {
    return topicHelp(HelpTopic.Abilities)
  }
}

class AbilitySlotLocator extends Locator {
  locationDescription = new AbilitySlotDescription({
    borderRadius: 0.5,
    extraCss: css`
      border: 0.1em solid ${shine(0.45)};
      background: ${deepShade(0.45)};
    `
  })

  /** Nothing on the table while the players choose, in a dialog */
  getLocations(context: MaterialContext) {
    return context.rules.material(MaterialType.AbilityCard).length ? [{ type: LocationType.AbilitySlot }] : []
  }

  getCoordinates(_location: Location, context: MaterialContext) {
    const { x, y } = abilitySlotArea(flightOf(context))
    return { x, y }
  }

  getItemCoordinates(item: MaterialItem, context: ItemContext) {
    return { ...abilitySlotPosition(item.location.x!, flightOf(context)), z: 0.1 }
  }
}

/** The two squares printed on the Working Together card */
const swapSquares: Record<PlayerRole, number> = { [PlayerRole.Pilot]: -1.82, [PlayerRole.Copilot]: 1.85 }

class SwapSpaceDescription extends DropAreaDescription {
  canShortClick(move: MaterialMove, location: Location, context: MaterialContext) {
    const selected = getSelectedDie(context.rules.game)
    return selected !== undefined && this.isMoveToLocation(move, location, context) && isMoveWithChosenValue(move, selected.index, context.rules.game)
  }

  canLongClick() {
    return false
  }

  displayHelp() {
    return topicHelp(HelpTopic.WorkingTogether)
  }

  getExtraCss(location: Location, context: MaterialContext) {
    const { rules, player } = context
    return player !== undefined && rules.getLegalMoves(player).some((move) => this.canShortClick(move, location, context)) ? playableCss : undefined
  }
}

class SwapSpaceLocator extends Locator {
  locationDescription = new SwapSpaceDescription({ width: 1.35, height: 1.35, borderRadius: 0.25 })

  getLocations(context: MaterialContext) {
    if (!this.getCard(context)) return []
    return [PlayerRole.Pilot, PlayerRole.Copilot].map((player) => ({ type: LocationType.SwapSpace, player }))
  }

  getCard(context: MaterialContext) {
    return context.rules.material(MaterialType.AbilityCard).location(LocationType.AbilitySlot).id(Ability.WorkingTogether).getItem()
  }

  getCoordinates({ player }: Location, context: MaterialContext) {
    const card = abilitySlotPosition(this.getCard(context)?.location.x ?? 0, flightOf(context))
    return { x: card.x + swapSquares[player as PlayerRole], y: card.y + 1.02, z: 0.5 }
  }
}

export const abilitySlotLocator = new AbilitySlotLocator()
export const swapSpaceLocator = new SwapSpaceLocator()
