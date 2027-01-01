import { css } from '@emotion/react'
import { PlayMoveButton } from '@gamepark/react-game'
import { FC, ReactNode } from 'react'
import { Trans } from 'react-i18next'
import { glow, glowHalo } from '../theme/colors'
import { HelpTopic, linkedTopicHelp } from './HelpTopic'

/** A word of a help that opens the page it refers to */
export const TopicLink: FC<{ topic: HelpTopic; isOnDark?: boolean; children?: ReactNode }> = ({ topic, isOnDark, children }) => (
  <PlayMoveButton css={[linkCss, isOnDark && onDarkCss]} move={linkedTopicHelp(topic)} transient>
    {children}
  </PlayMoveButton>
)

const components = {
  b: <strong />,
  overview: <TopicLink topic={HelpTopic.Overview} />,
  axis: <TopicLink topic={HelpTopic.Axis} />,
  engines: <TopicLink topic={HelpTopic.Engines} />,
  radio: <TopicLink topic={HelpTopic.Radio} />,
  gear: <TopicLink topic={HelpTopic.LandingGear} />,
  flaps: <TopicLink topic={HelpTopic.Flaps} />,
  brakes: <TopicLink topic={HelpTopic.Brakes} />,
  coffee: <TopicLink topic={HelpTopic.Concentration} />,
  reroll: <TopicLink topic={HelpTopic.Reroll} />,
  approach: <TopicLink topic={HelpTopic.Approach} />,
  altitude: <TopicLink topic={HelpTopic.Altitude} />,
  dice: <TopicLink topic={HelpTopic.Dice} />,
  landing: <TopicLink topic={HelpTopic.Landing} />,
  scenario: <TopicLink topic={HelpTopic.Scenario} />,
  traffic: <TopicLink topic={HelpTopic.Traffic} />,
  turns: <TopicLink topic={HelpTopic.Turns} />,
  kerosene: <TopicLink topic={HelpTopic.Kerosene} />,
  intern: <TopicLink topic={HelpTopic.Intern} />,
  wind: <TopicLink topic={HelpTopic.Wind} />,
  icebrakes: <TopicLink topic={HelpTopic.IceBrakes} />,
  clock: <TopicLink topic={HelpTopic.RealTime} />,
  alarms: <TopicLink topic={HelpTopic.Alarms} />,
  weather: <TopicLink topic={HelpTopic.Weather} />,
  abilities: <TopicLink topic={HelpTopic.Abilities} />
}

/** A text of the help. Its tags are the links to the other pages. */
export const HelpText: FC<{ k: string; en: string; values?: Record<string, string | number> }> = ({ k, en, values }) => (
  <Trans i18nKey={`help.${k}`} defaults={en} values={values} count={typeof values?.count === 'number' ? values.count : undefined} components={components} />
)

const linkCss = css`
  &&& {
    display: inline;
    margin: 0;
    padding: 0;
    border: 0;
    border-bottom: 0.09em solid ${glow};
    border-radius: 0;
    background: none;
    box-shadow: none;
    color: ${glow};
    font: inherit;
    font-weight: 700;
    white-space: inherit;
    cursor: pointer;
  }

  &&&:hover,
  &&&:focus-visible {
    background: ${glowHalo(0.25)};
  }
`

const onDarkCss = css`
  &&& {
    color: inherit;
  }
`
