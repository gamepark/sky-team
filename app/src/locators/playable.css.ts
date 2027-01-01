import { css } from '@emotion/react'
import { lit, litGlow } from '../theme/colors'

/** The spaces that take the selected die */
export const playableCss = css`
  border: 0.12em solid ${lit};
  box-shadow: 0 0 0.4em 0.1em ${litGlow(0.8)};
`

/** On a space to play that has its own shine, see SpaceShine */
export const ownShineCss = css`
  --space-shine: block;

  && {
    overflow: visible;
  }

  &&::after {
    display: none;
  }
`
