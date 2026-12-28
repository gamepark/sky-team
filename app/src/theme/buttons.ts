import { css } from '@emotion/react'
import { condensed, red } from './colors'
import { orangeKeyCss, rim } from './textures'

/** The black rim of every key of the cockpit */
export const keyRimCss = css`
  border: 0;
  box-shadow:
    0 0 0 0.16em ${rim},
    0 0.12em 0.2em 0.16em rgba(0, 0, 0, 0.45),
    inset 0 0 0.6em rgba(0, 0, 0, 0.35);
`

/** Every action of the interface: an orange key of the control panel */
export const actionButtonCss = css`
  ${orangeKeyCss};
  ${keyRimCss};
  border-radius: 0.35em;
  color: #ffffff;
  font-family: ${condensed};
  font-weight: 700;

  &:focus-visible {
    outline: 0.12em solid #ffd400;
    outline-offset: 0.18em;
  }

  &:active {
    box-shadow:
      0 0 0 0.16em ${rim},
      inset 0 0.1em 0.5em rgba(0, 0, 0, 0.7);
  }

  &:disabled {
    background: #4a5058;
    color: #c3cad2;
    opacity: 1;
  }
`

export const dangerButtonCss = css`
  background: ${red};

  &:hover {
    background: #b3141b;
  }

  &:active {
    background: #951319;
  }
`
