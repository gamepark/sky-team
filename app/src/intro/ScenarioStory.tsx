import { css } from '@emotion/react'
import { Scenario } from '@gamepark/sky-team/material/Scenario'
import { FC } from 'react'
import { Trans } from 'react-i18next'
import { getStoryScenario, scenarioStories } from './scenarioStories'

/** The situation of the flight, as it is told on its printed card */
export const ScenarioStory: FC<{ scenario: Scenario }> = ({ scenario }) => {
  const story = getStoryScenario(scenario)
  return (
    <p css={storyCss}>
      <Trans i18nKey={`story.${story}`} defaults={scenarioStories[story]} />
    </p>
  )
}

const storyCss = css`
  && {
    margin: 0 0 0.8em;
  }

  /* Before the rules of the flight */
  order: -3;
  font-size: 1.1em;
  font-style: italic;
  line-height: 1.35;
`
