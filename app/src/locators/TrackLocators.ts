import { css } from '@emotion/react'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { ItemContext, LocationDescription, Locator, MaterialContext } from '@gamepark/react-game'
import { Location, MaterialItem } from '@gamepark/rules-api'
import { CurrentSpaceFrame } from './CurrentSpaceFrame'
import { altitudeSpacePosition, altitudeTrackPosition, approachSpacePosition, approachTrackPosition, trackSpaceSize } from './TableLayout'

/** From the first space of the track, the frame goes to the current one */
class CurrentSpaceDescription extends LocationDescription {
  width = trackSpaceSize.width
  height = trackSpaceSize.height
  content = CurrentSpaceFrame
  extraCss = css`
    pointer-events: none;
  `
}

const currentSpaceFrame = new CurrentSpaceDescription()

class ApproachSlotLocator extends Locator {
  locationDescription = currentSpaceFrame
  location = { type: LocationType.ApproachSlot }

  getCoordinates({ x }: Location, { rules }: MaterialContext) {
    const flight = new FlightHelper(rules.game)
    return x === undefined ? { ...approachSpacePosition(0, flight), z: 0.3 } : approachTrackPosition(flight.airport + 1)
  }
}

class AltitudeSlotLocator extends Locator {
  locationDescription = currentSpaceFrame
  location = { type: LocationType.AltitudeSlot }

  getCoordinates({ x }: Location) {
    return x === undefined ? { ...altitudeSpacePosition(0), z: 0.3 } : altitudeTrackPosition
  }
}

class ApproachSpaceLocator extends Locator {
  getPositionDependencies(location: Location, { rules }: MaterialContext) {
    return new FlightHelper(rules.game).getPlanes(location.x!).getQuantity()
  }

  getItemCoordinates(item: MaterialItem, context: ItemContext) {
    const { x, y } = approachSpacePosition(item.location.x!, new FlightHelper(context.rules.game))
    const count = item.quantity ?? 1
    return { x: x + (count > 2 ? 0.08 : 0.25) + (context.displayIndex - (count - 1) / 2) * Math.min(1.45, 2.8 / (count - 1 || 1)), y, z: 0.1 }
  }
}

class AltitudeSpaceLocator extends Locator {
  getCoordinates({ x = 0 }: Location) {
    const space = altitudeSpacePosition(x)
    return { x: space.x + 1.5, y: space.y, z: 0.1 }
  }
}

export const approachSlotLocator = new ApproachSlotLocator()
export const altitudeSlotLocator = new AltitudeSlotLocator()
export const approachSpaceLocator = new ApproachSpaceLocator()
export const altitudeSpaceLocator = new AltitudeSpaceLocator()
