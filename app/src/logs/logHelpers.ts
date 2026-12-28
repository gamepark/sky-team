import { PanelAction } from '@gamepark/sky-team/material/DiceSpace'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { MaterialGame } from '@gamepark/rules-api'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'

/** Where the die is placed, as the end of the sentence */
export const actionNames: Record<PanelAction, string> = {
  [PanelAction.Axis]: 'on the axis',
  [PanelAction.Engines]: 'on the engines',
  [PanelAction.Radio]: 'on the radio',
  [PanelAction.LandingGear]: 'on the landing gear',
  [PanelAction.Flaps]: 'on the flaps',
  [PanelAction.Brakes]: 'on the brakes',
  [PanelAction.Concentration]: 'on concentration',
  [PanelAction.Kerosene]: 'on the kerosene',
  [PanelAction.Intern]: 'with the intern',
  [PanelAction.IceBrakes]: 'on the ice brakes',
  [PanelAction.Alarm]: 'on an alarm'
}

/** In the journal, the state of the game given with a move is the one before the move */
export const flightBefore = (game: MaterialGame) => new FlightHelper(game as MaterialGame<PlayerRole>)
