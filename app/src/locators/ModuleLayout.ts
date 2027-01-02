import { XYCoordinates } from '@gamepark/rules-api'
import { Alarm } from '@gamepark/sky-team/material/Alarm'
import { Module } from '@gamepark/sky-team/material/Module'
import { DiceSpace } from '@gamepark/sky-team/material/DiceSpace'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { isShortScreen } from '../views/shortScreen'
import { approachSpacePosition, diceSpaces, onPanel, seatX } from './TableLayout'

/** What the modules add around the control panel. Each board stands at its center on the table. */
export type Board = { x: number; y: number; width: number; height: number }

const onBoard = (board: Board, { x, y }: XYCoordinates): XYCoordinates => ({ x: board.x - board.width / 2 + x, y: board.y - board.height / 2 + y })

/** On the left of the approach track, under the dice of the pilot */
export const keroseneBoard: Board = { x: -16.5, y: 1.95, width: 3.37, height: 18.31 }
const keroseneTop = 3.64
const keroseneUnit = 0.6295

/** Positions on each board, from its top left corner */
export const keroseneMarkerSpot = (units: number): XYCoordinates => ({ x: 2.08, y: keroseneTop + (20 - units) * keroseneUnit })
export const keroseneDieSpot: XYCoordinates = { x: 1.71, y: 1.58 }
export const keroseneMarkerPosition = (units: number) => onBoard(keroseneBoard, keroseneMarkerSpot(units))

/** On the right, under the dice of the copilot */
export const windBoard: Board = { x: 19.8, y: -3.2, width: 8.05, height: 7.97 }
/** 20 modifiers around the ring */
export const windAngle = 18
/** The value of the wind over the bottom right corner of its board, on a phone */
export const windValueArea: Board = { x: windBoard.x + 2.33, y: windBoard.y + 2.7, width: 4.2, height: 3.2 }

/** Under the control panel */
export const internBoard: Board = { x: 0, y: 11.6, width: 18.48, height: 2.78 }
export const internTokenSize = { width: 1.4, height: 2.53 }
/** The badge is as large as a die space, and its strap goes beyond: the center of the badge, not the one of the token, is on the space */
export const internTokenLift = 0.28
export const onInternSpot = ({ x, y }: XYCoordinates): XYCoordinates => ({ x, y: y - internTokenLift })
export const internTokenSpot = (place: number): XYCoordinates => ({ x: 3.63 + place * 2.24, y: 1.4 })
export const internDieSpots = { [DiceSpace.PilotIntern]: { x: 1.39, y: 1.4 }, [DiceSpace.CopilotIntern]: { x: 17.06, y: 1.4 } }
export const internTokenPosition = (place: number) => onBoard(internBoard, internTokenSpot(place))

/** A column on the far right */
export const alarmBoard: Board = { x: 27.3, y: -4.3, width: 4.48, height: 16.31 }
export const alarmTokenSize = { width: 3.96, height: 2.11 }
export const alarmTokenSpot = (place: number): XYCoordinates => ({ x: 2.24, y: 2.18 + place * 2.373 })
export const alarmTokenPosition = (place: number) => onBoard(alarmBoard, alarmTokenSpot(place))
/** From the center of an alarm token to its number */
export const alarmDieOffset = 0.93
export const spentDicePosition: XYCoordinates = { x: 25.7, y: 5.2 }

const alarmSpaces: Partial<Record<DiceSpace, Alarm>> = {
  [DiceSpace.Alarm1]: Alarm.Concentration,
  [DiceSpace.Alarm2]: Alarm.LandingGear,
  [DiceSpace.Alarm3]: Alarm.Brakes,
  [DiceSpace.Alarm4]: Alarm.Flaps,
  [DiceSpace.Alarm5]: Alarm.PilotRadio,
  [DiceSpace.Alarm6]: Alarm.CopilotRadio
}

export const isAlarmSpace = (space: DiceSpace) => alarmSpaces[space] !== undefined

/** The space of an alarm is on its token, wherever the token is */
export const isAlarmShown = (space: DiceSpace, flight: FlightHelper) => flight.getActiveAlarm(alarmSpaces[space]!).length > 0

/** Where the token of this alarm is on the board */
export const alarmPlace = (space: DiceSpace, flight: FlightHelper) => flight.getActiveAlarm(alarmSpaces[space]!).getItem()?.location.x ?? 0

export const diceSpacePosition = (space: DiceSpace, flight: FlightHelper): XYCoordinates => {
  const printed = diceSpaces[space]
  if (printed) return onPanel(printed)
  if (space === DiceSpace.Kerosene) return onBoard(keroseneBoard, keroseneDieSpot)
  if (space === DiceSpace.PilotIntern || space === DiceSpace.CopilotIntern) return onBoard(internBoard, internDieSpots[space])
  const { x, y } = alarmTokenPosition(alarmPlace(space, flight))
  return { x: x + alarmDieOffset, y }
}

/** On the left of the approach track, or of the kerosene board */
const leftX = (flight: FlightHelper) => (flight.hasKerosene ? -21.4 : seatX[PlayerRole.Pilot])
/** The traffic die waits beside the current approach space */
export const trafficDiePosition = (flight: FlightHelper): XYCoordinates =>
  flight.hasKerosene ? { x: -21.4, y: 5.2 } : { x: -16.3, y: approachSpacePosition(0, flight).y + 0.8 }
export const clockPosition = (flight: FlightHelper): XYCoordinates => ({ x: leftX(flight), y: isShortScreen() ? 8.9 : 9.6 })

/** The ability cards are printed large, and shown smaller once they are chosen */
export const abilityCardSize = { width: 8.79, height: 5.8 }
export const chosenAbilityScale = 0.62
const chosenAbilityGap = 4.1
/** Under the dice of the pilot */
const abilitiesY = -5.4

export const abilitySlotPosition = (index: number, flight: FlightHelper): XYCoordinates => ({ x: leftX(flight), y: abilitiesY + index * chosenAbilityGap })
export const abilitySlotArea = (flight: FlightHelper): Board => {
  const count = flight.scenario.abilities
  return {
    x: leftX(flight),
    y: abilitiesY + ((count - 1) * chosenAbilityGap) / 2,
    width: abilityCardSize.width * chosenAbilityScale + 0.3,
    height: (count - 1) * chosenAbilityGap + abilityCardSize.height * chosenAbilityScale + 0.3
  }
}

/** My dice go down when the board of the intern is under the control panel */
export const myDiceY = (flight: FlightHelper) => (flight.hasModule(Module.Intern) ? 14.9 : 12)

/** Without my dice under it, the table ends with the control panel, or with what is lower */
const getShortTableBottom = (flight: FlightHelper) => {
  if (flight.hasModule(Module.Intern)) return 13.2
  return flight.hasKerosene || flight.hasModule(Module.RealTime) ? 11.3 : 10.1
}

/** One column per player around the control panel, and one more for the alarms */
export const getTable = (flight: FlightHelper) => ({
  xMin: -24.7,
  xMax: flight.hasModule(Module.Alarms) ? 30 : 24.7,
  /** Above the control panel: the reroll button stands on its edge */
  yMin: -15.8,
  yMax: isShortScreen() ? getShortTableBottom(flight) : myDiceY(flight) + 2
})
