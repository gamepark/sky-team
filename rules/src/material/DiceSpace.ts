import { getEnumValues } from '@gamepark/rules-api'
import { PlayerRole } from '../PlayerRole'

export enum DiceSpace {
  PilotAxis = 1,
  CopilotAxis,
  PilotEngine,
  CopilotEngine,
  PilotRadio,
  CopilotRadio1,
  CopilotRadio2,
  LandingGear1,
  LandingGear2,
  LandingGear3,
  Flaps1,
  Flaps2,
  Flaps3,
  Flaps4,
  Brakes1,
  Brakes2,
  Brakes3,
  Concentration1,
  Concentration2,
  Concentration3,
  Kerosene,
  PilotIntern,
  CopilotIntern,
  PilotIceBrakes2,
  PilotIceBrakes3,
  PilotIceBrakes4,
  PilotIceBrakes5,
  SharedIceBrakes2,
  SharedIceBrakes3,
  SharedIceBrakes4,
  SharedIceBrakes5,
  /** On the alarm tokens, wherever they are on their board */
  Alarm1,
  Alarm2,
  Alarm3,
  Alarm4,
  Alarm5,
  Alarm6
}

export enum PanelAction {
  Axis = 1,
  Engines,
  Radio,
  LandingGear,
  Flaps,
  Brakes,
  Concentration,
  Kerosene,
  Intern,
  IceBrakes,
  Alarm
}

export type DiceSpaceDescription = {
  action: PanelAction
  /** The only player allowed to place a die there. Both can when it is not set. */
  player?: PlayerRole
  /** The only values allowed there. Any value fits when it is not set. */
  values?: number[]
  /** The space that must be deployed before this one */
  previous?: DiceSpace
}

const { Pilot, Copilot } = PlayerRole

export const DiceSpaces: Record<DiceSpace, DiceSpaceDescription> = {
  [DiceSpace.PilotAxis]: { action: PanelAction.Axis, player: Pilot },
  [DiceSpace.CopilotAxis]: { action: PanelAction.Axis, player: Copilot },
  [DiceSpace.PilotEngine]: { action: PanelAction.Engines, player: Pilot },
  [DiceSpace.CopilotEngine]: { action: PanelAction.Engines, player: Copilot },
  [DiceSpace.PilotRadio]: { action: PanelAction.Radio, player: Pilot },
  [DiceSpace.CopilotRadio1]: { action: PanelAction.Radio, player: Copilot },
  [DiceSpace.CopilotRadio2]: { action: PanelAction.Radio, player: Copilot },
  [DiceSpace.LandingGear1]: { action: PanelAction.LandingGear, player: Pilot, values: [1, 2] },
  [DiceSpace.LandingGear2]: { action: PanelAction.LandingGear, player: Pilot, values: [3, 4] },
  [DiceSpace.LandingGear3]: { action: PanelAction.LandingGear, player: Pilot, values: [5, 6] },
  [DiceSpace.Flaps1]: { action: PanelAction.Flaps, player: Copilot, values: [1, 2] },
  [DiceSpace.Flaps2]: { action: PanelAction.Flaps, player: Copilot, values: [2, 3], previous: DiceSpace.Flaps1 },
  [DiceSpace.Flaps3]: { action: PanelAction.Flaps, player: Copilot, values: [4, 5], previous: DiceSpace.Flaps2 },
  [DiceSpace.Flaps4]: { action: PanelAction.Flaps, player: Copilot, values: [5, 6], previous: DiceSpace.Flaps3 },
  [DiceSpace.Brakes1]: { action: PanelAction.Brakes, player: Pilot, values: [2] },
  [DiceSpace.Brakes2]: { action: PanelAction.Brakes, player: Pilot, values: [4], previous: DiceSpace.Brakes1 },
  [DiceSpace.Brakes3]: { action: PanelAction.Brakes, player: Pilot, values: [6], previous: DiceSpace.Brakes2 },
  [DiceSpace.Concentration1]: { action: PanelAction.Concentration },
  [DiceSpace.Concentration2]: { action: PanelAction.Concentration },
  [DiceSpace.Concentration3]: { action: PanelAction.Concentration },
  [DiceSpace.Kerosene]: { action: PanelAction.Kerosene },
  [DiceSpace.PilotIntern]: { action: PanelAction.Intern, player: Pilot },
  [DiceSpace.CopilotIntern]: { action: PanelAction.Intern, player: Copilot },
  [DiceSpace.PilotIceBrakes2]: { action: PanelAction.IceBrakes, player: Pilot, values: [2] },
  [DiceSpace.PilotIceBrakes3]: { action: PanelAction.IceBrakes, player: Pilot, values: [3] },
  [DiceSpace.PilotIceBrakes4]: { action: PanelAction.IceBrakes, player: Pilot, values: [4] },
  [DiceSpace.PilotIceBrakes5]: { action: PanelAction.IceBrakes, player: Pilot, values: [5] },
  [DiceSpace.SharedIceBrakes2]: { action: PanelAction.IceBrakes, values: [2] },
  [DiceSpace.SharedIceBrakes3]: { action: PanelAction.IceBrakes, values: [3] },
  [DiceSpace.SharedIceBrakes4]: { action: PanelAction.IceBrakes, values: [4] },
  [DiceSpace.SharedIceBrakes5]: { action: PanelAction.IceBrakes, values: [5] },
  [DiceSpace.Alarm1]: { action: PanelAction.Alarm, values: [1] },
  [DiceSpace.Alarm2]: { action: PanelAction.Alarm, player: Copilot, values: [2] },
  [DiceSpace.Alarm3]: { action: PanelAction.Alarm, player: Copilot, values: [3] },
  [DiceSpace.Alarm4]: { action: PanelAction.Alarm, player: Pilot, values: [4] },
  [DiceSpace.Alarm5]: { action: PanelAction.Alarm, player: Copilot, values: [5] },
  [DiceSpace.Alarm6]: { action: PanelAction.Alarm, player: Pilot, values: [6] }
}

export const diceSpaces = getEnumValues(DiceSpace)

export const getActionSpaces = (action: PanelAction) => diceSpaces.filter((space) => DiceSpaces[space].action === action)

/** The die spaces with a switch: landing gear, flaps and brakes */
export const switchSpaces = [...getActionSpaces(PanelAction.LandingGear), ...getActionSpaces(PanelAction.Flaps), ...getActionSpaces(PanelAction.Brakes)]

/** The two spaces of each step of the ice brakes, which take the same value */
export const iceBrakeSteps = [2, 3, 4, 5].map((step) => getActionSpaces(PanelAction.IceBrakes).filter((space) => DiceSpaces[space].values?.includes(step)))
