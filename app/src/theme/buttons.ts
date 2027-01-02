import { css } from '@emotion/react'
import { condensed, disabledKey, disabledText, lit, red, redActive, redHover, shadow, shine, white, rim } from './colors'
import { blueKeyCss, orangeKeyCss } from './textures'

/** A phone held horizontally: the interface is small */
export const shortScreen = '@media (orientation: landscape) and (max-height: 500px)'
export const shortTouchScreen = `${shortScreen} and (pointer: coarse)`

/** There, the finger can miss a button a little. Only for a button without any other just above or below. */
export const touchAreaCss = css`
  ${shortTouchScreen} {
    position: relative;

    &::before {
      content: '';
      position: absolute;
      inset: -0.75em -0.2em;
    }
  }
`

/** The same for a round or small key of the table: how far the area goes beyond it, on each side */
export const keyTouchAreaCss = (inset: string) => css`
  ${shortTouchScreen} {
    &::before {
      content: '';
      position: absolute;
      inset: ${inset};
    }
  }
`

/** The black rim of every key of the cockpit */
export const keyRimCss = css`
  border: 0;
  box-shadow:
    0 0 0 0.16em ${rim},
    0 0.12em 0.2em 0.16em ${shadow(0.45)},
    inset 0 0 0.6em ${shadow(0.35)};
`

/** Every action of the interface: an orange key of the control panel */
export const actionButtonCss = css`
  ${orangeKeyCss};
  ${keyRimCss};
  border-radius: 0.35em;
  color: ${white};
  font-family: ${condensed};
  font-weight: 700;

  &:focus-visible {
    outline: 0.12em solid ${lit};
    outline-offset: 0.18em;
  }

  &:active {
    box-shadow:
      0 0 0 0.16em ${rim},
      inset 0 0.1em 0.5em ${shadow(0.7)};
  }

  &:disabled {
    background: ${disabledKey};
    color: ${disabledText};
    opacity: 1;
  }
`

/** Beside the main action: a blue key */
export const secondaryButtonCss = css`
  ${blueKeyCss};
`

/** The header is blue too: the key has a light edge */
export const headerSecondaryButtonCss = css`
  ${secondaryButtonCss};
  box-shadow:
    0 0 0 0.12em ${shine(0.75)},
    0 0.12em 0.2em 0.16em ${shadow(0.45)};
`

/** The buttons at the bottom of a window, side by side: the keys of the menu, as wide as their text */
export const dialogButtonCss = css`
  ${touchAreaCss};
  width: auto;
  margin: 0;
  padding: 0.4em 0.9em;
  text-align: center;
`

/** In the middle of the window, like its picture and its text, all as high as the highest. On a vertical screen, two by two, each pair fills the line and the longest text has more of it. When one is left, it has the first line. */
export const dialogFooterCss = css`
  &&& {
    align-items: stretch;
    justify-content: center;
  }

  &&& > button {
    display: flex;
    align-items: center;
    justify-content: center;
    height: auto;
    margin: 0;
  }

  @media (max-aspect-ratio: 1/1) {
    &&& {
      display: grid;
      grid-template-columns: auto auto;
      justify-content: stretch;
      gap: 0.6em;
    }

    &&& > button {
      min-width: 0;
      min-height: 2.6em;
      padding-inline: 0.4em;
      text-align: center;
    }

    &&& > button:last-of-type:nth-of-type(odd) {
      grid-column: 1 / -1;
      order: -1;
    }

    /* The offer of a rematch is over the buttons */
    &&& > div {
      grid-column: 1 / -1;
      order: -2;
    }
  }
`

export const dangerButtonCss = css`
  background: ${red};
  color: ${white};

  &:hover {
    background: ${redHover};
  }

  &:active {
    background: ${redActive};
  }

  > svg {
    color: ${white};
    fill: ${white};
  }
`
