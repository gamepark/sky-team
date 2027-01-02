import { css } from '@emotion/react'
import { LiveLogContainer, useRules } from '@gamepark/react-game'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { FC } from 'react'
import { usePortraitLayout } from '../portrait/usePortraitLayout'
import { condensed, glow, indigo, white } from '../theme/colors'

/** The last actions, for a few seconds. A click on a line sends it away: around it, the clicks go to the table. */
export const LiveLog: FC = () => {
  const rules = useRules<SkyTeamRules>()
  const isPortrait = usePortraitLayout() !== undefined
  // Nothing in front of the steps of the tutorial, nor of the end of the flight
  if (!rules || rules.game.tutorial || rules.isOver()) return null
  return (
    <div css={[placeCss, isPortrait ? portraitCss : landscapeCss]}>
      <LiveLogContainer dismissible maxItemDisplayed={isPortrait ? 1 : 2} duration={isPortrait ? 3 : 5} css={linesCss} />
    </div>
  )
}

const placeCss = css`
  position: absolute;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  pointer-events: none;
  transform: translateZ(7em);
  color: ${white};
  font-family: ${condensed};
  font-weight: 600;

  --log-background: ${indigo};
  --log-line: 0.06em solid ${glow};
  --log-radius: 0.5em;
  --log-padding: 0.1em 0.7em 0.1em 0.3em;
  --log-bar-margin: 0;
`

const landscapeCss = css`
  bottom: 0.4em;
  left: 0.4em;
  width: 15em;
  height: 6em;
`

const portraitCss = css`
  bottom: 0.2em;
  left: 0.2em;
  width: 14em;
  height: 3em;
`

const linesCss = css`
  && {
    font-size: 0.55em;
  }
`
