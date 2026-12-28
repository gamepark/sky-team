import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { FC } from 'react'
import { RunwayText } from './RunwayText'

export const PlanesLeft: FC<{ flight: FlightHelper }> = ({ flight }) => (
  <RunwayText
    k="planes.now"
    en="Airplanes left on the track: {count}"
    penguins="Penguins left on the track: {count}"
    values={{ count: flight.planes.getQuantity() }}
  />
)

export const PlanesVictory = () => (
  <RunwayText
    k="planes.victory"
    en="At the end of the last round, no airplane may be left on the track."
    penguins="At the end of the last round, no penguin may be left on the track."
  />
)
