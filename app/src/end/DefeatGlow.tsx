import { css, keyframes } from '@emotion/react'
import { alarmGlow } from '../theme/colors'

/** The edges of the screen light up in red, in turn with the piece that failed: see DefeatAlarm */
export const DefeatGlow = () => <div css={glowCss} />

const pulse = keyframes`
  from, to {
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
`

const glowCss = css`
  position: absolute;
  inset: 0;
  /* Under the plate of the defeat */
  z-index: 930;
  box-shadow: inset 0 0 20vmin 4vmin ${alarmGlow(1)};
  pointer-events: none;
  animation: ${pulse} 1.6s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    opacity: 0.7;
    animation: none;
  }
`
