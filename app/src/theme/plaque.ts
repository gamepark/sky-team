import { css } from '@emotion/react'
import { black, condensed, screen, shine, white } from './colors'

/** The title of a window: white letters on a black display set in the metal */
export const plaqueCss = css`
  display: table;
  box-sizing: border-box;
  padding: 0.22em 0.8em 0.26em;
  border-radius: 0.3em;
  background: ${screen};
  box-shadow:
    inset 0 0 0.4em ${black},
    0 1px 0 ${shine(0.55)};
  color: ${white};
  font-family: ${condensed};
  font-weight: 700;
`
