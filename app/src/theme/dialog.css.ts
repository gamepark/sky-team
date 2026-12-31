import { css } from '@emotion/react'
import { condensed, night } from './colors'
import { metalEdge, screwedMetalCss } from './textures'

/** On a sheet that needs the whole screen of a phone: see dialogContainerCss */
export const fullScreenClass = 'full-screen-sheet'

/** Every window: a sheet of the control panel, screwed on the table. Only what is inside scrolls, never the metal. */
export const dialogContainerCss = css`
  --screw: 2.3em;
  --screw-gap: 0.9em;
  --key: 5.4em;

  && {
    ${screwedMetalCss};
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    padding: 2em 2.4em 3.8em;
    border-radius: 1.6em;
    box-shadow:
      ${metalEdge},
      0 1.2em 3em rgba(5, 7, 25, 0.75);
    color: ${night};
    font-family: ${condensed};
  }

  @media (max-aspect-ratio: 1/1) {
    &&:has(.${fullScreenClass}) {
      width: 100dvw;
      max-width: none;
      height: 100dvh;
      max-height: none;
      border-radius: 0;
    }
  }
`

/** The windows of the framework lay their content on the metal, between the screws */
export const messageDialogCss = css`
  && {
    display: block;
    padding: 2.2em 4em 3.4em;
    font-weight: 600;
  }

  /* Narrow: the content passes between the screws of the top and the ones of the bottom */
  @media (max-aspect-ratio: 1/1) {
    && {
      padding: 2.9em 1.4em 3.1em;
    }
  }
`

/** The framework leaves room for its own frame around the helps: the metal is already there */
export const helpLayoutCss = css`
  && {
    flex: 0 1 auto;
    flex-direction: column;
    align-items: stretch;
    gap: 0;
    min-height: 0;
    max-height: none;
    padding: 0;
    overflow: hidden;
  }

  .${fullScreenClass} {
    flex: 1;
  }

  @media (max-aspect-ratio: 1/1) {
    &&:has(.${fullScreenClass}),
    &&:has(.${fullScreenClass}) > div {
      flex: 1;
    }
  }
`

export const helpContentCss = css`
  && {
    display: flex;
    flex: 0 1 auto;
    flex-direction: column;
    min-height: 0;
    margin: 0;
    padding: 0;
    overflow: hidden;
  }
`
