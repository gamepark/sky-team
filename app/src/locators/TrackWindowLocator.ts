import { LocationDescription, Locator } from '@gamepark/react-game'
import { Location } from '@gamepark/rules-api'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { HelpTopic, topicHelp } from '../help/HelpTopic'
import { TrackWindowContent } from './TrackWindowContent'
import { onPanel, trackWindows, trackWindowSize } from './TableLayout'

class TrackWindowDescription extends LocationDescription {
  width = trackWindowSize.width
  height = trackWindowSize.height
  content = TrackWindowContent

  displayHelp({ id }: Location) {
    return topicHelp(id === MaterialType.ApproachTrack ? HelpTopic.Approach : HelpTopic.Altitude)
  }
}

/** The two windows at the top of the control panel. The whole tracks are beside it. */
class TrackWindowLocator extends Locator {
  locationDescription = new TrackWindowDescription()
  locations = [MaterialType.ApproachTrack, MaterialType.AltitudeTrack].map((id) => ({ type: LocationType.TrackWindow, id }))

  getCoordinates({ id }: Location) {
    return { ...onPanel(trackWindows[id as keyof typeof trackWindows]), z: 0.05 }
  }
}

export const trackWindowLocator = new TrackWindowLocator()
