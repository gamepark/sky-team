import { MaterialRulesPart } from '@gamepark/rules-api'
import { sumBy } from 'es-toolkit'
import { Ability } from '../../material/Ability'
import { Alarm, Alarms } from '../../material/Alarm'
import { AltitudeTrack, AltitudeTracks } from '../../material/AltitudeTrack'
import { brakePositions, iceBrakePositions, maxPlanes, maxRerollTokens, windModifiers } from '../../material/constants'
import { DiceSpace, DiceSpaces, diceSpaces, getActionSpaces, iceBrakeSteps, PanelAction } from '../../material/DiceSpace'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { Module, ModuleDescription, Modules } from '../../material/Module'
import { Scenario, Scenarios } from '../../material/Scenario'
import { PlayerRole } from '../../PlayerRole'
import { Memory } from '../Memory'

/** Reads the state of the flight from the material */
export class FlightHelper extends MaterialRulesPart<PlayerRole, MaterialType, LocationType> {
  get approachTrack() {
    return this.material(MaterialType.ApproachTrack).location(LocationType.ApproachSlot)
  }

  get altitudeTrack() {
    return this.material(MaterialType.AltitudeTrack).location(LocationType.AltitudeSlot)
  }

  get scenario() {
    return Scenarios[this.approachTrack.getItem<Scenario>()!.id]
  }

  get altitudes() {
    return AltitudeTracks[this.altitudeTrack.getItem<AltitudeTrack>()!.id]
  }

  /** Index of the space in the Current Position window */
  get position() {
    return this.approachTrack.getItem()!.location.x!
  }

  /** Index of the space in the Current Altitude window */
  get altitude() {
    return this.altitudeTrack.getItem()!.location.x!
  }

  get airport() {
    return this.scenario.approach.length - 1
  }

  /** The flight can start lower than the top of the altitude track */
  get firstAltitude() {
    return this.hasModule(Module.Start5000) ? 1 : 0
  }

  get round() {
    return this.altitude - this.firstAltitude + 1
  }

  get rounds() {
    return this.altitudes.length - this.firstAltitude
  }

  get isAtAirport() {
    return this.position === this.airport
  }

  get isLastRound() {
    return this.altitude === this.altitudes.length - 1
  }

  get firstPlayer() {
    return this.altitudes[this.altitude].firstPlayer
  }

  get planes() {
    return this.material(MaterialType.PlaneToken).location(LocationType.ApproachSpace)
  }

  getPlanes(space: number) {
    return this.planes.location((location) => location.x === space)
  }

  get axisDial() {
    return this.material(MaterialType.AxisDial).location(LocationType.AxisGauge)
  }

  get tilt() {
    return this.axisDial.getItem()!.location.x!
  }

  getAerodynamicsMarker(player: PlayerRole) {
    return this.material(MaterialType.AerodynamicsMarker).location(LocationType.SpeedGauge).id(player)
  }

  get brakeMarker() {
    return this.material(MaterialType.BrakeMarker).location(LocationType.BrakeGauge)
  }

  get coffees() {
    return this.material(MaterialType.CoffeeToken).location(LocationType.CoffeeReserve)
  }

  get rerollTokens() {
    return this.material(MaterialType.RerollToken).location(LocationType.RerollReserve)
  }

  /** Whether a reroll token still waits on a space of the altitude track */
  hasRerollToken(space: number) {
    return this.material(MaterialType.RerollToken).location((location) => location.type === LocationType.AltitudeSpace && location.x === space).length > 0
  }

  getPlayerDice(player: PlayerRole) {
    return this.material(MaterialType.Die).location(LocationType.PlayerDice).player(player)
  }

  get placedDice() {
    return this.material(MaterialType.Die).location(LocationType.DiceSpace)
  }

  get internTokens() {
    return this.material(MaterialType.InternToken).location(LocationType.InternTrack)
  }

  /** The intern tokens played this round, like dice */
  get placedInternTokens() {
    return this.material(MaterialType.InternToken).location(LocationType.DiceSpace)
  }

