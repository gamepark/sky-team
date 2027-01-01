import { css } from '@emotion/react'
import { XYCoordinates } from '@gamepark/rules-api'
import { Alarm } from '@gamepark/sky-team/material/Alarm'
import { DiceSpace } from '@gamepark/sky-team/material/DiceSpace'
import { Module } from '@gamepark/sky-team/material/Module'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { FC, ReactNode } from 'react'
import { PlacedDie } from './PlacedDie'
import AlarmBack from '../images/modules/AlarmBack.png'
import Alarms from '../images/modules/Alarms.png'
import Intern from '../images/modules/Intern.png'
import Kerosene from '../images/modules/Kerosene.jpg'
import KeroseneMarker from '../images/modules/KeroseneMarker.png'
import Wind from '../images/modules/Wind.png'
import WindPlane from '../images/modules/WindPlane.png'
import {
  alarmBoard,
  alarmTokenSpot,
  Board,
  internBoard,
  internDieSpots,
  internTokenSpot,
  keroseneBoard,
  keroseneDieSpot,
  keroseneMarkerSpot,
  windAngle,
  windBoard
} from '../locators/ModuleLayout'
import { alarmImages } from '../material/ModulePieces'
import { ClosedToken, Piece, PlacedInternToken } from './Instrument'
import { nightShade } from '../theme/colors'

const BoardPicture: FC<{ board: Board; image: string; angle?: number; scale: number; children?: ReactNode }> = ({
  board,
  image,
  angle = 0,
  scale,
  children
}) => (
  <div css={boardCss} style={{ fontSize: `${scale}em`, width: `${board.width}em`, height: `${board.height}em` }}>
    <Piece image={image} at={{ x: board.width / 2, y: board.height / 2 }} width={board.width} height={board.height} angle={angle} />
    {children}
  </div>
)

/** The die on a space, or the intern token played like a die */
const DieOn: FC<{ flight: FlightHelper; space: DiceSpace; at: XYCoordinates }> = ({ flight, space, at }) => {
  const die = flight.placedDice.locationId(space).getItem<number>()
  if (die) return <PlacedDie id={die.id} value={die.location.rotation} at={at} />
  const token = flight.placedInternTokens.locationId(space).getItem<number>()
  return token ? <PlacedInternToken id={token.id} at={at} /> : null
}

/** The boards of the modules, as they are now on the table */
export const KerosenePicture: FC<{ flight: FlightHelper }> = ({ flight }) => (
  <BoardPicture board={keroseneBoard} image={Kerosene} scale={1.1}>
    <Piece image={KeroseneMarker} at={keroseneMarkerSpot(flight.kerosene)} width={0.98} height={1.38} />
    {flight.hasModule(Module.KeroseneLeak) && <ClosedToken at={keroseneDieSpot} />}
    <DieOn flight={flight} space={DiceSpace.Kerosene} at={keroseneDieSpot} />
  </BoardPicture>
)

export const WindPicture: FC<{ flight: FlightHelper }> = ({ flight }) => (
  <BoardPicture board={windBoard} image={Wind} angle={flight.hasModule(Module.Headwind) ? 180 : 0} scale={1.6}>
    <Piece
      image={WindPlane}
      at={{ x: windBoard.width / 2, y: windBoard.height / 2 }}
      width={4.71}
      height={5}
      angle={flight.windPlane.getItem()!.location.x! * windAngle}
    />
  </BoardPicture>
)

export const InternPicture: FC<{ flight: FlightHelper }> = ({ flight }) => (
  <BoardPicture board={internBoard} image={Intern} scale={0.85}>
    {flight.internTokens.getItems<number>().map(({ id, location }) => (
      <PlacedInternToken key={id} id={id} at={internTokenSpot(location.x!)} />
    ))}
    <DieOn flight={flight} space={DiceSpace.PilotIntern} at={internDieSpots[DiceSpace.PilotIntern]} />
    <DieOn flight={flight} space={DiceSpace.CopilotIntern} at={internDieSpots[DiceSpace.CopilotIntern]} />
  </BoardPicture>
)

export const AlarmsPicture: FC<{ flight: FlightHelper }> = ({ flight }) => (
  <BoardPicture board={alarmBoard} image={Alarms} scale={1.1}>
    {flight.alarms.getItems<Alarm>().map(({ id, location }) => (
      <Piece key={location.x} image={location.rotation ? alarmImages[id] : AlarmBack} at={alarmTokenSpot(location.x!)} width={3.96} height={2.11} />
    ))}
  </BoardPicture>
)

const boardCss = css`
  position: relative;
  flex: none;
  filter: drop-shadow(0 0.1em 0.2em ${nightShade(0.5)});
`
