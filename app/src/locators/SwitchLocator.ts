import { ItemContext, Locator } from '@gamepark/react-game'
import { Location, MaterialItem } from '@gamepark/rules-api'
import { DiceSpaces, PanelAction } from '@gamepark/sky-team/material/DiceSpace'
import { Module } from '@gamepark/sky-team/material/Module'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { getSwitchPosition, onPanel } from './TableLayout'

/** The switch slides to the left, and uncovers the green light on the right */
class SwitchLocator extends Locator {
  /** The board of the ice brakes covers the switches of the normal brakes */
  hide(item: MaterialItem, { rules }: ItemContext) {
    return DiceSpaces[item.location.id as keyof typeof DiceSpaces].action === PanelAction.Brakes && new FlightHelper(rules.game).hasModule(Module.IceBrakes)
  }

  getCoordinates({ id, rotation }: Location) {
    const { x, y } = onPanel(getSwitchPosition(id))
    return { x: x + (rotation ? -0.4 : 0.4), y, z: 0.1 }
  }
}

export const switchLocator = new SwitchLocator()
