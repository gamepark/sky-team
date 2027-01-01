import { css } from '@emotion/react'
import { condensed, glow, lit, medallion, medallionActive, medallionEdge, medallionHover, nightShade, shadow, white } from '../theme/colors'

/** A round button of the table, in the style of the printed reroll token. Its size is the font size. */
export const medallionCss = css`
  width: 1em;
  height: 1em;
  border-radius: 50%;
  border: 0;
  padding: 0;
  background: ${medallion};
  color: ${white};
  font-family: ${condensed};
  box-shadow:
    0 0 0 0.05em ${medallionEdge},
    inset 0 0 0 0.035em ${glow},
    0 0.06em 0.16em 0.05em ${shadow(0.6)};

  &:hover {
    background: ${medallionHover};
  }

  &:active {
    background: ${medallionActive};
    box-shadow:
      0 0 0 0.05em ${medallionEdge},
      inset 0 0 0 0.035em ${glow},
      inset 0 0.05em 0.2em 0.04em ${shadow(0.9)};
  }

  &:focus-visible {
    outline: 0.06em solid ${lit};
    outline-offset: 0.07em;
  }

  > svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  > span {
    font-size: 0.46em;
    font-weight: 700;
    background: ${nightShade(0.92)};
  }
`
