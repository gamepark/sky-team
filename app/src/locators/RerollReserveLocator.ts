import { ListLocator } from '@gamepark/react-game'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { HelpTopic } from '../help/HelpTopic'
import { ReserveDescription } from './ReserveDescription'
import { onPanel, rerollReserve } from './TableLayout'

class RerollReserveLocator extends ListLocator {
  coordinates = { ...onPanel(rerollReserve), z: 0.1 }
  gap = { x: 0.12, y: 0.25 }
  locationDescription = new ReserveDescription({ width: 2.1, height: 2.5, borderRadius: 0.4 }, HelpTopic.Reroll)

  getLocations() {
    return [{ type: LocationType.RerollReserve }]
  }

  /** The place itself, under the tokens */
  getAreaCoordinates() {
    return { ...onPanel(rerollReserve), z: 0.05 }
  }
}

export const rerollReserveLocator = new RerollReserveLocator()
