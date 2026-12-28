import { useAnimation } from '@gamepark/react-game'
import { isMoveItemType, MaterialMove } from '@gamepark/rules-api'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { useFlight } from '../help/useFlight'

export type TrackType = MaterialType.ApproachTrack | MaterialType.AltitudeTrack

/** The current space of a track. As soon as the airplane leaves for the next space, that one is given, with the duration of the way. */
export const useTrackPosition = (track: TrackType) => {
  const flight = useFlight()
  const animation = useAnimation<MaterialMove<PlayerRole, MaterialType, LocationType>>(({ move }) => isMoveItemType(track)(move))
  const move = animation?.move
  const current = track === MaterialType.ApproachTrack ? flight.position : flight.altitude
  return { position: (move && isMoveItemType(track)(move) ? move.location.x : undefined) ?? current, duration: animation?.duration ?? 0 }
}
