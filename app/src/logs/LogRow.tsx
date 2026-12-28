import { css } from '@emotion/react'
import { FC, ReactNode } from 'react'

type LogRowProps = {
  /** What is played: the color of a die tells who plays it */
  piece?: ReactNode
  /** Where it happens */
  place?: ReactNode
  children?: ReactNode
}

/** A line of the flight log: one per action, with everything it changes. Every line is built the same way: the piece, the place, the text. */
export const LogRow: FC<LogRowProps> = ({ piece, place, children }) => (
  <div css={rowCss}>
    {piece !== undefined && <span css={pieceCss}>{piece}</span>}
    {place}
    <div css={textCss}>{children}</div>
  </div>
)

const rowCss = css`
  display: flex;
  align-items: center;
  gap: 0.5em;
  min-height: 2.5em;
`

const pieceCss = css`
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 2.3em;

  && img {
    width: auto;
    max-width: 100%;
    height: 2.2em;
  }
`

const textCss = css`
  flex: 1;
  min-width: 0;
  font-weight: 700;
  line-height: 1.2;
`
