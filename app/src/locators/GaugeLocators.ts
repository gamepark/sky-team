import { css } from '@emotion/react'
import { LocationDescription, Locator, MaterialContext } from '@gamepark/react-game'
import { Location } from '@gamepark/rules-api'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { Module } from '@gamepark/sky-team/material/Module'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { HelpTopic, topicHelp } from '../help/HelpTopic'
import IceBrakes from '../images/modules/IceBrakes.jpg'
import IceBrakesUnder from '../images/modules/IceBrakesUnder.jpg'
import {
  axisCenter,
  brakeGaugeAngle,
  brakeGaugePosition,
  iceBrakeMarkerPosition,
  iceBrakesBoard,
  onPanel,
  speedGaugeAngle,
  speedGaugePosition
} from './TableLayout'
import { shadow } from '../theme/colors'

/** One notch of the attitude indicator */
export const tiltAngle = 26

class AxisGaugeLocator extends Locator {
  coordinates = { ...onPanel(axisCenter), z: 0.1 }

  getRotateZ({ x = 0 }: Location) {
    return x * tiltAngle
  }
}

class SpeedGaugeLocator extends Locator {
  getCoordinates({ x = 0 }: Location) {
    return { ...onPanel(speedGaugePosition(x)), z: 0.1 }
  }

  getRotateZ({ x = 0 }: Location) {
    return speedGaugeAngle(x) - 90
  }
}

class IceBrakesDescription extends LocationDescription {
  width = iceBrakesBoard.width
  height = iceBrakesBoard.height
  borderRadius = 0.35
  image = IceBrakes
  extraCss = css`
    box-shadow: 0 0.08em 0.25em ${shadow(0.6)};

    /* What the board does not cover of the normal brakes: the end of their lines and of their arrow */
    &::before {
      content: '';
      position: absolute;
      top: 100%;
      left: 2.86em;
      width: 7.85em;
      height: 0.36em;
      background:
        linear-gradient(${shadow(0.4)}, ${shadow(0.12)} 45%, transparent),
        url(${IceBrakesUnder}) center / 100% 100%;
    }
  `

  displayHelp() {
    return topicHelp(HelpTopic.IceBrakes)
  }
}

const hasIceBrakes = (context: MaterialContext) => new FlightHelper(context.rules.game).hasModule(Module.IceBrakes)

class BrakeGaugeLocator extends Locator {
  locationDescription = new IceBrakesDescription()

  getLocations(context: MaterialContext) {
    return hasIceBrakes(context) ? [{ type: LocationType.BrakeGauge }] : []
  }

  getCoordinates({ x }: Location, context: MaterialContext) {
    if (x === undefined) return { ...onPanel(iceBrakesBoard), z: 0.12 }
    if (hasIceBrakes(context)) return { ...onPanel(iceBrakeMarkerPosition(x)), z: 0.2 }
    return { ...onPanel(brakeGaugePosition(x)), z: 0.1 }
  }

  getRotateZ({ x }: Location, context: MaterialContext) {
    return x === undefined || hasIceBrakes(context) ? 0 : brakeGaugeAngle(x) - 90
  }
}

export const axisGaugeLocator = new AxisGaugeLocator()
export const speedGaugeLocator = new SpeedGaugeLocator()
export const brakeGaugeLocator = new BrakeGaugeLocator()
