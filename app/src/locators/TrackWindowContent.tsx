import { Location } from '@gamepark/rules-api'
import { FC } from 'react'
import { TrackWindow } from '../help/TrackWindow'
import { useFlight } from '../help/useFlight'

export const TrackWindowContent: FC<{ location: Location }> = ({ location }) => <TrackWindow track={location.id} flight={useFlight()} />
