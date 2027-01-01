import { fitTableHeight, PortraitScreen } from '@gamepark/react-game'
import { XYCoordinates } from '@gamepark/rules-api'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { Module } from '@gamepark/sky-team/material/Module'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import {
  abilityCardSize,
  abilitySlotPosition,
  alarmTokenPosition,
  chosenAbilityScale,
  clockPosition,
  internBoard,
  keroseneBoard,
  myDiceY,
  spentDicePosition,
  trafficDiePosition,
  windBoard
} from '../locators/ModuleLayout'
import {
  altitudeTrackPosition,
  approachTrackPosition,
  getTrackHeight,
  panelCenter,
  panelSize,
  seatDiceY,
  seatX,
  trackSize,
  trackWindows,
  trackWindowSize
} from '../locators/TableLayout'
import { TableView } from './TableView'

/** Something of the horizontal table, with all that lies on it: its center goes from a place to another, at another size */
export type Place = { from: XYCoordinates; to: XYCoordinates; scale: number; rotateZ?: number; z?: number }

/** The panel of a player, from the top left corner of the table. The width is in em of the panel. */
export type SeatPlace = { x: number; y: number; scale: number; width: number }

export type PortraitLayout = {
  height: number
  panel: Place
  approach: Place
  altitude: Place
  kerosene: Place
  wind: Place
  intern: Place
  /** Two lines of three alarms, instead of a column */
  alarms: Place[]
  abilities: Place[]
  trafficDie: Place
  spentDice: Place
  clock: Place
  dice: Record<PlayerRole, Place>
  seats: Record<PlayerRole, SeatPlace>
}

/** In em, that are no longer centimeters: the control panel nearly has the width of the screen */
export const portraitWidth = 18.3
const portraitHeights = { min: 26, max: 42 }
const edge = 0.3
const width = portraitWidth - 2 * edge
const gap = 0.25

/** The panels of the players, with the dice of my teammate between them */
const seatScale = 0.273
/** Narrower than on the horizontal table, to be larger: only the picture loses some width */
const seatWidth = 24
const seat = { width: seatWidth * seatScale, height: 2.4 }
const diceScale = 1.28
const diceHeight = 2.4

export const alarmCell = { width: 4.15, height: 2.3 }
export const alarmGrid = { columns: 3, lines: 2 }
export const alarmGridSize = { width: alarmCell.width * alarmGrid.columns, height: alarmCell.height * alarmGrid.lines }
/** From the center of the grid */
export const alarmCellCenter = (place: number): XYCoordinates => ({
  x: ((place % alarmGrid.columns) - (alarmGrid.columns - 1) / 2) * alarmCell.width,
  y: (Math.floor(place / alarmGrid.columns) - (alarmGrid.lines - 1) / 2) * alarmCell.height
})

const chosenCard = { width: abilityCardSize.width * chosenAbilityScale, height: abilityCardSize.height * chosenAbilityScale }

type BlockName = 'traffic' | 'clock' | 'wind' | 'alarms' | 'ability'
type Block = { name: BlockName; width: number; height: number; maxScale: number }
type PlacedBlock = { name: BlockName; x: number; y: number; scale: number }

/** What the modules add, in the line at the bottom */
const getBlocks = (flight: FlightHelper): Block[] => {
  const hasAlarms = flight.hasModule(Module.Alarms)
  const blocks: Block[] = []
  if (flight.hasWind) blocks.push({ name: 'wind', width: windBoard.width, height: windBoard.height, maxScale: 0.62 })
  if (hasAlarms) blocks.push({ name: 'alarms', ...alarmGridSize, maxScale: 1 })
  // The abilities can also use the traffic die
  if (flight.hasTraffic || flight.scenario.abilities || hasAlarms) blocks.push({ name: 'traffic', width: 2.3, height: hasAlarms ? 3.4 : 2.3, maxScale: 1.1 })
  if (flight.hasModule(Module.RealTime)) blocks.push({ name: 'clock', width: 4.6, height: 4.6, maxScale: 0.85 })
  for (let i = 0; i < flight.scenario.abilities; i++) blocks.push({ name: 'ability', ...chosenCard, maxScale: 1.2 })
  return blocks
}

/** All as high as possible in the same line, without going over the width */
const fitLine = (blocks: Block[]) => {
  if (!blocks.length) return { height: 0, scales: [] }
  const available = width - gap * (blocks.length - 1)
  for (let height = 4.4; ; height -= 0.05) {
    const scales = blocks.map((block) => Math.min(block.maxScale, height / block.height))
    if (blocks.reduce((sum, block, index) => sum + block.width * scales[index], 0) <= available) {
      return { height: Math.max(...blocks.map((block, index) => block.height * scales[index])), scales }
    }
  }
}

