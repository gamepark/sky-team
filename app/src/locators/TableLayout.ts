import { DiceSpace } from '@gamepark/sky-team/material/DiceSpace'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { MaterialContext } from '@gamepark/react-game'
import { XYCoordinates } from '@gamepark/rules-api'

/** Every coordinate of the table, in centimeters (1 em = 1 cm of the printed material) */

export const panelSize = { width: 17.5, height: 24.5 }
export const panelCenter: XYCoordinates = { x: 0, y: -2.4 }

/** From a position printed on the control panel, measured from its top left corner, to the table */
export const onPanel = ({ x, y }: XYCoordinates): XYCoordinates => ({
  x: panelCenter.x - panelSize.width / 2 + x,
  y: panelCenter.y - panelSize.height / 2 + y
})

/** Center of each die space, from the die-cut lines of the control panel */
export const diceSpaces: Partial<Record<DiceSpace, XYCoordinates>> = {
  [DiceSpace.PilotAxis]: { x: 4.185, y: 4.585 },
  [DiceSpace.CopilotAxis]: { x: 13.315, y: 4.58 },
  [DiceSpace.PilotEngine]: { x: 6.05, y: 13.36 },
  [DiceSpace.CopilotEngine]: { x: 11.46, y: 13.36 },
  [DiceSpace.PilotRadio]: { x: 1.45, y: 4.24 },
  [DiceSpace.CopilotRadio1]: { x: 16.05, y: 1.6 },
  [DiceSpace.CopilotRadio2]: { x: 16.05, y: 4.24 },
  [DiceSpace.LandingGear1]: { x: 1.45, y: 9.79 },
  [DiceSpace.LandingGear2]: { x: 1.45, y: 13.69 },
  [DiceSpace.LandingGear3]: { x: 1.45, y: 17.6 },
  [DiceSpace.Flaps1]: { x: 16.05, y: 9.79 },
  [DiceSpace.Flaps2]: { x: 16.05, y: 13.69 },
  [DiceSpace.Flaps3]: { x: 16.05, y: 17.6 },
  [DiceSpace.Flaps4]: { x: 16.05, y: 21.5 },
  [DiceSpace.Brakes1]: { x: 6.11, y: 18.53 },
  [DiceSpace.Brakes2]: { x: 8.77, y: 18.53 },
  [DiceSpace.Brakes3]: { x: 11.43, y: 18.53 },
  [DiceSpace.Concentration1]: { x: 6.11, y: 22.86 },
  [DiceSpace.Concentration2]: { x: 8.77, y: 22.86 },
  [DiceSpace.Concentration3]: { x: 11.43, y: 22.86 },
  [DiceSpace.PilotIceBrakes2]: { x: 4.76, y: 15.87 },
  [DiceSpace.PilotIceBrakes3]: { x: 7.42, y: 15.87 },
  [DiceSpace.PilotIceBrakes4]: { x: 10.08, y: 15.87 },
  [DiceSpace.PilotIceBrakes5]: { x: 12.74, y: 15.87 },
  [DiceSpace.SharedIceBrakes2]: { x: 4.76, y: 19.57 },
  [DiceSpace.SharedIceBrakes3]: { x: 7.42, y: 19.57 },
  [DiceSpace.SharedIceBrakes4]: { x: 10.08, y: 19.57 },
  [DiceSpace.SharedIceBrakes5]: { x: 12.74, y: 19.57 }
}

/** The board of the ice brakes covers the normal brakes, its yellow marks beside the ones of the control panel. Its marker moves in a straight line. */
export const iceBrakesBoard = { x: 8.77, y: 17.725, width: 11.26, height: 6.37 }
const iceBrakeMarkers = [4.01, 5.54, 8.19, 10.84, 13.49]
export const iceBrakeMarkerPosition = (speed: number): XYCoordinates => ({ x: iceBrakeMarkers[speed - 1] ?? iceBrakeMarkers[0], y: 17.73 })

/** The switches are below their die space */
export const getSwitchPosition = (space: DiceSpace): XYCoordinates => {
  const { x, y } = diceSpaces[space]!
  const isBrake = [DiceSpace.Brakes1, DiceSpace.Brakes2, DiceSpace.Brakes3].includes(space)
  return { x, y: y + (isBrake ? 1.86 : 1.85) }
}

