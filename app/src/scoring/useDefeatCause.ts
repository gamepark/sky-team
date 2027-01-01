import { useRules } from '@gamepark/react-game'
import { GameResult } from '@gamepark/sky-team/GameResult'
import { LandingCondition, LandingHelper } from '@gamepark/sky-team/rules/helpers/LandingHelper'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { useTranslation } from 'react-i18next'

/** Why the flight failed, without the word itself */
const causes: Record<Exclude<GameResult, GameResult.Landed>, string> = {
  [GameResult.Spin]: 'the plane went into a spin',
  [GameResult.Collision]: 'collision with another plane',
  [GameResult.Overshoot]: 'the plane flew past the airport',
  [GameResult.MissingMandatoryDice]: 'a die was missing on the axis or the engines',
  [GameResult.CrashBeforeAirport]: 'the plane reached the ground before the airport',
  [GameResult.TooFast]: 'the plane landed too fast for its brakes',
  [GameResult.LandingFailed]: 'the plane was not ready to land',
  [GameResult.MissedTurn]: 'the plane missed a turn',
  [GameResult.OutOfKerosene]: 'the plane ran out of kerosene',
  [GameResult.InternNotTrained]: 'the intern did not finish their training',
  [GameResult.BrakesNotDeployed]: 'the ice brakes were not all deployed'
}

/** What was missing for the landing, when the rules only say that the plane was not ready */
const missingCauses: Partial<Record<LandingCondition, string>> = {
  [LandingCondition.Planes]: 'the runway was not clear',
  [LandingCondition.LandingGear]: 'the landing gear was not fully deployed',
  [LandingCondition.Flaps]: 'the flaps were not fully deployed',
  [LandingCondition.Axis]: 'the plane was not level'
}

/** Undefined when the plane has landed, or when the flight was stopped before its end */
export const useDefeatCause = (): string | undefined => {
  const { t } = useTranslation()
  const rules = useRules<SkyTeamRules>()
  const result = rules?.result
  if (result === undefined || result === GameResult.Landed) return undefined
  const landing = new LandingHelper(rules!.game)
  if (result === GameResult.Collision && landing.flight.scenario.penguins) return t('result.3.penguins', 'collision with a penguin')
  const missing = result === GameResult.LandingFailed ? landing.missing : undefined
  const missingCause = missing !== undefined && missingCauses[missing]
  return missingCause ? t(`result.8.${missing}`, missingCause) : t(`result.${result}`, causes[result])
}
