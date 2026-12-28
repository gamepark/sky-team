export enum LocationType {
  /** The dice behind the screen of a player */
  PlayerDice = 1,
  /** A die space of the control panel, location.id is a DiceSpace */
  DiceSpace,
  /** Slot of the approach track, location.x is the index of the space in the Current Position window */
  ApproachSlot,
  /** Slot of the altitude track, location.x is the index of the space in the Current Altitude window */
  AltitudeSlot,
  /** A space of the approach track, location.x is its index from the start of the flight */
  ApproachSpace,
  /** A space of the altitude track, location.x is its index from the start of the flight */
  AltitudeSpace,
  RerollReserve,
  CoffeeReserve,
  /** The attitude indicator. location.x is the tilt: negative towards the pilot, positive towards the copilot */
  AxisGauge,
  /** location.x is the last speed on the left of the marker */
  SpeedGauge,
  /** location.x is the last speed on the left of the marker */
  BrakeGauge,
  /** The switch of a die space, location.id is a DiceSpace. location.rotation is true when the light is green */
  SwitchSlot,
  ControlPanelSpot,
  /** The dice a player will only roll later, when the visibility is bad */
  AsideDice,
  /** Where the traffic die waits */
  TrafficDieSpot,
  /** The dice that reset an alarm, until the end of the round */
  SpentDice,
  /** The dice on the Working Together card, one per player */
  SwapSpace,
  /** location.x is the number of units left, -1 when the tank is empty */
  KeroseneGauge,
  /** location.x is the number of notches from the top, clockwise. It keeps counting after a full turn. */
  WindGauge,
  /** The tokens the intern has not used yet. location.x is their place, from the pilot to the copilot. */
  InternTrack,
  /** location.x is the place on the board. location.rotation is true once the alarm goes off. */
  AlarmBoard,
  /** The abilities chosen for the flight */
  AbilitySlot,
  /** The window of the control panel on the current space of a track, location.id is the MaterialType of the track */
  TrackWindow
}
