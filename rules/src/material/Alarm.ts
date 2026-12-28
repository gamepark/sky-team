import { PlayerRole } from '../PlayerRole'
import { PanelAction } from './DiceSpace'

/** The value of each alarm is the die that resets it */
export enum Alarm {
  Concentration = 1,
  LandingGear,
  Brakes,
  Flaps,
  PilotRadio,
  CopilotRadio
}

export type AlarmDescription = {
  /** The action that has no effect until the alarm is reset */
  action: PanelAction
  /** Only the spaces of this player are out of order */
  player?: PlayerRole
}

export const Alarms: Record<Alarm, AlarmDescription> = {
  [Alarm.Concentration]: { action: PanelAction.Concentration },
  [Alarm.LandingGear]: { action: PanelAction.LandingGear },
  [Alarm.Brakes]: { action: PanelAction.Brakes },
  [Alarm.Flaps]: { action: PanelAction.Flaps },
  [Alarm.PilotRadio]: { action: PanelAction.Radio, player: PlayerRole.Pilot },
  [Alarm.CopilotRadio]: { action: PanelAction.Radio, player: PlayerRole.Copilot }
}
