import { Alarm } from './Alarm'
import { DiceSpace, getActionSpaces, PanelAction } from './DiceSpace'

/** What a scenario adds to the rules of the first flight */
export enum Module {
  Kerosene = 1,
  /** The kerosene goes down with the difference between the engine dice */
  KeroseneLeak,
  Intern,
  Wind,
  /** The wind board is upside down: the wind blows from the front */
  Headwind,
  RealTime,
  IceBrakes,
  Alarms,
  /** The flight starts at 5000 feet */
  Start5000,
  /** No engines: the plane advances by itself, and each player keeps one die */
  Gliding,
  /** No landing gear */
  BellyLanding,
  /** The landing gear has no effect on the speed, and only the first brake works */
  StuckGear,
  /** No briefing during the whole game */
  TotalTrust
}

export type ModuleDescription = {
  /** Die spaces that only exist with this module */
  opens?: DiceSpace[]
  /** Die spaces that cannot be used with this module */
  closes?: DiceSpace[]
  /** The only alarms of the scenario. All of them are used when it is not set. */
  alarms?: Alarm[]
}

export const Modules: Record<Module, ModuleDescription> = {
  [Module.Kerosene]: { opens: getActionSpaces(PanelAction.Kerosene) },
  [Module.KeroseneLeak]: {},
  [Module.Intern]: { opens: getActionSpaces(PanelAction.Intern) },
  [Module.Wind]: {},
  [Module.Headwind]: {},
  [Module.RealTime]: {},
  [Module.IceBrakes]: { opens: getActionSpaces(PanelAction.IceBrakes), closes: getActionSpaces(PanelAction.Brakes) },
  [Module.Alarms]: { opens: getActionSpaces(PanelAction.Alarm) },
  [Module.Start5000]: {},
  [Module.Gliding]: { closes: getActionSpaces(PanelAction.Engines) },
  [Module.BellyLanding]: {
    closes: getActionSpaces(PanelAction.LandingGear),
    alarms: [Alarm.Concentration, Alarm.Flaps, Alarm.CopilotRadio]
  },
  [Module.StuckGear]: { closes: [DiceSpace.Brakes2, DiceSpace.Brakes3] },
  [Module.TotalTrust]: {}
}
