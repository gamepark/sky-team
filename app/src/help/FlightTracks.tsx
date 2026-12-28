import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { range } from 'es-toolkit'
import { FC } from 'react'
import { altitudeTracks, approachTracks } from '../material/trackImages'
import { TrackPicture } from './TrackPicture'

type FlightTrackProps = { flight: FlightHelper; scale?: number; isFramed?: boolean }

/** The approach track of the flight, with its airplanes */
export const FlightApproach: FC<FlightTrackProps> = ({ flight, scale = 0.95, isFramed }) => (
  <TrackPicture
    image={approachTracks[flight.approachTrack.getItem()!.id as keyof typeof approachTracks]}
    spaces={flight.airport + 1}
    current={flight.position}
    planes={range(flight.airport + 1).map((space) => flight.getPlanes(space).getQuantity())}
    penguins={flight.scenario.penguins}
    scale={scale}
    isFramed={isFramed}
  />
)

/** The altitude track of the flight, with its reroll tokens */
export const FlightAltitude: FC<FlightTrackProps> = ({ flight, scale = 0.95, isFramed }) => (
  <TrackPicture
    image={altitudeTracks[flight.altitudeTrack.getItem()!.id as keyof typeof altitudeTracks]}
    spaces={flight.altitudes.length}
    current={flight.altitude}
    rerolls={range(flight.altitudes.length).filter((space) => flight.hasRerollToken(space))}
    scale={scale}
    isFramed={isFramed}
  />
)
