import { css } from '@emotion/react'
import { FC } from 'react'

/** A touch anywhere opens the window of the result at once. Under the buttons of the menu. */
export const SkipEnd: FC<{ onClick: () => void }> = ({ onClick }) => <div css={skipCss} onClick={onClick} />

const skipCss = css`
  position: absolute;
  inset: 0;
  z-index: 945;
  cursor: pointer;
`