/** With the shadow drawn around the cup, the same on every side */
export const coffeeTokenSize = { width: 1.65, height: 1.5 }

export const coffeeSpaces: XYCoordinates[] = [
  { x: 2.135, y: 21.485 },
  { x: 2.135, y: 23.135 },
  { x: 3.915, y: 23.135 }
]

export const rerollReserve: XYCoordinates = { x: 1.565, y: 1.55 }

/** The windows where the printed tracks slide, open at the top, and their center */
export const trackWindowSize = { width: 4.76, height: 2.95 }
export const trackWindows = {
  [MaterialType.ApproachTrack]: { x: 5.455, y: 1.475 },
  [MaterialType.AltitudeTrack]: { x: 12.04, y: 1.475 }
}

export const axisCenter: XYCoordinates = { x: 8.75, y: 6.985 }

/** Both gauges are arcs with the same radius, with a number every 16.36 degrees */
const gaugeRadius = 4.95
const gaugeStep = 16.36

const onGauge = (center: XYCoordinates, angle: number) => ({
  x: center.x + gaugeRadius * Math.cos((angle * Math.PI) / 180),
  y: center.y + gaugeRadius * Math.sin((angle * Math.PI) / 180)
})

/** Angles from the right, clockwise. The markers point along the arc. */
export const speedGaugeAngle = (speed: number) => (12 - speed) * gaugeStep
export const brakeGaugeAngle = (speed: number) => (9 - speed) * gaugeStep
export const speedGaugePosition = (speed: number) => onGauge(axisCenter, speedGaugeAngle(speed))
export const brakeGaugePosition = (speed: number) => onGauge({ x: 8.755, y: 11.77 }, brakeGaugeAngle(speed))

export const trackSpaceGap = 2.768
export const trackSize = { width: 4.92, height: 20.71 }
/** 78.5 points per space on the printed tracks */
export const getTrackHeight = (spaces: number) => trackSize.height + (spaces - 7) * trackSpaceGap
/** Center of a space, in centimeters from the top of the track */
export const trackSpaceY = (space: number, spaces: number) => getTrackHeight(spaces) - 1.73 - space * trackSpaceGap
export const trackSpaceSize = { width: 4.75, height: 2.25 }
const approachX = -panelSize.width / 2 - 0.7 - trackSize.width / 2
const altitudeX = panelSize.width / 2 + 0.7 + trackSize.width / 2

/** The first space of the tracks, whose top is level with the top of the control panel: lower for the long approach tracks */
const trackStartY = (spaces = 7) => 4.4 + Math.max(0, spaces - 7) * trackSpaceGap
/** The first space stands at the bottom of a track, whatever its length */
const firstSpaceY = (spaces = 7) => 18.98 - trackSize.height / 2 + ((spaces - 7) * trackSpaceGap) / 2

export const approachTrackPosition = (spaces: number): XYCoordinates => ({ x: approachX, y: trackStartY(spaces) - firstSpaceY(spaces) })

export const altitudeTrackPosition: XYCoordinates = { x: altitudeX, y: trackStartY() - firstSpaceY() }

export const approachSpacePosition = (space: number, flight: FlightHelper): XYCoordinates => ({
  x: approachX,
  y: trackStartY(flight.airport + 1) - space * trackSpaceGap
})

export const altitudeSpacePosition = (space: number): XYCoordinates => ({ x: altitudeX, y: trackStartY() - space * trackSpaceGap })

/** Center of the column of each player: the pilot on the left, the copilot on the right */
export const seatX: Record<PlayerRole, number> = { [PlayerRole.Pilot]: -19.8, [PlayerRole.Copilot]: 19.8 }

/** Panels of the players, drawn at a third of the size of the texts of the table */
export const playerPanel = { scale: 0.31, width: 28, y: -14.2 }

/** On a phone held horizontally, they take the whole width beside the tracks */
export const shortPlayerPanel = { scale: 0.36, width: 27, y: -14.4 }

/** The dice I cannot read are under the panel of their player */
export const seatDiceY = -9.3

/** My dice are below the control panel */
export const isMyDice = (player: PlayerRole, context: MaterialContext) => player === context.player
