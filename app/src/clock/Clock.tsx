import { css, keyframes } from '@emotion/react'
import { PlayMoveButton, usePlayerId } from '@gamepark/react-game'
import { realTime } from '@gamepark/sky-team/material/constants'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { timeUp } from '@gamepark/sky-team/rules/helpers/realTime'
import { FC, useEffect, useState } from 'react'
import { useFlight } from '../help/useFlight'
import { clockPosition, getTable } from '../locators/ModuleLayout'
import { usePortraitLayout } from '../portrait/usePortraitLayout'
import { glow, night, numerals, red } from '../theme/colors'

/** The copilot's screen only ends the round when the pilot's did not */
const fallbackDelay = 3

/** The rules have no clock: the screen of a player ends the round when the time is over */
export const Clock: FC<{ isRunning: boolean }> = ({ isRunning }) => {
  const player = usePlayerId<PlayerRole>()
  const flight = useFlight()
  const { xMin, yMin } = getTable(flight)
  const place = clockPosition(flight)
  const portrait = usePortraitLayout()?.clock
  const { x, y, scale } = portrait ? { ...portrait.to, scale: portrait.scale } : { x: place.x - xMin, y: place.y - yMin, scale: 1 }
  const [seconds, setSeconds] = useState(realTime)
  useEffect(() => {
    if (!isRunning) return
    const end = Date.now() + realTime * 1000
    const interval = setInterval(() => setSeconds(Math.max(0, Math.ceil((end - Date.now()) / 1000))), 250)
    return () => clearInterval(interval)
  }, [isRunning])
  const isUrgent = isRunning && seconds <= 10
  return (
    <div css={[clockCss, isUrgent && urgentCss]} style={{ left: `${x / scale}em`, top: `${y / scale}em`, fontSize: `${scale}em` }}>
      <span>{seconds}</span>
      {isRunning && player !== undefined && (
        <PlayMoveButton move={timeUp} auto={player === PlayerRole.Pilot ? realTime : realTime + fallbackDelay} css={hiddenCss} tabIndex={-1} aria-hidden />
      )}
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
  border: 0.22em solid #9fb2bd;
  border-radius: 50%;
  background: radial-gradient(circle, #2b3594, ${night});
  box-shadow: 0 0.1em 0.5em rgba(0, 0, 0, 0.6);
  color: ${glow};
  transform: translate(-50%, -50%);

  > span {
    font-family: ${numerals};
    font-size: 1.9em;
  }
`

const pulse = keyframes`
  50% {
    box-shadow: 0 0 0.9em 0.3em rgba(255, 43, 43, 0.9);
  }
`

const urgentCss = css`
  border-color: ${red};
  color: #ff8a8a;
  animation: ${pulse} 1s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

const hiddenCss = css`
  &&& {
    position: absolute;
    visibility: hidden;
    pointer-events: none;
  }
`
