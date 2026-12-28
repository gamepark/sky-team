import { useRules } from '@gamepark/react-game'
import { Module } from '@gamepark/sky-team/material/Module'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { RuleId } from '@gamepark/sky-team/rules/RuleId'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { Clock } from './Clock'

/** The rules during which the 60 seconds go by */
const timedRules = [RuleId.PlaceDice, RuleId.PlaceInternToken, RuleId.PlaceTrafficDie, RuleId.SwapDice, RuleId.Reroll]

/** In real time, each round has its own clock. It starts once the dice are rolled. */
export const RoundClock = () => {
  const { game } = useRules<SkyTeamRules>()!
  const flight = new FlightHelper(game)
  if (!game.rule || !flight.hasModule(Module.RealTime)) return null
  const isRunning = timedRules.includes(game.rule.id)
  return <Clock key={`${flight.altitude}_${isRunning}`} isRunning={isRunning} />
}
