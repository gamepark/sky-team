import { Module } from '@gamepark/sky-team/material/Module'
import { HelpTopic } from '../help/HelpTopic'
import Alarms from '../images/modules/Alarms.png'
import { BoardDescription } from '../locators/ModuleLocators'
import { AlarmGrid } from './AlarmGrid'
import { alarmGridSize } from './PortraitLayout'

class AlarmGridDescription extends BoardDescription {
  content = AlarmGrid

  getImage() {
    return undefined
  }
}

export const alarmGridDescription = new AlarmGridDescription({ x: 0, y: 0, ...alarmGridSize }, Alarms, HelpTopic.Alarms, (flight) => flight.hasModule(Module.Alarms))
