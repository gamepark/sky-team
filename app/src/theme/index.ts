import { css } from '@emotion/react'
import { defaultPalette, GameTheme } from '@gamepark/react-game'
import Runway from '../images/table/Runway.jpg'
import { actionButtonCss, dangerButtonCss, dialogButtonCss, dialogFooterCss } from './buttons'
import { blue, condensed, deepShade, disabledKey, glow, indigo, ink, litGlow, metal, night, numerals, orange, paper, paperActive, paperBlue, red, redActive, redHover, tableShade } from './colors'
import { chatBarCss, historyEntryCss, journalPanelCss, logButtonCss, mainButtonCss, menuEntryCss, panelCss, tabCss, tabSelectedCss } from './menus'
import { dialogContainerCss, dialogFieldsCss, dialogTextCss, helpContentCss, helpLayoutCss, messageDialogCss, resultContainerCss } from './dialog.css'
import { DialogBackButton, DialogCloseButton } from './DialogKeys'
import { plaqueCss } from './plaque'

/** The look of the printed control panel: screwed metal, dark screens and lit keys */
export const theme: Partial<GameTheme> = {
  root: {
    // The framework puts this name between quotes: a single typeface
    fontFamily: 'Archivo Narrow',
    background: { image: Runway, overlay: tableShade(0.76) }
  },
  palette: {
    ...defaultPalette,
    primary: blue,
    primaryHover: indigo,
    primaryActive: night,
    primaryLight: paperBlue,
    primaryLighter: paperActive,
    surface: paper,
    onSurface: ink,
    onSurfaceFocus: paperBlue,
    onSurfaceActive: paperActive,
    danger: red,
    dangerHover: redHover,
    dangerActive: redActive,
    disabled: disabledKey
  },
  dropArea: { backgroundColor: litGlow(0.45) },
  buttons: actionButtonCss,
  header: {
    bar: css`
      background: linear-gradient(180deg, ${indigo}, ${night});
      border-bottom: 0.35em solid ${orange};
      box-shadow: 0 0.3em 1em ${deepShade(0.6)};
      font-family: ${condensed};
      display: flex;
      align-items: center;
      justify-content: center;

      /* The title cuts what goes beyond it: with this room, the rim of the buttons is whole */
      > h1 {
        min-width: 0;
        margin: 0;
        padding: 0.2em 0;
      }

      /* On a vertical screen, three lines fit in the bar. A sentence without buttons is larger: it goes on two lines rather than touching the keys beside it. */
      @media (max-aspect-ratio: 1/1) {
        > h1 {
          font-size: min(3.6vw, 2.05vh);
        }

        > h1:not(:has(button)) {
          padding: 0 0.4em;
          font-size: min(4.1vw, 2.05vh);
          line-height: 1.1;
        }
      }

      /* A long text is still cut on the sides, but the touch area of the buttons goes beyond the bar */
      @media (pointer: coarse) {
        &,
        > h1 {
          overflow-x: clip;
          overflow-y: visible;
        }
      }
    `,
    buttons: css`
      position: relative;
      top: -0.06em;
      margin: 0 0.25em;
      font-size: 0.85em;

      @media (pointer: coarse) {
        &::before {
          content: '';
          position: absolute;
          inset: -1.05em -0.3em;
        }
      }

      /* There is room for higher buttons on a vertical screen */
      @media (max-aspect-ratio: 1/1) {
        margin-top: 0.35em;
        padding: 0.3em 0.8em;
      }
    `
  },
  dialog: {
    backgroundColor: metal,
    color: night,
    container: dialogContainerCss,
    message: messageDialogCss,
    text: dialogTextCss,
    fields: dialogFieldsCss,
    helpLayout: helpLayoutCss,
    content: helpContentCss,
    closeButton: DialogCloseButton,
    backButton: DialogBackButton,
    backdrop: css`
      background: ${deepShade(0.6)};
    `,
    title: css`
      ${plaqueCss};

      /* As wide as its text, beside the cross */
      && {
        align-self: flex-start;
        box-sizing: border-box;
        max-width: calc(100% - 1.5em);
        margin: 0 0 0.5em;
      }

      font-size: 1.3em;
    `,
    buttons: dialogButtonCss,
    footer: dialogFooterCss,
    dangerButtons: dangerButtonCss
  },
  menu: { panel: panelCss, button: menuEntryCss, mainButton: mainButtonCss, popButton: mainButtonCss },
  journal: { panel: journalPanelCss, bottomButton: logButtonCss, dismissButton: logButtonCss, tab: tabCss, tabSelected: tabSelectedCss, historyEntry: historyEntryCss, chatBar: chatBarCss },
  result: {
    border: orange,
    icon: orange,
    container: resultContainerCss,
    header: css`
      && {
        margin: 0;
        font-size: 1em;
      }
    `,
    // The players are on the metal
    table: css`
      > div {
        background: none;
      }

      font-weight: 700;
    `,
    // The windows of the end are short: everything scrolls together, between the edges of the metal
    content: css`
      && {
        display: block;
        padding: 0.2em;
        overflow-y: auto;
      }

      button {
        ${actionButtonCss};
        display: inline-block;
        width: auto;
        margin: 0.5em 0.5em 0.3em;
        padding: 0.4em 1em;
      }
    `
  },
  playerPanel: {
    activeRingColors: [glow, orange],
    dataBadge: css`
      background: ${tableShade(0.82)};
      border-radius: 0.25em;
      font-family: ${condensed};
      font-weight: 700;
    `
  },
  timeStats: { thinkBackground: paperActive, waitBackground: paperBlue },
  tutorial: {
    container: css`
      font-family: ${condensed};
    `,
    content: css`
      b,
      strong {
        font-family: ${numerals};
        font-weight: 400;
      }
    `
  }
}
