import { TokenDescription } from '@gamepark/react-game'
import { MaterialGame } from '@gamepark/rules-api'
import { Alarm } from '@gamepark/sky-team/material/Alarm'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { Module } from '@gamepark/sky-team/material/Module'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { HelpTopic, topicHelp } from '../help/HelpTopic'
import Alarm1 from '../images/modules/Alarm1.png'
import Alarm2 from '../images/modules/Alarm2.png'
import Alarm3 from '../images/modules/Alarm3.png'
import Alarm4 from '../images/modules/Alarm4.png'
import Alarm5 from '../images/modules/Alarm5.png'
import Alarm6 from '../images/modules/Alarm6.png'
import AlarmBack from '../images/modules/AlarmBack.png'
import InternToken1 from '../images/modules/InternToken1.png'
import InternToken2 from '../images/modules/InternToken2.png'
import InternToken3 from '../images/modules/InternToken3.png'
import InternToken4 from '../images/modules/InternToken4.png'
import InternToken5 from '../images/modules/InternToken5.png'
import InternToken6 from '../images/modules/InternToken6.png'
import KeroseneMarker from '../images/modules/KeroseneMarker.png'
import WindPlane from '../images/modules/WindPlane.png'
import { alarmTokenSize, internTokenSize } from '../locators/ModuleLayout'

export const internTokenImages: Record<number, string> = {
  1: InternToken1,
  2: InternToken2,
  3: InternToken3,
  4: InternToken4,
  5: InternToken5,
  6: InternToken6
}

export const alarmImages: Record<Alarm, string> = {
  [Alarm.Concentration]: Alarm1,
  [Alarm.LandingGear]: Alarm2,
  [Alarm.Brakes]: Alarm3,
  [Alarm.Flaps]: Alarm4,
  [Alarm.PilotRadio]: Alarm5,
  [Alarm.CopilotRadio]: Alarm6
}

class KeroseneMarkerDescription extends TokenDescription {
  width = 0.98
  height = 1.38
  image = KeroseneMarker
  transparency = true

  getImages(game?: MaterialGame) {
    return game && new FlightHelper(game).hasKerosene ? super.getImages() : []
  }

  displayHelp() {
    return topicHelp(HelpTopic.Kerosene)
  }
}

class WindPlaneDescription extends TokenDescription {
  width = 4.71
  height = 5
  image = WindPlane
  transparency = true

  getImages(game?: MaterialGame) {
    return game && new FlightHelper(game).hasWind ? super.getImages() : []
  }

  displayHelp() {
    return topicHelp(HelpTopic.Wind)
  }
}

class InternTokenDescription extends TokenDescription {
  width = internTokenSize.width
  height = internTokenSize.height
  images = internTokenImages
  transparency = true

  getImages(game?: MaterialGame) {
    return game && new FlightHelper(game).hasModule(Module.Intern) ? super.getImages() : []
  }

  displayHelp() {
    return topicHelp(HelpTopic.Intern)
  }
}

class AlarmTokenDescription extends TokenDescription {
  width = alarmTokenSize.width
  height = alarmTokenSize.height
  images = alarmImages
  backImage = AlarmBack
  transparency = true

  getImages(game?: MaterialGame) {
    return game && new FlightHelper(game).hasModule(Module.Alarms) ? super.getImages() : []
  }

  displayHelp() {
    return topicHelp(HelpTopic.Alarms)
  }
}

export const modulePieces = {
  [MaterialType.KeroseneMarker]: new KeroseneMarkerDescription(),
  [MaterialType.WindPlane]: new WindPlaneDescription(),
  [MaterialType.InternToken]: new InternTokenDescription(),
  [MaterialType.AlarmToken]: new AlarmTokenDescription()
}
