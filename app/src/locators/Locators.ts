import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { Locator } from '@gamepark/react-game'
import { abilitySlotLocator, swapSpaceLocator } from './AbilityLocators'
import { coffeeReserveLocator } from './CoffeeReserveLocator'
import { diceSpaceLocator } from './DiceSpaceLocator'
import { axisGaugeLocator, brakeGaugeLocator, speedGaugeLocator } from './GaugeLocators'
import { alarmBoardLocator, internTrackLocator, keroseneGaugeLocator, spentDiceLocator, trafficDieLocator, windGaugeLocator } from './ModuleLocators'
import { playerDiceLocator } from './PlayerDiceLocator'
import { rerollReserveLocator } from './RerollReserveLocator'
import { switchLocator } from './SwitchLocator'
import { panelCenter } from './TableLayout'
import { altitudeSlotLocator, altitudeSpaceLocator, approachSlotLocator, approachSpaceLocator } from './TrackLocators'
import { trackWindowLocator } from './TrackWindowLocator'

export const Locators: Partial<Record<LocationType, Locator<PlayerRole, MaterialType, LocationType>>> = {
  [LocationType.ControlPanelSpot]: new Locator({ coordinates: panelCenter }),
  [LocationType.PlayerDice]: playerDiceLocator,
  [LocationType.AsideDice]: playerDiceLocator,
  [LocationType.DiceSpace]: diceSpaceLocator,
  [LocationType.ApproachSlot]: approachSlotLocator,
  [LocationType.AltitudeSlot]: altitudeSlotLocator,
  [LocationType.ApproachSpace]: approachSpaceLocator,
  [LocationType.AltitudeSpace]: altitudeSpaceLocator,
  [LocationType.RerollReserve]: rerollReserveLocator,
  [LocationType.CoffeeReserve]: coffeeReserveLocator,
  [LocationType.AxisGauge]: axisGaugeLocator,
  [LocationType.SpeedGauge]: speedGaugeLocator,
  [LocationType.BrakeGauge]: brakeGaugeLocator,
  [LocationType.SwitchSlot]: switchLocator,
  [LocationType.TrafficDieSpot]: trafficDieLocator,
  [LocationType.SpentDice]: spentDiceLocator,
  [LocationType.SwapSpace]: swapSpaceLocator,
  [LocationType.KeroseneGauge]: keroseneGaugeLocator,
  [LocationType.WindGauge]: windGaugeLocator,
  [LocationType.InternTrack]: internTrackLocator,
  [LocationType.AlarmBoard]: alarmBoardLocator,
  [LocationType.AbilitySlot]: abilitySlotLocator,
  [LocationType.TrackWindow]: trackWindowLocator
}
