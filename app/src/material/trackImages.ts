import { AltitudeTrack } from '@gamepark/sky-team/material/AltitudeTrack'
import { Scenario } from '@gamepark/sky-team/material/Scenario'
import { getEnumValues } from '@gamepark/rules-api'
import AltitudeA from '../images/tracks/AltitudeA.jpg'
import AltitudeB from '../images/tracks/AltitudeB.jpg'
import AltitudeC from '../images/tracks/AltitudeC.jpg'
import AltitudeD from '../images/tracks/AltitudeD.jpg'
import AltitudeGreenYellow from '../images/tracks/AltitudeGreenYellow.jpg'
import AltitudeRedBlack from '../images/tracks/AltitudeRedBlack.jpg'

const files = import.meta.glob<string>('../images/tracks/approach/*.jpg', { eager: true, import: 'default' })

/** Each file has the name of its scenario */
export const approachTracks = Object.fromEntries(
  getEnumValues(Scenario).map((scenario) => [scenario, files[`../images/tracks/approach/${Scenario[scenario]}.jpg`]])
) as Record<Scenario, string>

export const altitudeTracks: Record<AltitudeTrack, string> = {
  [AltitudeTrack.GreenYellow]: AltitudeGreenYellow,
  [AltitudeTrack.RedBlack]: AltitudeRedBlack,
  [AltitudeTrack.TrackA]: AltitudeA,
  [AltitudeTrack.TrackB]: AltitudeB,
  [AltitudeTrack.TrackC]: AltitudeC,
  [AltitudeTrack.TrackD]: AltitudeD
}
