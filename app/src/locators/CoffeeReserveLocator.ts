import { ItemContext, Locator } from '@gamepark/react-game'
import { Location, MaterialItem } from '@gamepark/rules-api'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { HelpTopic } from '../help/HelpTopic'
import { ReserveDescription } from './ReserveDescription'
import { coffeeSpaces, coffeeTokenSize, onPanel } from './TableLayout'

class CoffeeReserveLocator extends Locator {
  locationDescription = new ReserveDescription({ ...coffeeTokenSize, borderRadius: 0.3 }, HelpTopic.Coffee)

  /** The three printed cups */
  getLocations() {
    return coffeeSpaces.map((_, x) => ({ type: LocationType.CoffeeReserve, x }))
  }

  getCoordinates({ x = 0 }: Location) {
    return { ...onPanel(coffeeSpaces[x]), z: 0.05 }
  }

  getItemCoordinates(_item: MaterialItem, { displayIndex }: ItemContext) {
    return { ...onPanel(coffeeSpaces[displayIndex] ?? coffeeSpaces[0]), z: 0.1 }
  }
}

export const coffeeReserveLocator = new CoffeeReserveLocator()