  /** The first token on the side of the board where the die is placed */
  getInternToken(space: DiceSpace) {
    const tokens = this.internTokens.sort((item) => (space === DiceSpace.PilotIntern ? item.location.x! : -item.location.x!))
    return tokens.limit(1)
  }

  isOccupied(space: DiceSpace) {
    return this.placedDice.locationId(space).length > 0 || this.placedInternTokens.locationId(space).length > 0
  }

  /** The value played on a space, with a die or with an intern token */
  getValue(space: DiceSpace): number | undefined {
    return this.placedDice.locationId(space).getItem()?.location.rotation ?? this.placedInternTokens.locationId(space).getItem<number>()?.id
  }

  /** Values played on an action of the control panel */
  getActionValues(action: PanelAction): number[] {
    return getActionSpaces(action).flatMap((space) => this.getValue(space) ?? [])
  }

  getSwitch(space: DiceSpace) {
    return this.material(MaterialType.Switch).location(LocationType.SwitchSlot).locationId(space)
  }

  isDeployed(space: DiceSpace) {
    return this.getSwitch(space).getItem()?.location.rotation === true
  }

  isEveryDeployed(action: PanelAction) {
    return getActionSpaces(action).every((space) => this.isDeployed(space))
  }

  hasModule(module: Module) {
    return this.scenario.modules.includes(module)
  }

  get modules(): ModuleDescription[] {
    return this.scenario.modules.map((module) => Modules[module])
  }

  /** The die spaces of the scenario */
  get spaces(): DiceSpace[] {
    const optional = Object.values(Modules).flatMap(({ opens = [] }) => opens)
    const opened = this.modules.flatMap(({ opens = [] }) => opens)
    return diceSpaces.filter((space) => (!optional.includes(space) || opened.includes(space)) && !this.closedSpaces.includes(space))
  }

  /** The spaces of the control panel that the scenario puts out of order */
  get closedSpaces(): DiceSpace[] {
    return this.modules.flatMap(({ closes = [] }) => closes)
  }

  /** The spaces to show as out of order: the board of the ice brakes hides the ones it replaces */
  get visibleClosedSpaces(): DiceSpace[] {
    const closed = this.hasModule(Module.IceBrakes) ? this.closedSpaces.filter((space) => DiceSpaces[space].action !== PanelAction.Brakes) : this.closedSpaces
    return this.hasModule(Module.KeroseneLeak) ? [...closed, DiceSpace.Kerosene] : closed
  }

  /** The approach space in the Current Position window */
  get approachSpace() {
    return this.scenario.approach[this.position]
  }

  /** The altitude space in the Current Altitude window */
  get altitudeSpace() {
    return this.altitudes[this.altitude]
  }

  get hasTraffic() {
    return this.scenario.approach.some(({ traffic }) => traffic)
  }

  get isPlaneAvailable() {
    return this.planes.getQuantity() < maxPlanes
  }

  /** The players do not talk before this round */
  get isSilent() {
    return this.hasModule(Module.TotalTrust) || !!this.approachSpace.silence
  }

  get trafficDie() {
    return this.material(MaterialType.Die).location(LocationType.TrafficDieSpot)
  }

  getAsideDice(player: PlayerRole) {
    return this.material(MaterialType.Die).location(LocationType.AsideDice).player(player)
  }

  /** Dice the player still has to place during this round. Without engines, everyone keeps one die. */
  getDiceToPlay(player: PlayerRole) {
    return this.getPlayerDice(player).length + this.getAsideDice(player).length - (this.hasModule(Module.Gliding) ? 1 : 0)
  }

  /** The axis and the engines: each player must place a die there every round */
  getMissingMandatorySpaces(player: PlayerRole): DiceSpace[] {
    const actions = this.hasModule(Module.Gliding) ? [PanelAction.Axis] : [PanelAction.Axis, PanelAction.Engines]
    return actions.flatMap(getActionSpaces).filter((space) => DiceSpaces[space].player === player && !this.isOccupied(space))
  }

  get isMandatoryDieMissing() {
    return this.game.players.some((player) => this.getMissingMandatorySpaces(player).length > 0)
  }

