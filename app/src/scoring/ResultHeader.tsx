import { useResultText, useRules } from '@gamepark/react-game'
import { GameResult } from '@gamepark/sky-team/GameResult'
import { LandingCondition, LandingHelper } from '@gamepark/sky-team/rules/helpers/LandingHelper'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { Trans } from 'react-i18next'

const defaults: Record<GameResult, string> = {
  [GameResult.Landed]: 'Victory! The plane has landed safely',
  [GameResult.Spin]: 'Defeat: the plane went into a spin',
  [GameResult.Collision]: 'Defeat: collision with another plane',
  [GameResult.Overshoot]: 'Defeat: the plane flew past the airport',
  [GameResult.MissingMandatoryDice]: 'Defeat: a die was missing on the axis or the engines',
  [GameResult.CrashBeforeAirport]: 'Defeat: the plane reached the ground before the airport',
  [GameResult.TooFast]: 'Defeat: the plane landed too fast for its brakes',
  [GameResult.LandingFailed]: 'Defeat: the plane was not ready to land',
  [GameResult.MissedTurn]: 'Defeat: the plane missed a turn',
  [GameResult.OutOfKerosene]: 'Defeat: the plane ran out of kerosene',
  [GameResult.InternNotTrained]: 'Defeat: the intern did not finish their training',
  [GameResult.BrakesNotDeployed]: 'Defeat: the ice brakes were not all deployed'
}

/** What was missing for the landing, when the rules only say that the plane was not ready */
const missingDefaults: Partial<Record<LandingCondition, string>> = {
  [LandingCondition.Planes]: 'Defeat: the runway was not clear',
  [LandingCondition.LandingGear]: 'Defeat: the landing gear was not fully deployed',
  [LandingCondition.Flaps]: 'Defeat: the flaps were not fully deployed',
  [LandingCondition.Axis]: 'Defeat: the plane was not level'
}

export const ResultHeader = () => {
  const rules = useRules<SkyTeamRules>()
  const resultText = useResultText()
  const result = rules?.result
  // The flight was stopped before its end
  if (result === undefined) return <>{resultText}</>
  const landing = new LandingHelper(rules!.game)
  if (result === GameResult.Collision && landing.flight.scenario.penguins) {
    return <Trans i18nKey="result.3.penguins" defaults="Defeat: collision with a penguin" />
  }
  const missing = result === GameResult.LandingFailed ? landing.missing : undefined
  if (missing !== undefined && missingDefaults[missing]) return <Trans i18nKey={`result.8.${missing}`} defaults={missingDefaults[missing]} />
  return <Trans i18nKey={`result.${result}`} defaults={defaults[result]} />
}
