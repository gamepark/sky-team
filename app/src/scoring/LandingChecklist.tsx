import { css } from '@emotion/react'
import { getActionSpaces, PanelAction } from '@gamepark/sky-team/material/DiceSpace'
import { LandingCondition, LandingHelper } from '@gamepark/sky-team/rules/helpers/LandingHelper'
import { FC } from 'react'
import { Trans } from 'react-i18next'
import { Check } from '../help/HelpSheet'
import { missingText } from '../theme/colors'

const defaults: Record<LandingCondition, string> = {
  [LandingCondition.Airport]: 'The plane is at the airport',
  [LandingCondition.Planes]: 'The runway is clear',
  [LandingCondition.LandingGear]: 'Landing gear deployed: {count} of {total}',
  [LandingCondition.Flaps]: 'Flaps deployed: {count} of {total}',
  [LandingCondition.Axis]: 'The plane is level',
  [LandingCondition.Speed]: 'Speed {speed}, brakes up to {brakes}',
  [LandingCondition.Intern]: 'The intern is trained',
  [LandingCondition.IceBrakes]: 'Ice brakes deployed: {count} of {total}'
}

/** The conditions of the landing at the end of the flight, met or not */
export const LandingChecklist: FC<{ landing: LandingHelper }> = ({ landing }) => (
  <ul css={listCss}>
    {landing.conditions.map(({ condition, isMet }) => (
      <Check key={condition} done={isMet}>
        <span css={!isMet && missingCss}>
          <Trans i18nKey={`landing.${condition}`} defaults={defaults[condition]} values={getValues(condition, landing)} />
        </span>
      </Check>
    ))}
  </ul>
)

const getValues = (condition: LandingCondition, { flight, speed }: LandingHelper) => {
  const countDeployed = (action: PanelAction) => {
    const spaces = getActionSpaces(action)
    return { count: spaces.filter((space) => flight.isDeployed(space)).length, total: spaces.length }
  }
  switch (condition) {
    case LandingCondition.Speed:
      return { speed, brakes: flight.maxLandingSpeed }
    case LandingCondition.IceBrakes:
      return { count: flight.brakesDeployed, total: flight.brakePositions.length - 1 }
    case LandingCondition.LandingGear:
      return countDeployed(PanelAction.LandingGear)
    case LandingCondition.Flaps:
      return countDeployed(PanelAction.Flaps)
    default:
      return undefined
  }
}

const listCss = css`
  margin: 0;
  padding: 0;
  list-style: none;

  > li {
    margin-bottom: 0.35em;
  }
`

const missingCss = css`
  color: ${missingText};
  font-weight: 700;
`