const placeLine = (blocks: Block[], scales: number[], y: number): PlacedBlock[] => {
  const used = blocks.reduce((sum, block, index) => sum + block.width * scales[index], 0)
  const space = Math.min(1, (width - used) / (blocks.length + 1))
  let x = (portraitWidth - used - space * (blocks.length - 1)) / 2
  return blocks.map(({ name, width }, index) => {
    const scale = scales[index]
    const center = x + (width * scale) / 2
    x += width * scale + space
    return { name, x: center, y, scale }
  })
}

const keroseneLying = { scale: width / keroseneBoard.height, height: (keroseneBoard.width * width) / keroseneBoard.height }

/** The gauge lies under the dice on a long phone. On a short one it stands beside the control panel, when that one can be larger this way. */
const fitPanel = (hasKerosene: boolean, height: number) => {
  const largest = width / panelSize.width
  if (!hasKerosene) return { scale: Math.min(largest, height / panelSize.height), standing: 0 }
  const lying = Math.min(largest, (height - keroseneLying.height - gap) / panelSize.height)
  const minStanding = 0.68
  const beside = Math.min((width - gap - keroseneBoard.width * minStanding) / panelSize.width, height / panelSize.height)
  if (lying >= beside) return { scale: lying, standing: 0 }
  const left = width - gap - panelSize.width * beside
  return { scale: beside, standing: Math.min(left / keroseneBoard.width, (panelSize.height * beside) / keroseneBoard.height) }
}

/** From the top to the bottom: the players, the control panel, the intern, the dice, the kerosene, the modules. The control panel takes what is left. */
const computeLayout = (height: number, flight: FlightHelper, view: TableView, player?: PlayerRole): PortraitLayout => {
  const spaces = flight.airport + 1
  const center = portraitWidth / 2
  const blocks = getBlocks(flight)
  const line = fitLine(blocks)
  const lineHeight = line.height && line.height + gap
  const internScale = width / internBoard.width
  const internHeight = flight.hasModule(Module.Intern) ? internBoard.height * internScale + gap : 0

  const top = edge + seat.height + gap
  const available = height - top - internHeight - gap - diceHeight - lineHeight - edge
  const { scale, standing } = fitPanel(flight.hasKerosene, available)
  const lyingHeight = flight.hasKerosene && !standing ? keroseneLying.height + gap : 0
  /** On the longest phones, what the control panel cannot take is shared between the lines */
  const spare = Math.max(0, available - lyingHeight - panelSize.height * scale)
  const space = Math.min(1, spare / 4)
  const panelTop = top + space
  const panelHeight = panelSize.height * scale

  const internY = panelTop + panelHeight + gap + (internBoard.height * internScale) / 2
  const diceY = panelTop + panelHeight + internHeight + gap + space + diceHeight / 2
  const lyingY = diceY + diceHeight / 2 + space / 2 + keroseneLying.height / 2
  const lineY = diceY + diceHeight / 2 + space / 2 + lyingHeight + gap / 2 + line.height / 2
  const placed = placeLine(blocks, line.scales, lineY)
  const block = (name: BlockName) => placed.find((block) => block.name === name) ?? { x: center, y: lineY, scale: 1 }

  const standingWidth = standing ? keroseneBoard.width * standing + gap : 0
  const panelX = standing ? edge + standingWidth + (width - standingWidth) / 2 : center
  const dicePanel: Place = { from: panelCenter, to: { x: panelX, y: panelTop + panelHeight / 2 }, scale }
  const alarms = block('alarms')
  const traffic = block('traffic')
  const cards = placed.filter((block) => block.name === 'ability')
  const isBriefing = view === TableView.Briefing
  const briefing = getBriefing(panelTop, panelHeight, spaces, flight.scenario.abilities, standingWidth)

  /** While the dice are placed, a whole track is folded behind its window */
  const fold = (track: keyof typeof trackWindows, from: XYCoordinates): Place => ({
    from,
    to: {
      x: dicePanel.to.x + (trackWindows[track].x - panelSize.width / 2) * scale,
      y: dicePanel.to.y + (trackWindows[track].y - panelSize.height / 2) * scale
    },
    scale: (0.8 * trackWindowSize.height * scale) / getTrackHeight(8),
    z: -0.5
  })
  const approachFrom = approachTrackPosition(spaces)

  const dicePlace = (role: PlayerRole): Place => {
    const isPilot = role === PlayerRole.Pilot
    if (role === player) return { from: { x: 0, y: myDiceY(flight) }, to: { x: center, y: diceY }, scale: diceScale }
    const from = { x: seatX[role], y: seatDiceY }
    // A spectator has no dice: the ones of both players take their place
    if (player === undefined) return { from, to: { x: edge + width * (isPilot ? 0.25 : 0.75), y: diceY }, scale: 0.95 }
    return { from, to: { x: center, y: edge + seat.height / 2 }, scale: 0.48 }
  }

  return {
    height,
    panel: isBriefing ? { from: panelCenter, ...briefing.panel } : dicePanel,
    approach: isBriefing ? { from: approachFrom, ...briefing.approach } : fold(MaterialType.ApproachTrack, approachFrom),
    altitude: isBriefing ? { from: altitudeTrackPosition, ...briefing.altitude } : fold(MaterialType.AltitudeTrack, altitudeTrackPosition),
    kerosene: standing
      ? { from: keroseneBoard, to: { x: edge + (keroseneBoard.width * standing) / 2, y: panelTop + (keroseneBoard.height * standing) / 2 }, scale: standing }
      : { from: keroseneBoard, to: { x: center, y: lyingY }, scale: keroseneLying.scale, rotateZ: 90 },
    wind: { from: windBoard, to: block('wind'), scale: block('wind').scale },
    intern: { from: internBoard, to: { x: center, y: internY }, scale: internScale },
    alarms: Array.from({ length: alarmGrid.columns * alarmGrid.lines }, (_, place) => {
      const cell = alarmCellCenter(place)
      return { from: alarmTokenPosition(place), to: { x: alarms.x + cell.x * alarms.scale, y: alarms.y + cell.y * alarms.scale }, scale: alarms.scale }
    }),
    abilities: cards.map(({ x, y, scale }, index) => ({
      from: abilitySlotPosition(index, flight),
      ...(isBriefing ? briefing.abilities[index] : { to: { x, y }, scale })
    })),
    trafficDie: {
      from: trafficDiePosition(flight),
      to: { x: traffic.x, y: traffic.y - (flight.hasModule(Module.Alarms) ? 0.55 * traffic.scale : 0) },
      scale: traffic.scale
    },
    // The second of the three dice is in the middle
    spentDice: { from: { x: spentDicePosition.x + 1.8, y: spentDicePosition.y }, to: { x: traffic.x, y: traffic.y + 1.25 * traffic.scale }, scale: 0.45 * traffic.scale },
    clock: { from: clockPosition(flight), to: block('clock'), scale: block('clock').scale },
    dice: { [PlayerRole.Pilot]: dicePlace(PlayerRole.Pilot), [PlayerRole.Copilot]: dicePlace(PlayerRole.Copilot) },
    seats: {
      [PlayerRole.Pilot]: { x: edge, y: edge, scale: seatScale, width: seatWidth },
      [PlayerRole.Copilot]: { x: edge + width - seat.width, y: edge, scale: seatScale, width: seatWidth }
    }
  }
}

