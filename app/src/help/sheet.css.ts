import { css } from '@emotion/react'
import { condensed } from '../theme/colors'
import { plaqueCss } from '../theme/plaque'

export const sheetCss = css`
  display: flex;
  flex-direction: column;
  min-height: 0;
  font-family: ${condensed};
  font-weight: 500;
  line-height: 1.35;
`

/** Between the keys of the window, on the right and on the left */
export const titleCss = css`
  ${plaqueCss};
  flex: none;
  min-height: 1.75em;
  max-width: calc(100% - 6.6em);
  margin: 0 auto 0.6em;
  font-size: 1.3em;
  line-height: 1.2;
  text-align: center;
`
