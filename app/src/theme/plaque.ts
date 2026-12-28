import { css } from '@emotion/react'
import { condensed } from './colors'

/** The title of a window: white letters on a black display set in the metal */
export const plaqueCss = css`
  display: table;
  box-sizing: border-box;
  padding: 0.22em 0.8em 0.26em;
  border-radius: 0.3em;
  background: #080b1c;
  box-shadow:
    inset 0 0 0.4em #000000,
    0 1px 0 rgba(255, 255, 255, 0.55);
  color: #ffffff;
  font-family: ${condensed};
  font-weight: 700;
`