  /** The players do not have enough dice left for the mandatory spaces. The traffic die of Synchronization can still fill one of them. */
  get isRoundLost() {
    const unfillable = sumBy(this.game.players, (player) => Math.max(0, this.getMissingMandatorySpaces(player).length - this.getDiceToPlay(player)))
    const extraDice = this.hasAbility(Ability.Synchronization) && !this.isUsed(Ability.Synchronization) ? 1 : 0
    return unfillable > extraDice
  }

  get hasKerosene() {
    return this.hasModule(Module.Kerosene) || this.hasModule(Module.KeroseneLeak)
  }

  get keroseneMarker() {
    return this.material(MaterialType.KeroseneMarker).location(LocationType.KeroseneGauge)
  }

  get kerosene() {
    return this.keroseneMarker.getItem()!.location.x!
  }

  get hasWind() {
    return this.hasModule(Module.Wind) || this.hasModule(Module.Headwind)
  }

  get windPlane() {
    return this.material(MaterialType.WindPlane).location(LocationType.WindGauge)
  }

  /** Added to the speed */
  get wind() {
    if (!this.hasWind) return 0
    const count = windModifiers.length
    const notch = this.windPlane.getItem()!.location.x!
    const modifier = windModifiers[((notch % count) + count) % count]
    return this.hasModule(Module.Headwind) && modifier ? -modifier : modifier
  }

  get brakePositions() {
    return this.hasModule(Module.IceBrakes) ? iceBrakePositions : brakePositions
  }

  /** Highest speed that the brakes can stop */
  get maxLandingSpeed() {
    return this.brakeMarker.getItem()!.location.x!
  }

  /** Steps of the brakes already deployed */
  get brakesDeployed() {
    return this.brakePositions.indexOf(this.maxLandingSpeed)
  }

  /** The two spaces that take the next dice of the ice brakes */
  get currentIceBrakes(): DiceSpace[] {
    return iceBrakeSteps[this.brakesDeployed] ?? []
  }

  get alarms() {
    return this.material(MaterialType.AlarmToken).location(LocationType.AlarmBoard)
  }

  get activeAlarms() {
    return this.alarms.rotation(true)
  }

  getActiveAlarm(alarm: Alarm) {
    return this.activeAlarms.id(alarm)
  }

  /** An alarm on this action: the dice placed there have no effect */
  isAlarmed(space: DiceSpace) {
    return this.activeAlarms.getItems<Alarm>().some(({ id }) => {
      // The client discovers which alarm goes off with the move that turns the token
      const alarm = id === undefined ? undefined : Alarms[id]
      return alarm?.action === DiceSpaces[space].action && (alarm.player === undefined || alarm.player === DiceSpaces[space].player)
    })
  }

  /** While the players choose the abilities, before the flight */
  get chosenAbilities() {
    return this.remind<Ability[] | undefined>(Memory.ChosenAbilities) ?? []
  }

  /** The choice is complete: one more ability takes the place of the one chosen first */
  get replacedAbility(): Ability | undefined {
    return this.chosenAbilities.length < this.scenario.abilities ? undefined : this.chosenAbilities[0]
  }

  hasAbility(ability: Ability) {
    return this.material(MaterialType.AbilityCard).location(LocationType.AbilitySlot).id(ability).length > 0
  }

  /** Whether an ability limited to one use per round was used in this round */
  isUsed(ability: Ability) {
    return this.remind<Ability[] | undefined>(Memory.UsedAbilities)?.includes(ability) ?? false
  }

  hasAdapted(player: PlayerRole) {
    return this.remind<boolean | undefined>(Memory.Adapted, player) ?? false
  }

  get isRerollTokenAvailable() {
    return this.material(MaterialType.RerollToken).getQuantity() < maxRerollTokens
  }

  get isInternTrained() {
    return !this.internTokens.length
  }

  get areIceBrakesDeployed() {
    return !this.hasModule(Module.IceBrakes) || !this.currentIceBrakes.length
  }

  get isReadyToLand() {
    return (
      this.isAtAirport &&
      !this.planes.length &&
      this.tilt === 0 &&
      (this.hasModule(Module.BellyLanding) || this.isEveryDeployed(PanelAction.LandingGear)) &&
      this.isEveryDeployed(PanelAction.Flaps)
    )
  }
}