type Target = Omit<Place, 'from'>

/** The approach on the left and the altitude on the right as on the horizontal table, and between them a small control panel above the abilities */
const getBriefing = (top: number, height: number, spaces: number, abilities: number, left: number) => {
  const available = width - left
  const trackScale = Math.min((available * 0.27) / trackSize.width, height / Math.max(getTrackHeight(spaces), trackSize.height))
  const trackWidth = trackSize.width * trackScale
  const middle = available - 2 * (trackWidth + gap)
  const x = edge + left + available / 2
  const track = (x: number, spaces: number): Target => ({ to: { x, y: top + (getTrackHeight(spaces) * trackScale) / 2 }, scale: trackScale })
  const panelScale = Math.min(middle / panelSize.width, (height * (abilities > 1 ? 0.5 : 0.65)) / panelSize.height)
  const panelHeight = panelSize.height * panelScale
  const cardsHeight = height - panelHeight - gap * abilities
  const cardScale = abilities ? Math.min(middle / chosenCard.width, cardsHeight / abilities / chosenCard.height) : 1
  return {
    approach: track(edge + left + trackWidth / 2, spaces),
    altitude: track(edge + width - trackWidth / 2, 7),
    panel: { to: { x, y: top + panelHeight / 2 }, scale: panelScale },
    abilities: Array.from({ length: abilities }, (_, index) => ({
      to: { x, y: top + panelHeight + (index + 1) * gap + (index + 0.5) * chosenCard.height * cardScale },
      scale: cardScale
    }))
  }
}

/** Kept: the same table gives the same object */
const layouts = new Map<string, PortraitLayout>()

export const getPortraitLayout = (screen: PortraitScreen, flight: FlightHelper, view: TableView, player?: PlayerRole): PortraitLayout => {
  // The framework gives whole numbers: ten times larger, not to lose a line
  const height = fitTableHeight(screen, portraitWidth * 10, { min: portraitHeights.min * 10, max: portraitHeights.max * 10 }) / 10
  const key = [height, flight.approachTrack.getItem()!.id, view, player].join('_')
  if (!layouts.has(key)) layouts.set(key, computeLayout(height, flight, view, player))
  return layouts.get(key)!
}
