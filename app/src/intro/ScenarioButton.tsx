import { css } from '@emotion/react'
import { PlayMoveButton } from '@gamepark/react-game'
import { FC } from 'react'
import { Trans } from 'react-i18next'
import { HelpTopic, topicHelp } from '../help/HelpTopic'
import { usePortraitLayout } from '../portrait/usePortraitLayout'
import { keyTouchAreaCss, secondaryButtonCss } from '../theme/buttons'

/** Opens the presentation of the flight again, beside the zoom buttons. On a vertical screen, it is in the window of the tracks: no corner is free. */
export const ScenarioButton: FC = () => {
  const isPortrait = usePortraitLayout() !== undefined
  if (isPortrait) return null
  return (
    <div css={placeCss}>
      <PlayMoveButton move={topicHelp(HelpTopic.Scenario)} transient css={[keyTouchAreaCss('-1em -0.2em'), secondaryButtonCss, keyCss]}>
        <Trans i18nKey="scenario.show" defaults="Scenario" />
      </PlayMoveButton>
    </div>
  )
}

const placeCss = css`
  position: fixed;
  z-index: 1;
  right: calc(5.5em + 12em * var(--gp-scale));
  bottom: 1em;
`

/** As high as the two zoom buttons on its right */
const keyCss = css`
  && {
    position: relative;
    height: 2.4em;
    margin: 0;
    padding: 0 0.8em;
    font-size: calc(2.5em * var(--gp-scale));
  }
`
