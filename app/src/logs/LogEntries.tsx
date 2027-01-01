import { css } from '@emotion/react'
import { MaterialLogProps } from '@gamepark/react-game'
import { DeleteItem, MoveItem } from '@gamepark/rules-api'
import { Airport, airportNames } from '@gamepark/sky-team/material/Airport'
import { AltitudeTracks } from '@gamepark/sky-team/material/AltitudeTrack'
import { DiceSpace, DiceSpaces, getActionSpaces, PanelAction } from '@gamepark/sky-team/material/DiceSpace'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { FC } from 'react'
import { Trans } from 'react-i18next'
import { useFlight } from '../help/useFlight'
import CoffeeToken from '../images/tokens/CoffeeToken.png'
import RerollToken from '../images/tokens/RerollToken.jpg'
import { ResultHeader } from '../scoring/ResultHeader'
import { flightBefore } from './logHelpers'
import { LogRow } from './LogRow'
import { iconCss, roundTokenCss } from './logs.css'

const altitudeOf = (flight: FlightHelper, space: number) =>
  (AltitudeTracks[flight.altitudeTrack.getItem()!.id as keyof typeof AltitudeTracks].length - 1 - space) * 1000

/** The start of the journal: the flight */
export const FlightLog: FC = () => {
  const { airport } = useFlight().scenario
  return (
    <div css={flightNameCss}>
      <Trans i18nKey="log.flight.to" defaults="Flight to {airport}" values={{ airport: `${Airport[airport]} ${airportNames[airport]}` }} />
    </div>
  )
}

export const RoundLog: FC<MaterialLogProps> = ({ context }) => {
  const flight = flightBefore(context.game)
  return (
    <div css={columnsCss}>
      <span>
        {flight.isLastRound ? (
          <Trans i18nKey="log.round.last" defaults="Last round" />
        ) : (
          <Trans i18nKey="log.round" defaults="Round {round}" values={{ round: flight.round }} />
        )}
      </span>
      <span>
        <Trans i18nKey="log.altitude" defaults="{altitude} feet" values={{ altitude: altitudeOf(flight, flight.altitude).toLocaleString() }} />
      </span>
    </div>
  )
}

export const RerollGainedLog: FC = () => (
  <LogRow piece={<img src={RerollToken} alt="" css={roundTokenCss} />}>
    <Trans i18nKey="log.reroll.gained" defaults="1 reroll token gained" />
  </LogRow>
)

export const CoffeeSpentLog: FC<MaterialLogProps<DeleteItem>> = ({ move }) => (
  <>
    <img src={CoffeeToken} alt="" css={iconCss} />
    <span>
      <Trans i18nKey="log.coffee.spent" defaults="{count, plural, one {# coffee spent} other {# coffees spent}}" count={move.quantity ?? 1} values={{ count: move.quantity ?? 1 }} />
    </span>
  </>
)

export const CoffeeGainedLog: FC = () => (
  <>
    <img src={CoffeeToken} alt="" css={iconCss} />
    <span>
      <Trans i18nKey="log.coffee.gained" defaults="1 coffee gained" />
    </span>
  </>
)

export const AxisLog: FC<MaterialLogProps<MoveItem>> = ({ move }) => {
  const tilt = move.location.x!
  if (tilt === 0) return <Trans i18nKey="log.axis.level" defaults="The plane is level again" />
  return tilt < 0 ? (
    <Trans i18nKey="log.axis.pilot" defaults="Tilt {tilt}, on the side of the pilot" values={{ tilt: -tilt }} />
  ) : (
    <Trans i18nKey="log.axis.copilot" defaults="Tilt {tilt}, on the side of the copilot" values={{ tilt }} />
  )
}

export const AdvanceLog: FC<MaterialLogProps<MoveItem>> = ({ move, context }) => {
  const distance = flightBefore(context.game).airport - move.location.x!
  return distance ? (
    <Trans
      i18nKey="log.advance"
      defaults="{count, plural, one {Advances, airport # space away} other {Advances, airport # spaces away}}"
      count={distance}
      values={{ count: distance }}
    />
  ) : (
    <Trans i18nKey="log.advance.airport" defaults="The plane arrives at the airport" />
  )
}

export const PlaneRemovedLog: FC<MaterialLogProps<DeleteItem>> = ({ context }) => {
  const flight = flightBefore(context.game)
  const values = { count: flight.planes.getQuantity() - 1 }
  return flight.scenario.penguins ? (
    <Trans i18nKey="log.plane.penguins" defaults="1 penguin out of the way, {count} left" values={values} />
  ) : (
    <Trans i18nKey="log.plane" defaults="1 airplane out of the way, {count} left" values={values} />
  )
}

/** A switch slides: the light of a landing gear, a flap or a brake turns green */
export const DeployLog: FC<MaterialLogProps<MoveItem>> = ({ move, context }) => {
  const flight = flightBefore(context.game)
  const { action } = DiceSpaces[flight.material(MaterialType.Switch).getItem(move.itemIndex).location.id as DiceSpace]
  const spaces = getActionSpaces(action)
  const values = { count: spaces.filter((space) => flight.isDeployed(space)).length + 1, total: spaces.length }
  if (action === PanelAction.LandingGear) return <Trans i18nKey="log.gear" defaults="Landing gear deployed: {count} of {total}" values={values} />
  if (action === PanelAction.Flaps) return <Trans i18nKey="log.flaps" defaults="Flaps deployed: {count} of {total}" values={values} />
  return <Trans i18nKey="log.brakes" defaults="Brakes deployed: {count} of {total}" values={values} />
}

export const ResultLog: FC = () => <ResultHeader />

const flightNameCss = css`
  font-size: 1.15em;
  font-weight: 700;
`

const columnsCss = css`
  display: flex;
  justify-content: space-between;
  gap: 1em;
  font-weight: 700;
`
