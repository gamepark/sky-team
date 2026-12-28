import { css } from '@emotion/react'
import { GameResult } from '@gamepark/sky-team/GameResult'
import { LandingCondition, LandingHelper } from '@gamepark/sky-team/rules/helpers/LandingHelper'
import { FC, ReactNode } from 'react'
import { FlightAltitude, FlightApproach } from '../help/FlightTracks'
import { Instrument, PanelArea } from '../help/Instrument'
import { InternPicture, KerosenePicture } from '../help/ModulePictures'
import { greenDeep, red } from '../theme/colors'

/** The parts of the control panel, in centimeters */
const axis: PanelArea = { x: 3.05, y: 0.6, width: 11.4, height: 9.4 }
const engines: PanelArea = { x: 4, y: 11, width: 9.5, height: 9.4 }
const brakes: PanelArea = { x: 4.05, y: 11, width: 9.4, height: 9.2 }
const iceBrakes: PanelArea = { x: 3, y: 14.4, width: 11.5, height: 6.6 }
const gear: PanelArea = { x: 0, y: 8.2, width: 4.6, height: 11.6 }
const flaps: PanelArea = { x: 12.9, y: 8.2, width: 4.6, height: 16.2 }
/** The axis and the engines */
const mandatory: PanelArea = { x: 3.05, y: 2.6, width: 11.4, height: 12.8 }

/** The width of the picture, in em of the window */
const pictureWidth = 13

const Panel: FC<{ landing: LandingHelper; area: PanelArea }> = ({ landing, area }) => (
  <Instrument flight={landing.flight} area={area} scale={Math.min(pictureWidth / area.width, 13 / area.height)} />
)

/** The piece that decided the end of the flight, as it is on the table */
const getPicture = (result: GameResult, landing: LandingHelper): ReactNode => {
  const { flight } = landing
  const approach = <FlightApproach flight={flight} scale={0.62} />
  switch (result) {
    case GameResult.Landed:
    case GameResult.Spin:
      return <Panel landing={landing} area={axis} />
    case GameResult.Collision:
    case GameResult.Overshoot:
      return approach
    case GameResult.MissedTurn:
      return (
        <>
          {approach}
          <Instrument flight={flight} area={{ x: 5.4, y: 3.6, width: 6.7, height: 6.7 }} scale={0.9} />
        </>
      )
    case GameResult.CrashBeforeAirport:
      return (
        <>
          {approach}
          <FlightAltitude flight={flight} scale={0.62} />
        </>
      )
    case GameResult.MissingMandatoryDice:
      return <Panel landing={landing} area={mandatory} />
    case GameResult.TooFast:
      return <Panel landing={landing} area={flight.areIceBrakesDeployed ? brakes : engines} />
    case GameResult.OutOfKerosene:
      return <KerosenePicture flight={flight} />
    case GameResult.InternNotTrained:
      return <InternPicture flight={flight} />
    case GameResult.BrakesNotDeployed:
      return <Panel landing={landing} area={iceBrakes} />
    case GameResult.LandingFailed:
      switch (landing.missing) {
        case LandingCondition.LandingGear:
          return <Panel landing={landing} area={gear} />
        case LandingCondition.Flaps:
          return <Panel landing={landing} area={flaps} />
        case LandingCondition.Axis:
          return <Panel landing={landing} area={axis} />
        default:
          return approach
      }
  }
}

export const ResultPicture: FC<{ result: GameResult; landing: LandingHelper }> = ({ result, landing }) => (
  <div css={[frameCss, { borderColor: result === GameResult.Landed ? greenDeep : red }]}>{getPicture(result, landing)}</div>
)

const frameCss = css`
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 0.6em;
  padding: 0.4em;
  border: 0.15em solid;
  border-radius: 0.6em;
`
