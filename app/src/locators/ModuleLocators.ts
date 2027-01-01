import { css } from '@emotion/react'
import { ItemContext, ListLocator, LocationDescription, Locator, MaterialContext } from '@gamepark/react-game'
import { Location, MaterialGame, MaterialItem, XYCoordinates } from '@gamepark/rules-api'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { Module } from '@gamepark/sky-team/material/Module'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { HelpTopic, topicHelp } from '../help/HelpTopic'
import Alarms from '../images/modules/Alarms.png'
import Intern from '../images/modules/Intern.png'
import Kerosene from '../images/modules/Kerosene.jpg'
import Wind from '../images/modules/Wind.png'
import {
  alarmBoard,
  alarmTokenPosition,
  Board,
  internBoard,
  internTokenPosition,
  onInternSpot,
  keroseneBoard,
  keroseneMarkerPosition,
  spentDicePosition,
  trafficDiePosition,
  windAngle,
  windBoard
} from './ModuleLayout'
import { deepShade, shine } from '../theme/colors'

const flightOf = (context: MaterialContext) => new FlightHelper(context.rules.game)

export class BoardDescription extends LocationDescription {
  constructor(
    { width, height }: Board,
    image: string,
    private readonly topic: HelpTopic,
    private readonly isUsed: (flight: FlightHelper) => boolean
  ) {
    super({ width, height, borderRadius: 0.35 })
    this.image = image
  }

  getImages(game?: MaterialGame) {
    return game && this.isUsed(new FlightHelper(game)) ? super.getImages() : []
  }

  displayHelp() {
    return topicHelp(this.topic)
  }
}

/** The board of a module, and the pieces on it: the location without any x is the board itself */
abstract class ModuleLocator extends Locator {
  abstract type: LocationType
  abstract board: Board

  abstract isShown(flight: FlightHelper): boolean
  abstract getPiecePosition(x: number): XYCoordinates

  getLocations(context: MaterialContext) {
    return this.isShown(flightOf(context)) ? [{ type: this.type }] : []
  }

  getCoordinates({ x }: Location) {
    if (x === undefined) return { x: this.board.x, y: this.board.y, z: 0.05 }
    return { ...this.getPiecePosition(x), z: 0.1 }
  }
}

class KeroseneGaugeLocator extends ModuleLocator {
  type = LocationType.KeroseneGauge
  board = keroseneBoard
  isShown = (flight: FlightHelper) => flight.hasKerosene
  locationDescription = new BoardDescription(keroseneBoard, Kerosene, HelpTopic.Kerosene, this.isShown)

  getPiecePosition = keroseneMarkerPosition
}

class WindGaugeLocator extends ModuleLocator {
  type = LocationType.WindGauge
  board = windBoard
  isShown = (flight: FlightHelper) => flight.hasWind
  locationDescription = new BoardDescription(windBoard, Wind, HelpTopic.Wind, this.isShown)

  getPiecePosition = () => windBoard

  /** Upside down, the same board gives a headwind */
  getRotateZ({ x }: Location, context: MaterialContext) {
    if (x === undefined) return flightOf(context).hasModule(Module.Headwind) ? 180 : 0
    return x * windAngle
  }
}

class InternTrackLocator extends ModuleLocator {
  type = LocationType.InternTrack
  board = internBoard
  isShown = (flight: FlightHelper) => flight.hasModule(Module.Intern)
  locationDescription = new BoardDescription(internBoard, Intern, HelpTopic.Intern, this.isShown)

  getPiecePosition = (place: number) => onInternSpot(internTokenPosition(place))
}

class AlarmBoardLocator extends ModuleLocator {
  type = LocationType.AlarmBoard
  board = alarmBoard
  isShown = (flight: FlightHelper) => flight.hasModule(Module.Alarms)
  locationDescription = new BoardDescription(alarmBoard, Alarms, HelpTopic.Alarms, this.isShown)

  getPiecePosition = alarmTokenPosition
}

class TrafficDieLocator extends Locator {
  locationDescription = new LocationDescription({
    width: 2.1,
    height: 2.1,
    borderRadius: 0.4,
    extraCss: css`
      border: 0.1em solid ${shine(0.45)};
      background: ${deepShade(0.45)};
      pointer-events: none;
    `
  })

  getLocations(context: MaterialContext) {
    const flight = flightOf(context)
    return flight.hasTraffic || flight.trafficDie.length ? [{ type: LocationType.TrafficDieSpot }] : []
  }

  getItemCoordinates(_item: MaterialItem, context: ItemContext) {
    return { ...trafficDiePosition(flightOf(context)), z: 0.1 }
  }

  getCoordinates(_location: Location, context: MaterialContext) {
    return trafficDiePosition(flightOf(context))
  }
}

export const keroseneGaugeLocator = new KeroseneGaugeLocator()
export const windGaugeLocator = new WindGaugeLocator()
export const internTrackLocator = new InternTrackLocator()
export const alarmBoardLocator = new AlarmBoardLocator()
export const trafficDieLocator = new TrafficDieLocator()
export const spentDiceLocator = new ListLocator({ coordinates: { ...spentDicePosition, z: 0.1 }, gap: { x: 1.8 }, maxCount: 3 })
