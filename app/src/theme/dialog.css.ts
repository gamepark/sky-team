import { css } from '@emotion/react'
import { condensed, deepShade, dialDark, glow, night, steel, white } from './colors'
import { shortScreen } from './buttons'
import { metalEdge, screenCss, screwedMetalCss } from './textures'

/** On a sheet that needs the whole screen of a phone: see dialogContainerCss */
export const fullScreenClass = 'full-screen-sheet'

/** The helps and the introduction of the flight */
export const sheetClass = 'sheet'

/** The size of the texts comes from the height of the screen: on a phone held horizontally, they would be too small to be read */
const shortSheetCss = css`
  --key: 4.6em;

  max-width: 94dvw;
  max-height: 96dvh;
  padding: 1.6em 2.2em 2.6em;
  font-size: 1.5em;
`

/** The window of the result has no sheet: a little smaller, to be seen whole */
export const resultContainerCss = css`
  ${shortScreen} {
    && {
      ${shortSheetCss};
      font-size: 1.12em;
    }
  }
`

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

  ${shortScreen} {
    &&:has(.${sheetClass}) {
      ${shortSheetCss};
    }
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

  /* The text scrolls, so it cuts what goes beyond it: room for the rim of the buttons and of the fields */
  && > div {
    margin: 0 -0.3em;
    padding: 0.2em 0.3em 0.3em;
  }

  /* A button in a sentence */
  && p > button {
    margin: 0.2em 0.3em;
  }

  /* Narrow: the content passes between the screws of the top and the ones of the bottom */
  @media (max-aspect-ratio: 1/1) {
    && {
      padding: 1.3em 1.3em 1.5em;
    }
  }
`

/** What the player fills in: dark screens in the metal, like the other screens of the cockpit */
export const dialogFieldsCss = css`
  ${screenCss};
  border: 0;
  color-scheme: dark;

  &::placeholder {
    color: ${steel};
    opacity: 1;
  }

  &:focus-visible {
    outline: 0.12em solid ${glow};
    outline-offset: 0.1em;
  }

  option {
    background: ${dialDark};
    color: ${white};
  }
`

/** The framework fades some of its texts: too pale on the metal */
export const dialogTextCss = css`
  opacity: 1;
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
