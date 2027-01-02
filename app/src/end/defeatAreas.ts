import { GameResult } from '@gamepark/sky-team/GameResult'
import { DiceSpace, getActionSpaces, PanelAction } from '@gamepark/sky-team/material/DiceSpace'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { LandingCondition, LandingHelper } from '@gamepark/sky-team/rules/helpers/LandingHelper'
import { Board, getTable, internBoard, keroseneBoard } from '../locators/ModuleLayout'
import {
  altitudeSpacePosition,
  approachSpacePosition,
  axisCenter,
  diceSpaces,
  iceBrakesBoard,
  onPanel,
  trackSpaceSize,
  trackWindows,
  trackWindowSize
} from '../locators/TableLayout'
import { Place, PortraitLayout } from '../portrait/PortraitLayout'

export type DefeatArea = Board & { isRound?: boolean }

/** A part of the table, on the horizontal one, and what it lies on in the vertical one */
type Area = DefeatArea & { on: 'panel' | 'kerosene' | 'intern' }

const axis: Area = { ...onPanel(axisCenter), width: 7.9, height: 7.9, isRound: true, on: 'panel' }
const iceBrakes: Area = { ...iceBrakesBoard, ...onPanel(iceBrakesBoard), on: 'panel' }

const dieSpace = (space: DiceSpace): Area => ({ ...onPanel(diceSpaces[space]!), width: 2.3, height: 2.3, on: 'panel' })

/** The space and its light */
const switchSpace = (space: DiceSpace): Area => {
  const { x, y } = onPanel(diceSpaces[space]!)
  return { x, y: y + 0.85, width: 2.4, height: 3.9, on: 'panel' }
}

type Track = keyof typeof trackWindows

/** The current space of a track, or the window where it shows when the tracks are folded */
const trackSpace = (track: Track, { flight }: LandingHelper, isPortrait: boolean): Area => {
  if (isPortrait) return { ...onPanel(trackWindows[track]), ...trackWindowSize, on: 'panel' }
  const position = track === MaterialType.ApproachTrack ? approachSpacePosition(flight.position, flight) : altitudeSpacePosition(flight.altitude)
  return { ...position, ...trackSpaceSize, on: 'panel' }
}

/** The spaces of the player without enough dice left, or all the empty ones when the time is up */
const getMissingDice = ({ flight }: LandingHelper) => {
  const players = flight.game.players.filter((player) => flight.getMissingMandatorySpaces(player).length > 0)
  const short = players.filter((player) => flight.getMissingMandatorySpaces(player).length > flight.getDiceToPlay(player))
  return (short.length ? short : players).flatMap((player) => flight.getMissingMandatorySpaces(player))
}

/** What decided the end of the flight */
const getAreas = (result: GameResult, landing: LandingHelper, isPortrait: boolean): Area[] => {
  const { flight } = landing
  const approach = trackSpace(MaterialType.ApproachTrack, landing, isPortrait)
  const notDeployed = (action: PanelAction) =>
    getActionSpaces(action)
      .filter((space) => !flight.isDeployed(space))
      .map(switchSpace)
  switch (result) {
    case GameResult.Landed:
      return []
    case GameResult.Spin:
      return [axis]
    case GameResult.Collision:
    case GameResult.Overshoot:
      return [approach]
    case GameResult.MissedTurn:
      return [approach, axis]
    case GameResult.CrashBeforeAirport:
      return [approach, trackSpace(MaterialType.AltitudeTrack, landing, isPortrait)]
    case GameResult.MissingMandatoryDice:
      return getMissingDice(landing).map(dieSpace)
    case GameResult.TooFast:
      return getActionSpaces(PanelAction.Engines).map(dieSpace)
    case GameResult.OutOfKerosene:
      return [{ ...keroseneBoard, on: 'kerosene' }]
    case GameResult.InternNotTrained:
      return [{ ...internBoard, on: 'intern' }]
    case GameResult.BrakesNotDeployed:
      return [iceBrakes]
    case GameResult.LandingFailed:
      switch (landing.missing) {
        case LandingCondition.LandingGear:
          return notDeployed(PanelAction.LandingGear)
        case LandingCondition.Flaps:
          return notDeployed(PanelAction.Flaps)
        case LandingCondition.Axis:
          return [axis]
        default:
          return [approach]
      }
  }
}

const toPortrait = ({ x, y, width, height }: Board, { from, to, scale, rotateZ }: Place): Board => {
  const dx = (x - from.x) * scale
  const dy = (y - from.y) * scale
  return rotateZ
    ? { x: to.x - dy, y: to.y + dx, width: height * scale, height: width * scale }
    : { x: to.x + dx, y: to.y + dy, width: width * scale, height: height * scale }
}

/** The same areas, from the top left corner of the table */
export const getDefeatAreas = (result: GameResult, landing: LandingHelper, portrait?: PortraitLayout): DefeatArea[] => {
  const { xMin, yMin } = getTable(landing.flight)
  return getAreas(result, landing, portrait !== undefined).map(({ on, ...area }) =>
    portrait ? { ...area, ...toPortrait(area, portrait[on]) } : { ...area, x: area.x - xMin, y: area.y - yMin }
  )
}
