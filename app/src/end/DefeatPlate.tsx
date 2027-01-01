import { css, keyframes } from '@emotion/react'
import { useRules } from '@gamepark/react-game'
import { LandingHelper } from '@gamepark/sky-team/rules/helpers/LandingHelper'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { useTranslation } from 'react-i18next'
import { getTable } from '../locators/ModuleLayout'
import { usePortraitLayout } from '../portrait/usePortraitLayout'
import { useDefeatCause } from '../scoring/useDefeatCause'
import { alarmGlow, condensed, ledLight, shadow, shine, white } from '../theme/colors'
import { blackFrameCss } from '../theme/textures'
import { getDefeatAreas } from './defeatAreas'

/** Half the height of the plate and some air, out of the height of the table */
const plateSpace = 0.15

/** After the piece in red: the defeat and its cause, where they do not hide the piece in red */
export const DefeatPlate = () => {
  const { t } = useTranslation()
  const { result, game } = useRules<SkyTeamRules>()!
  const portrait = usePortraitLayout()
  const cause = useDefeatCause()
  if (result === undefined) return null
  const landing = new LandingHelper(game)
  const { yMin, yMax } = getTable(landing.flight)
  const height = portrait?.height ?? yMax - yMin
  const areas = getDefeatAreas(result, landing, portrait)
  const first = Math.min(...areas.map((area) => area.y - area.height / 2)) / height
  const last = Math.max(...areas.map((area) => area.y + area.height / 2)) / height
  // In the middle of what is left, but not too far from the center of the screen
  const top = 1 - last >= first ? Math.max(last + plateSpace, Math.min(0.72, (1 + last) / 2)) : Math.min(first - plateSpace, Math.max(0.24, first / 2))
  return (
    <p css={plateCss} role="status" style={{ top: `${7 + 93 * Math.max(plateSpace, Math.min(1 - plateSpace, top))}%` }}>
      <strong>{t('end.defeat', 'Defeat')}</strong>
      <span>{cause}</span>
    </p>
  )
}

const pop = keyframes`
  from {
    opacity: 0;
    scale: 0.6;
  }
`

const plateCss = css`
  ${blackFrameCss};
  position: absolute;
  left: 50%;
  z-index: 940;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: max-content;
  min-width: min(46vw, 90vh);
  max-width: 92vw;
  margin: 0;
  padding: 0.5em 1.4em 0.6em;
  border-radius: 0.5em;
  box-shadow:
    0 0.5em 1.5em ${shadow(0.7)},
    inset 0 0 0 0.1em ${shine(0.15)};
  color: ${white};
  font-family: ${condensed};
  font-size: min(4.4vh, 4.6vw);
  font-weight: 700;
  line-height: 1.2;
  text-align: center;
  text-wrap: balance;
  pointer-events: none;
  translate: -50% -50%;
  animation: ${pop} 0.5s 1.6s cubic-bezier(0.2, 1.6, 0.4, 1) backwards;

  @media (orientation: portrait) {
    min-width: 88vw;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }

  > strong {
    color: ${ledLight};
    font-size: 2.3em;
    line-height: 1.05;
    text-shadow: 0 0 0.35em ${alarmGlow(1)};
  }

  /* The cause follows a colon everywhere else */
  > span::first-letter {
    text-transform: uppercase;
  }

  > span {
    display: block;
  }
`
