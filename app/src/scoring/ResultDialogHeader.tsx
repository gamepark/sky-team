import { css } from '@emotion/react'
import { useRules } from '@gamepark/react-game'
import { GameResult } from '@gamepark/sky-team/GameResult'
import { LandingHelper } from '@gamepark/sky-team/rules/helpers/LandingHelper'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { Trans } from 'react-i18next'
import { condensed, greenDeep, red } from '../theme/colors'
import { plaqueCss } from '../theme/plaque'
import { screenCss } from '../theme/textures'
import { LandingChecklist } from './LandingChecklist'
import { ResultHeader } from './ResultHeader'
import { ResultPicture } from './ResultPicture'

/** The flight ended during the landing: what was ready and what was not explains the result */
const landingResults = [GameResult.Landed, GameResult.TooFast, GameResult.LandingFailed, GameResult.InternNotTrained, GameResult.BrakesNotDeployed]

/** The window of the end: the cause as a title, the piece that decided it, and the checklist of the landing */
export const ResultDialogHeader = () => {
  const rules = useRules<SkyTeamRules>()!
  const { result } = rules
  if (result === undefined) {
    return (
      <span css={[titleCss, aloneCss]}>
        <ResultHeader />
      </span>
    )
  }
  const landing = new LandingHelper(rules.game)
  const { flight } = landing
  return (
    <>
      <span css={[titleCss, { background: result === GameResult.Landed ? greenDeep : red }]}>
        <ResultHeader />
      </span>
      <div css={detailCss}>
        <ResultPicture result={result} landing={landing} />
        {landingResults.includes(result) ? (
          <LandingChecklist landing={landing} />
        ) : (
          <p>
            <Trans
              i18nKey="result.when"
              defaults="Round {round} of {rounds}, {count, plural, =0 {at the airport} one {# space from the airport} other {# spaces from the airport}}"
              count={flight.airport - flight.position}
              values={{ round: flight.round, rounds: flight.rounds, count: flight.airport - flight.position }}
            />
          </p>
        )}
      </div>
    </>
  )
}

const titleCss = css`
  ${plaqueCss};
  max-width: calc(100% - 6.6em);
  margin: 0 auto 0.6em;
  font-size: 1.2em;
  line-height: 1.2;
`

/** Nothing else gives its width to the window */
const aloneCss = css`
  max-width: none;
  margin: 0 3.3em 0.6em;
  white-space: nowrap;
`

const detailCss = css`
  ${screenCss};
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.4em;
  margin: 0.2em;
  padding: 1em;
  border-radius: 0.55em;
  font-family: ${condensed};
  font-size: 1em;
  font-weight: 500;
  line-height: 1.3;
  text-align: left;

  p {
    max-width: 13em;
    margin: 0;
    font-size: 1.1em;
  }

  @media (max-aspect-ratio: 1/1) {
    flex-direction: column;
    gap: 0.9em;
  }
`
