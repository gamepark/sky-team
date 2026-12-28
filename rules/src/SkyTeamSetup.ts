import { getEnumValues, MaterialGameSetup } from '@gamepark/rules-api'
import { range, shuffle } from 'es-toolkit'
import { Alarm } from './material/Alarm'
import { AltitudeTrack, AltitudeTracks } from './material/AltitudeTrack'
import { aerodynamicsStart, brakePositions, dicePerPlayer, internTokens, keroseneStart, trafficDie } from './material/constants'
import { switchSpaces } from './material/DiceSpace'
import { LocationType } from './material/LocationType'
import { MaterialType } from './material/MaterialType'
import { Module, Modules } from './material/Module'
import { Scenario, Scenarios } from './material/Scenario'
import { PlayerRole } from './PlayerRole'
import { RuleId } from './rules/RuleId'
import { SkyTeamOptions } from './SkyTeamOptions'
import { SkyTeamRules } from './SkyTeamRules'

export class SkyTeamSetup extends MaterialGameSetup<PlayerRole, MaterialType, LocationType, SkyTeamOptions> {
  Rules = SkyTeamRules

  setupMaterial({ scenario = Scenario.YulGreen }: SkyTeamOptions) {
    const { altitude, modules, abilities } = Scenarios[scenario]
    this.setupPanel()
    this.setupApproach(scenario)
    this.setupAltitude(altitude, modules.includes(Module.Start5000) ? 1 : 0)
    this.setupDice()
    if (abilities || Scenarios[scenario].approach.some(({ traffic }) => traffic)) this.setupTrafficDie()
    if (modules.includes(Module.Kerosene) || modules.includes(Module.KeroseneLeak)) this.setupKerosene()
    if (modules.includes(Module.Wind) || modules.includes(Module.Headwind)) this.setupWind()
    if (modules.includes(Module.Intern)) this.setupIntern()
    if (modules.includes(Module.Alarms)) this.setupAlarms(modules)
  }

  setupPanel() {
    this.material(MaterialType.AxisDial).createItem({ location: { type: LocationType.AxisGauge, x: 0 } })
    this.material(MaterialType.AerodynamicsMarker).createItems(
      getEnumValues(PlayerRole).map((id) => ({ id, location: { type: LocationType.SpeedGauge, x: aerodynamicsStart[id] } }))
    )
    this.material(MaterialType.BrakeMarker).createItem({ location: { type: LocationType.BrakeGauge, x: brakePositions[0] } })
    this.material(MaterialType.Switch).createItems(switchSpaces.map((id) => ({ location: { type: LocationType.SwitchSlot, id, rotation: false } })))
  }

  setupApproach(scenario: Scenario) {
    this.material(MaterialType.ApproachTrack).createItem({ id: scenario, location: { type: LocationType.ApproachSlot, x: 0 } })
    this.material(MaterialType.PlaneToken).createItems(
      Scenarios[scenario].approach.flatMap(({ planes }, x) => (planes ? [{ quantity: planes, location: { type: LocationType.ApproachSpace, x } }] : []))
    )
  }

  setupAltitude(track: AltitudeTrack, start: number) {
    this.material(MaterialType.AltitudeTrack).createItem({ id: track, location: { type: LocationType.AltitudeSlot, x: start } })
    this.material(MaterialType.RerollToken).createItems(
      AltitudeTracks[track].flatMap(({ reroll }, x) => (reroll && x >= start ? [{ location: { type: LocationType.AltitudeSpace, x } }] : []))
    )
  }

  setupDice() {
    this.material(MaterialType.Die).createItems(
      this.players.flatMap((player) => range(dicePerPlayer).map(() => ({ id: player, location: { type: LocationType.PlayerDice, player } })))
    )
  }

  /** It is also rolled with Synchronization, even when there is no traffic */
  setupTrafficDie() {
    this.material(MaterialType.Die).createItem({ id: trafficDie, location: { type: LocationType.TrafficDieSpot } })
  }

  setupKerosene() {
    this.material(MaterialType.KeroseneMarker).createItem({ location: { type: LocationType.KeroseneGauge, x: keroseneStart } })
  }

  setupWind() {
    this.material(MaterialType.WindPlane).createItem({ location: { type: LocationType.WindGauge, x: 0 } })
  }

  setupIntern() {
    this.material(MaterialType.InternToken).createItems(shuffle(internTokens).map((id, x) => ({ id, location: { type: LocationType.InternTrack, x } })))
  }

  setupAlarms(modules: Module[]) {
    const alarms = modules.map((module) => Modules[module].alarms).find((alarms) => alarms) ?? getEnumValues(Alarm)
    this.material(MaterialType.AlarmToken).createItems(
      shuffle(alarms).map((id, x) => ({ id, location: { type: LocationType.AlarmBoard, x, rotation: false } }))
    )
  }

  start({ scenario = Scenario.YulGreen }: SkyTeamOptions) {
    this.startSimultaneousRule(Scenarios[scenario].abilities ? RuleId.ChooseAbilities : RuleId.Briefing)
  }
}
