import { Module } from '@gamepark/sky-team/material/Module'
import { Scenario } from '@gamepark/sky-team/material/Scenario'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { MaterialGame } from '@gamepark/rules-api'
import { getAirportImage } from '../intro/airportImage'
import IceBrakesUnder from '../images/modules/IceBrakesUnder.jpg'
import InternTokenBack from '../images/modules/InternTokenBack.png'
import Copilot from '../images/panels/Copilot.jpg'
import Pilot from '../images/panels/Pilot.jpg'
import Runway from '../images/table/Runway.jpg'
import BlackMetal from '../images/theme/BlackMetal.webp'
import BlueKey from '../images/theme/BlueKey.webp'
import LightOn from '../images/theme/LightOn.webp'
import Metal from '../images/theme/Metal.webp'
import OrangeKey from '../images/theme/OrangeKey.webp'
import Screw from '../images/theme/Screw.webp'

/** The images that belong to no piece, nor to any location: panels of the players, textures of the windows and buttons, lamp of the help dialogs */
const themeImages = [Copilot, Pilot, Runway, BlackMetal, BlueKey, LightOn, Metal, OrangeKey, Screw]

/** What the loading screen waits for on top of the material. The framework only knows the images of the descriptions: one of them gives these. */
export const getScreenImages = (game?: MaterialGame) => {
  if (!game) return themeImages
  const flight = new FlightHelper(game)
  const airportImage = getAirportImage(flight.approachTrack.getItem<Scenario>()!.id)
  return [...themeImages, airportImage, ...(flight.visibleClosedSpaces.length ? [InternTokenBack] : []), ...(flight.hasModule(Module.IceBrakes) ? [IceBrakesUnder] : [])]
}
