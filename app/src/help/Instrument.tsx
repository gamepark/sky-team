import { css } from '@emotion/react'
import { XYCoordinates } from '@gamepark/rules-api'
import { DiceSpace, DiceSpaces, PanelAction, switchSpaces } from '@gamepark/sky-team/material/DiceSpace'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { Module } from '@gamepark/sky-team/material/Module'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { FC } from 'react'
import { internTokenImages } from '../material/ModulePieces'
import ControlPanel from '../images/panel/ControlPanel.png'
import AxisDial from '../images/tokens/AxisDial.png'
import BlueMarker from '../images/tokens/BlueMarker.png'
import CoffeeToken from '../images/tokens/CoffeeToken.png'
import OrangeMarker from '../images/tokens/OrangeMarker.png'
import RedMarker from '../images/tokens/RedMarker.png'
import RerollToken from '../images/tokens/RerollToken.jpg'
import Switch from '../images/tokens/Switch.jpg'
import IceBrakes from '../images/modules/IceBrakes.jpg'
import Closed from '../images/modules/InternTokenBack.png'
import { internTokenSize, onInternSpot } from '../locators/ModuleLayout'
import { tiltAngle } from '../locators/GaugeLocators'
import {
  axisCenter,
  brakeGaugeAngle,
  brakeGaugePosition,
  coffeeSpaces,
  coffeeTokenSize,
  diceSpaces,
  iceBrakeMarkerPosition,
  iceBrakesBoard,
  getSwitchPosition,
  panelSize,
  rerollReserve,
  speedGaugeAngle,
  speedGaugePosition,
  trackWindows,
  trackWindowSize
} from '../locators/TableLayout'
import { PlacedDie } from './PlacedDie'
import { TrackWindow } from './TrackWindow'
import { nightShade, panelBack } from '../theme/colors'

/** A part of the control panel, in centimeters from its top left corner */
export type PanelArea = { x: number; y: number; width: number; height: number }

type PieceProps = { image: string; at: XYCoordinates; width: number; height: number; angle?: number; radius?: number }

export const Piece: FC<PieceProps> = ({ image, at, width, height, angle = 0, radius = 0 }) => (
  <div
    css={pieceCss}
    style={{
      backgroundImage: `url(${image})`,
      left: `${at.x - width / 2}em`,
      top: `${at.y - height / 2}em`,
      width: `${width}em`,
      height: `${height}em`,
      borderRadius: `${radius}em`,
      transform: `rotate(${angle}deg)`
    }}
  />
)

/** The back of an intern token, on a space out of order */
export const ClosedToken: FC<{ at: XYCoordinates }> = ({ at }) => <Piece image={Closed} at={onInternSpot(at)} {...internTokenSize} />

/** An intern token played on a die space */
export const PlacedInternToken: FC<{ id: number; at: XYCoordinates }> = ({ id, at }) => (
  <Piece image={internTokenImages[id]} at={onInternSpot(at)} {...internTokenSize} />
)

/** A part of the control panel as it is now in the game: the dial, the markers, the switches and the dice where they are */
export const Instrument: FC<{ flight: FlightHelper; area: PanelArea; scale: number }> = ({ flight, area, scale }) => {
  const speed = (player: PlayerRole) => flight.getAerodynamicsMarker(player).getItem()!.location.x!
  const brake = flight.brakeMarker.getItem()!.location.x!
  const hasIceBrakes = flight.hasModule(Module.IceBrakes)
  const isOnPanel = (space: DiceSpace) => diceSpaces[space] !== undefined
  return (
    <div css={frameCss} style={{ fontSize: `${scale}em`, width: `${area.width}em`, height: `${area.height}em` }}>
      <div css={panelCss} style={{ left: `${-area.x}em`, top: `${-area.y}em` }}>
        {([MaterialType.ApproachTrack, MaterialType.AltitudeTrack] as const).map((track) => (
          <div key={track} css={trackWindowCss} style={{ left: `${trackWindows[track].x}em`, top: `${trackWindows[track].y}em` }}>
            <TrackWindow track={track} flight={flight} />
          </div>
        ))}
        <Piece image={AxisDial} at={axisCenter} width={6.07} height={6.07} angle={flight.tilt * tiltAngle} />
        {[PlayerRole.Pilot, PlayerRole.Copilot].map((player) => (
          <Piece
            key={player}
            image={player === PlayerRole.Pilot ? BlueMarker : OrangeMarker}
            at={speedGaugePosition(speed(player))}
            width={0.65}
            height={1}
            angle={speedGaugeAngle(speed(player)) - 90}
          />
        ))}
        {hasIceBrakes ? (
          <>
            <Piece image={IceBrakes} at={iceBrakesBoard} width={iceBrakesBoard.width} height={iceBrakesBoard.height} />
            <Piece image={RedMarker} at={iceBrakeMarkerPosition(brake)} width={0.65} height={1} />
          </>
        ) : (
          <Piece image={RedMarker} at={brakeGaugePosition(brake)} width={0.65} height={1} angle={brakeGaugeAngle(brake) - 90} />
        )}
        {switchSpaces
          .filter((space) => !hasIceBrakes || DiceSpaces[space].action !== PanelAction.Brakes)
          .map((space) => {
            const { x, y } = getSwitchPosition(space)
            return <Piece key={space} image={Switch} at={{ x: x + (flight.isDeployed(space) ? -0.4 : 0.4), y }} width={0.9} height={0.9} radius={0.18} />
          })}
        {coffeeSpaces.slice(0, flight.coffees.getQuantity()).map((space) => (
          <Piece key={space.y * 100 + space.x} image={CoffeeToken} at={space} {...coffeeTokenSize} />
        ))}
        {flight.rerollTokens.length > 0 && <Piece image={RerollToken} at={rerollReserve} width={1.65} height={1.65} radius={0.83} />}
        {flight.visibleClosedSpaces.filter(isOnPanel).map((space) => (
          <ClosedToken key={space} at={diceSpaces[space]!} />
        ))}
        {flight.placedInternTokens
          .filter<number>((token) => isOnPanel(token.location.id))
          .getItems<number>()
          .map(({ id, location }) => (
            <PlacedInternToken key={id} id={id} at={diceSpaces[location.id as DiceSpace]!} />
          ))}
        {flight.placedDice
          .filter<number>((die) => isOnPanel(die.location.id))
          .getItems<number>()
          .map(({ id, location }) => (
            <PlacedDie key={location.id} id={id} value={location.rotation} at={diceSpaces[location.id as DiceSpace]!} />
          ))}
      </div>
    </div>
  )
}

const frameCss = css`
  position: relative;
  flex: none;
  overflow: hidden;
  border-radius: 0.4em;
  box-shadow: 0 0.1em 0.4em ${nightShade(0.5)};
`

const panelCss = css`
  position: absolute;
  width: ${panelSize.width}em;
  height: ${panelSize.height}em;
  background: url(${ControlPanel}) center / 100% 100% no-repeat ${panelBack};
`

/** The current space of each track shows through its window, as on the table */
const trackWindowCss = css`
  position: absolute;
  width: ${trackWindowSize.width}em;
  height: ${trackWindowSize.height}em;
  translate: -50% -50%;
`

const pieceCss = css`
  position: absolute;
  background-size: 100% 100%;
`
