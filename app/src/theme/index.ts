import { css } from '@emotion/react'
import { defaultPalette, GameTheme } from '@gamepark/react-game'
import Runway from '../images/table/Runway.jpg'
import { actionButtonCss, dangerButtonCss } from './buttons'
import { blue, condensed, glow, green, greenDeep, indigo, ink, night, numerals, orange, paper, paperBlue, red } from './colors'
import { chatBarCss, historyEntryCss, journalPanelCss, logButtonCss, mainButtonCss, menuEntryCss, panelCss, tabCss, tabSelectedCss } from './menus'
import { dialogContainerCss, helpContentCss, helpLayoutCss, messageDialogCss } from './dialog.css'
import { DialogBackButton, DialogCloseButton } from './DialogKeys'
import { plaqueCss } from './plaque'

/** The look of the printed control panel: screwed metal, dark screens and lit keys */
export const theme: Partial<GameTheme> = {
  root: {
    // The framework puts this name between quotes: a single typeface
    fontFamily: 'Archivo Narrow',
    background: { image: Runway, overlay: 'rgba(20, 24, 66, 0.76)' }
  },
  palette: {
    ...defaultPalette,
    primary: blue,
    primaryHover: indigo,
    primaryActive: night,
    primaryLight: paperBlue,
    primaryLighter: '#d5e3f5',
    surface: paper,
    onSurface: ink,
    onSurfaceFocus: paperBlue,
    onSurfaceActive: '#d5e3f5',
    danger: red
  },
  dropArea: { backgroundColor: 'rgba(255, 212, 0, 0.45)' },
  buttons: actionButtonCss,
  header: {
    bar: css`
      background: linear-gradient(180deg, ${indigo}, ${night});
      border-bottom: 0.35em solid ${orange};
      box-shadow: 0 0.3em 1em rgba(10, 12, 40, 0.6);
      font-family: ${condensed};
    `,
    buttons: css`
      margin: 0 0.25em;
      font-size: 0.85em;
    `
  },
  dialog: {
    backgroundColor: '#a5b9ba',
    color: night,
    container: dialogContainerCss,
    message: messageDialogCss,
    helpLayout: helpLayoutCss,
    content: helpContentCss,
    closeButton: DialogCloseButton,
    backButton: DialogBackButton,
    backdrop: css`
      background: rgba(12, 14, 44, 0.6);
    `,
    title: css`
      ${plaqueCss};
      margin: 0 3em 0.7em 0;
      font-size: 1.3em;
    `,
    dangerButtons: dangerButtonCss
  },
  menu: { panel: panelCss, button: menuEntryCss, mainButton: mainButtonCss, popButton: mainButtonCss },
  journal: { panel: journalPanelCss, bottomButton: logButtonCss, dismissButton: logButtonCss, tab: tabCss, tabSelected: tabSelectedCss, historyEntry: historyEntryCss, chatBar: chatBarCss },
  result: {
    border: orange,
    icon: orange,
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
      background: rgba(20, 24, 66, 0.82);
      border-radius: 0.25em;
      font-family: ${condensed};
      font-weight: 700;
    `
  },
  timeStats: { thinkBackground: greenDeep, waitBackground: green },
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
