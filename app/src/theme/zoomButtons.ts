import { css } from '@emotion/react'
import { keyRimCss, shortTouchScreen } from './buttons'
import { disabledKey, disabledText, lit, white } from './colors'
import { blueKeyCss } from './textures'

/** Zoom in and out of the table: two blue keys of the control panel, in the corner at the bottom. Those at the top belong to the players */
export const zoomButtonsCss = css`
  top: auto;
  right: 1em;
  bottom: 1em;
  left: auto;
  gap: 1.5em;

  && > button {
    ${blueKeyCss};
    ${keyRimCss};
    border-radius: 0.35em;
    color: ${white};
    filter: none;

    ${shortTouchScreen} {
      position: relative;

      &::before {
        content: '';
        position: absolute;
        inset: -0.75em -0.5em;
      }
    }

    &:focus-visible {
      outline: 0.1em solid ${lit};
      outline-offset: 0.18em;
    }

    &:disabled {
      background: ${disabledKey};
      color: ${disabledText};
      opacity: 0.75;
    }
  }
`
