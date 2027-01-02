import { css } from '@emotion/react'

/** Side of a die */
export const dieSize = 1.6

/** The pictures are larger than the die, for its shadow and its corners when it rolls. Its base is in the middle of its space. */
export const dieFrameCss = css`
  position: absolute;
  left: -0.6em;
  top: -0.794em;
  width: 2.8em;
  height: 2.8em;
  overflow: hidden;
  pointer-events: none;
`

export const playedDownCss = css`
  filter: brightness(0.5);
`

export const stillCss = css`
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
`
