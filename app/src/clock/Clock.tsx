import { css, keyframes } from '@emotion/react'
import { useChronometerTimeLeft, useRules } from '@gamepark/react-game'
import { realTime } from '@gamepark/sky-team/material/constants'
import { Module } from '@gamepark/sky-team/material/Module'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { useFlight } from '../help/useFlight'
import { clockPosition, getTable } from '../locators/ModuleLayout'
import { usePortraitLayout } from '../portrait/usePortraitLayout'
import { alarmGlow, alarmText, glow, indigo, night, numerals, red, shadow, steel } from '../theme/colors'

/** In real time, each round lasts 60 seconds once the dice are rolled: the rules run a chronometer, the platform counts the time */
export const Clock = () => {
  const isOver = !useRules<SkyTeamRules>()!.game.rule
  const flight = useFlight()
  const timeLeft = useChronometerTimeLeft()
  const portrait = usePortraitLayout()?.clock
  if (isOver || !flight.hasModule(Module.RealTime)) return null
  const { xMin, yMin } = getTable(flight)
  const place = clockPosition(flight)
  const { x, y, scale } = portrait ? { ...portrait.to, scale: portrait.scale } : { x: place.x - xMin, y: place.y - yMin, scale: 1 }
  // Between two rounds, and while the dice are rolling, the clock waits with the full time
  const seconds = timeLeft === undefined ? realTime : Math.min(realTime, Math.ceil(timeLeft / 1000))
  const isUrgent = timeLeft !== undefined && seconds <= 10
  return (
    <div css={[clockCss, isUrgent && urgentCss]} style={{ left: `${x / scale}em`, top: `${y / scale}em`, fontSize: `${scale}em` }}>
      <span>{seconds}</span>
    </div>
  )
}

const clockCss = css`
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 4.4em;
  height: 4.4em;
  border: 0.22em solid ${steel};
  border-radius: 50%;
  background: radial-gradient(circle, ${indigo}, ${night});
  box-shadow: 0 0.1em 0.5em ${shadow(0.6)};
  color: ${glow};
  transform: translate(-50%, -50%);

  > span {
    font-family: ${numerals};
    font-size: 1.9em;
  }
`

const pulse = keyframes`
  50% {
    box-shadow: 0 0 0.9em 0.3em ${alarmGlow(0.9)};
  }
`

const urgentCss = css`
  border-color: ${red};
  color: ${alarmText};
  animation: ${pulse} 1s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`
