import { css } from '@emotion/react'
import { keyRimCss, shortTouchScreen } from './buttons'
import { black, blueKey, condensed, deepShade, disabledKey, disabledText, glow, lit, night, screen, white } from './colors'
import { dialogFieldsCss } from './dialog.css'
import { plaqueCss } from './plaque'
import { blueKeyCss, metalEdge, orangeKeyCss, screenCss, screwedMetalCss } from './textures'

/** The floating buttons: the blue keys of the control panel */
export const mainButtonCss = css`
  ${blueKeyCss};
  color: ${white};

  &:focus {
    background-color: ${blueKey};
  }

  svg {
    color: ${white};
    fill: ${white};
  }

  /* The corner keys are as high as the header: the finger can go below */
  ${shortTouchScreen} {
    &::before {
      content: '';
      position: absolute;
      inset: 0 0 -0.8em;
    }
  }
`

/** The menu and the journal: a sheet of the control panel */
export const panelCss = css`
  --screw: 0.7em;
  --screw-gap: 0.3em;

  ${screwedMetalCss};
  box-sizing: border-box;
  align-items: stretch;
  padding: 0.7em 1.2em 1.2em;
  box-shadow:
    ${metalEdge},
    0 0 1.5em ${deepShade(0.8)};
  color: ${night};
  font-family: ${condensed};

  > h2 {
    ${plaqueCss};
    align-self: center;
    margin: 0 0 0.9em;
    font-size: 1.15em;
  }
`

/** As wide as the ones of the other games, so that each change fits on one line */
export const journalPanelCss = css`
  padding: 0 0.7em 1.2em;
  border-radius: 0;

  @media (min-aspect-ratio: 1/1) {
    width: max(25dvw, 364px);
  }

  /* The key that closes the journal is 2.5em high: the screen starts below it */
  > div:first-of-type {
    box-sizing: border-box;
    min-height: 3.1em;
    padding: 0 0 0.3em 2.6em;
  }

  /* The entries and the chat are on a screen */
  > div:last-of-type {
    ${screenCss};
    border-radius: 0.4em;
  }
`

export const logButtonCss = css`
  ${orangeKeyCss};
  color: ${white};
`

/** A line of the menu: a wide key, with its icon lit */
export const menuEntryCss = css`
  ${blueKeyCss};
  ${keyRimCss};
  width: 100%;
  margin-bottom: 0.5em;
  padding: 0.42em 0.6em;
  border-radius: 0.35em;
  color: ${white};
  font-family: ${condensed};
  font-size: 1em;
  font-weight: 700;
  text-align: left;

  &:last-child {
    margin-bottom: 0.2em;
  }

  &:focus-visible {
    outline: 0.12em solid ${lit};
    outline-offset: 0.18em;
  }

  &:disabled {
    ${keyRimCss};
    background: ${disabledKey};
    color: ${disabledText};
  }

  > svg {
    width: 1.1em;
    height: 1.1em;
    margin-right: 0.7em;
    color: ${glow};
    fill: ${glow};
    vertical-align: -0.15em;
  }

  ${shortTouchScreen} {
    padding: 0.75em 0.6em;
  }
`

export const tabCss = css`
  ${blueKeyCss};
  border: 0.06em solid ${black};
  color: ${white};
  font-family: ${condensed};
  font-weight: 700;
`

export const tabSelectedCss = css`
  ${orangeKeyCss};
  color: ${white};
`

export const historyEntryCss = css`
  width: auto;
  min-height: 0;
  margin: 0 0.4em 0 0.1em;
  border-radius: 0;
  background: none;
  color: ${white};
  font-family: ${condensed};
  font-size: 1.35em;
  font-weight: 500;
  line-height: 1.3;
`

export const chatBarCss = css`
  background: ${screen};

  > input {
    ${dialogFieldsCss};
    font-family: ${condensed};
  }

  > button {
    color: ${glow};
  }
`
