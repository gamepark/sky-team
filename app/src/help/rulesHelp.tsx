import { RuleId } from '@gamepark/sky-team/rules/RuleId'
import { FC } from 'react'
import { Ability } from '@gamepark/sky-team/material/Ability'
import { switchSpaces } from '@gamepark/sky-team/material/DiceSpace'
import { dicePerPlayer } from '@gamepark/sky-team/material/constants'
import { range } from 'es-toolkit'
import { AbilitiesHelp, AbilityHelp } from './AbilityHelps'
import { AxisHelp, BrakesHelp, ConcentrationHelp, EnginesHelp, FlapsHelp, LandingGearHelp, RadioHelp } from './ActionHelps'
import { BriefingHelp, DiceHelp, LandingHelp, OverviewHelp, RerollHelp } from './GameHelps'
import { dieTopic, HelpTopic, switchTopic } from './HelpTopic'
import { CoffeeHelp, DieHelp, PlaneHelp, SwitchHelp } from './PieceHelps'
import { AlarmsHelp, IceBrakesHelp, InternHelp, KeroseneHelp, RealTimeHelp, ScenarioHelp, TrafficHelp, TurnsHelp, WeatherHelp, WindHelp } from './ScenarioHelps'
import { AltitudeRules, ApproachRules } from './TrackHelps'
import { AltitudeHelp, ApproachHelp } from './TracksSheet'

type HelpProps = { close: () => void }

/** The pages of help. The ones of a rule open from the header. */
export const rulesHelp: Record<HelpTopic, FC<HelpProps>> & Partial<Record<RuleId, FC<HelpProps>>> = {
  [RuleId.ChooseAbilities]: AbilitiesHelp,
  [RuleId.Briefing]: BriefingHelp,
  [RuleId.PlaceDice]: DiceHelp,
  [RuleId.PlaceInternToken]: InternHelp,
  [RuleId.PlaceTrafficDie]: () => <AbilityHelp ability={Ability.Synchronization} />,
  [RuleId.SwapDice]: () => <AbilityHelp ability={Ability.WorkingTogether} />,
  [RuleId.Reroll]: RerollHelp,
  [HelpTopic.Overview]: OverviewHelp,
  [HelpTopic.Axis]: AxisHelp,
  [HelpTopic.Engines]: EnginesHelp,
  [HelpTopic.Radio]: RadioHelp,
  [HelpTopic.LandingGear]: LandingGearHelp,
  [HelpTopic.Flaps]: FlapsHelp,
  [HelpTopic.Brakes]: BrakesHelp,
  [HelpTopic.Concentration]: ConcentrationHelp,
  [HelpTopic.Reroll]: RerollHelp,
  [HelpTopic.Approach]: ApproachHelp,
  [HelpTopic.Altitude]: AltitudeHelp,
  [HelpTopic.Dice]: DiceHelp,
  [HelpTopic.Landing]: LandingHelp,
  [HelpTopic.Scenario]: ScenarioHelp,
  [HelpTopic.Traffic]: TrafficHelp,
  [HelpTopic.Turns]: TurnsHelp,
  [HelpTopic.Kerosene]: KeroseneHelp,
  [HelpTopic.Intern]: InternHelp,
  [HelpTopic.Wind]: WindHelp,
  [HelpTopic.IceBrakes]: IceBrakesHelp,
  [HelpTopic.RealTime]: RealTimeHelp,
  [HelpTopic.Alarms]: AlarmsHelp,
  [HelpTopic.Weather]: WeatherHelp,
  [HelpTopic.Abilities]: AbilitiesHelp,
  [HelpTopic.Anticipation]: () => <AbilityHelp ability={Ability.Anticipation} />,
  [HelpTopic.Adaptation]: () => <AbilityHelp ability={Ability.Adaptation} />,
  [HelpTopic.Mastery]: () => <AbilityHelp ability={Ability.Mastery} />,
  [HelpTopic.Synchronization]: () => <AbilityHelp ability={Ability.Synchronization} />,
  [HelpTopic.WorkingTogether]: () => <AbilityHelp ability={Ability.WorkingTogether} />,
  [HelpTopic.Control]: () => <AbilityHelp ability={Ability.Control} />,
  [HelpTopic.Coffee]: CoffeeHelp,
  [HelpTopic.Plane]: PlaneHelp,
  [HelpTopic.ApproachRules]: () => <ApproachRules hasPicture={false} />,
  [HelpTopic.AltitudeRules]: () => <AltitudeRules hasPicture={false} />,
  ...Object.fromEntries(range(2 * dicePerPlayer + 1).map((index): [number, FC] => [dieTopic(index), () => <DieHelp index={index} />])),
  ...Object.fromEntries(switchSpaces.map((space): [number, FC] => [switchTopic(space), () => <SwitchHelp space={space} />]))
}
