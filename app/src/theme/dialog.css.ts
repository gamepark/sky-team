import { css } from '@emotion/react'
import { condensed, deepShade, ink, night } from './colors'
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
      0 1.2em 3em ${deepShade(0.75)};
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

/** The windows of the framework lay their content on the metal, between the screws. Their text is 3 times larger than in the helps: so the same screws and keys. */
export const messageDialogCss = css`
  --screw: 0.75em;
  --screw-gap: 0.3em;
  --key: 1.75em;

  && {
    padding: 1.2em 1.7em 1.4em;
    font-weight: 600;
  }

  textarea::placeholder {
    color: ${ink};
    opacity: 1;
  }

  /* Narrow: the content passes between the screws of the top and the ones of the bottom */
  @media (max-aspect-ratio: 1/1) {
    && {
      padding: 1.3em 1.3em 1.5em;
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
