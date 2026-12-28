import { HelpDisplayType, HelpHistory, MaterialMoveBuilder } from '@gamepark/rules-api'
import { Ability } from '@gamepark/sky-team/material/Ability'
import { DiceSpace, DiceSpaces, PanelAction, switchSpaces } from '@gamepark/sky-team/material/DiceSpace'
import { Module } from '@gamepark/sky-team/material/Module'

/**
 * Every help is a page about a notion of the game, opened by the pieces and spaces it is about.
 * They start far from the RuleId values: the header shows a help button for a rule whose id has a page.
 */
export enum HelpTopic {
  Overview = 100,
  Axis,
  Engines,
  Radio,
  LandingGear,
  Flaps,
  Brakes,
  Concentration,
  Reroll,
  Approach,
  Altitude,
  Dice,
  Landing,
  Scenario,
  Traffic,
  Turns,
  Kerosene,
  Intern,
  Wind,
  IceBrakes,
  RealTime,
  Alarms,
  Weather,
  Abilities,
  /** One page per ability, in the same order as the abilities */
  Anticipation,
  Adaptation,
  Mastery,
  Synchronization,
  WorkingTogether,
  Control,
  /** The pages about a single piece */
  Coffee,
  Plane,
  /** The rules of a track, opened from the window that shows both tracks on a vertical screen */
  ApproachRules,
  AltitudeRules
}

/** One page per switch, after the other topics */
const firstSwitchTopic = 200
/** One page per die, which shows it as it is on the table */
const firstDieTopic = 300
export const dieTopic = (index: number) => firstDieTopic + index

export const switchTopic = (space: DiceSpace) => firstSwitchTopic + space

const actionTopics: Record<PanelAction, HelpTopic> = {
  [PanelAction.Axis]: HelpTopic.Axis,
  [PanelAction.Engines]: HelpTopic.Engines,
  [PanelAction.Radio]: HelpTopic.Radio,
  [PanelAction.LandingGear]: HelpTopic.LandingGear,
  [PanelAction.Flaps]: HelpTopic.Flaps,
  [PanelAction.Brakes]: HelpTopic.Brakes,
  [PanelAction.Concentration]: HelpTopic.Concentration,
  [PanelAction.Kerosene]: HelpTopic.Kerosene,
  [PanelAction.Intern]: HelpTopic.Intern,
  [PanelAction.IceBrakes]: HelpTopic.IceBrakes,
  [PanelAction.Alarm]: HelpTopic.Alarms
}

/** The modules without any board are explained with the scenario */
export const moduleTopics: Record<Module, HelpTopic> = {
  [Module.Kerosene]: HelpTopic.Kerosene,
  [Module.KeroseneLeak]: HelpTopic.Kerosene,
  [Module.Intern]: HelpTopic.Intern,
  [Module.Wind]: HelpTopic.Wind,
  [Module.Headwind]: HelpTopic.Wind,
  [Module.RealTime]: HelpTopic.RealTime,
  [Module.IceBrakes]: HelpTopic.IceBrakes,
  [Module.Alarms]: HelpTopic.Alarms,
  [Module.Start5000]: HelpTopic.Altitude,
  [Module.Gliding]: HelpTopic.Scenario,
  [Module.BellyLanding]: HelpTopic.Scenario,
  [Module.StuckGear]: HelpTopic.Scenario,
  [Module.TotalTrust]: HelpTopic.Scenario
}

export const abilityTopic = (ability: Ability): HelpTopic => HelpTopic.Anticipation + ability - Ability.Anticipation

export const spaceTopic = (space: DiceSpace) => actionTopics[DiceSpaces[space].action]

/** A space with a switch opens the page of this switch only */
export const spaceHelp = (space: DiceSpace) => topicHelp(switchSpaces.includes(space) ? switchTopic(space) : spaceTopic(space))

export const topicHelp = (topic: number) => MaterialMoveBuilder.displayRulesHelp(topic)

/** From another help, which the player can come back to */
export const linkedTopicHelp = (topic: HelpTopic) => MaterialMoveBuilder.displayHelp({ type: HelpDisplayType.Rules, ruleId: topic }, HelpHistory.Keep)
