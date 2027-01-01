import { css, keyframes } from '@emotion/react'
import { useRules } from '@gamepark/react-game'
import { LandingHelper } from '@gamepark/sky-team/rules/helpers/LandingHelper'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { usePortraitLayout } from '../portrait/usePortraitLayout'
import { alarm, alarmGlow, deepShade } from '../theme/colors'
import { DefeatArea, getDefeatAreas } from './defeatAreas'

/** Far enough around the table to darken the whole screen */
const far = 200
const margin = 0.15

const getHole = ({ x, y, width, height, isRound }: DefeatArea) =>
  isRound
    ? `M${x - width / 2} ${y}a${width / 2} ${width / 2} 0 1 1 ${width} 0a${width / 2} ${width / 2} 0 1 1 ${-width} 0z`
    : `M${x - width / 2 - margin} ${y - height / 2 - margin}h${width + 2 * margin}v${height + 2 * margin}h${-width - 2 * margin}z`

/** The table goes dark, but for what made the flight fail, which blinks in red */
export const DefeatAlarm = () => {
  const { result, game } = useRules<SkyTeamRules>()!
  const portrait = usePortraitLayout()
  if (result === undefined) return null
  const areas = getDefeatAreas(result, new LandingHelper(game), portrait)
  return (
    <div css={alarmCss}>
      <svg css={veilCss} viewBox="0 0 1 1">
        <path fillRule="evenodd" fill={deepShade(0.8)} d={`M${-far} ${-far}h${2 * far}v${2 * far}h${-2 * far}z${areas.map(getHole).join('')}`} />
      </svg>
      {areas.map(({ x, y, width, height, isRound }) => (
        <div
          key={`${x}_${y}`}
          css={[areaCss, isRound && roundCss]}
          style={{ left: `${x - width / 2}em`, top: `${y - height / 2}em`, width: `${width}em`, height: `${height}em` }}
        />
      ))}
    </div>
  )
}

const appear = keyframes`
  from {
    opacity: 0;
  }
`

const blink = keyframes`
  50% {
    opacity: 0.3;
  }
`

const alarmCss = css`
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  /* Above the lines of the journal */
  transform: translateZ(8em);
  animation: ${appear} 0.7s ease-out;
`

const veilCss = css`
  position: absolute;
  top: 0;
  left: 0;
  width: 1em;
  height: 1em;
  overflow: visible;
`

const areaCss = css`
  position: absolute;

  &::after {
    content: '';
    position: absolute;
    inset: -0.3em;
    border: 0.25em solid ${alarm};
    border-radius: 0.5em;
    box-shadow: 0 0 1.2em 0.4em ${alarmGlow(0.9)};
    animation: ${blink} 1.6s ease-in-out infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    &::after {
      animation: none;
    }
  }
`

const roundCss = css`
  &::after {
    border-radius: 50%;
  }
`
