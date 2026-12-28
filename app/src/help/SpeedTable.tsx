import { css } from '@emotion/react'
import { FC } from 'react'
import { blue, numerals, paperBlue } from '../theme/colors'
import { HelpText } from './HelpText'

/** How far the plane goes at each speed, with the markers where they are now */
export const SpeedTable: FC<{ low: number; high: number }> = ({ low, high }) => {
  const lines = [
    { speeds: `2 – ${low}`, advance: <HelpText k="speed.stay" en="the plane does not advance" /> },
    { speeds: low + 1 === high ? `${high}` : `${low + 1} – ${high}`, advance: <HelpText k="speed.one" en="it advances 1 space" /> },
    ...(high < 12 ? [{ speeds: high === 11 ? '12' : `${high + 1} – 12`, advance: <HelpText k="speed.two" en="it advances 2 spaces" /> }] : [])
  ]
  return (
    <div css={tableCss}>
      {lines.map(({ speeds, advance }) => (
        <div key={speeds} css={lineCss}>
          <span css={speedCss}>{speeds}</span>
          <span>{advance}</span>
        </div>
      ))}
    </div>
  )
}

const tableCss = css`
  display: grid;
  gap: 0.25em;
  margin-top: 0.3em;
`

const lineCss = css`
  display: flex;
  align-items: center;
  gap: 0.6em;
`

const speedCss = css`
  min-width: 4em;
  border-radius: 0.25em;
  background: ${paperBlue};
  color: ${blue};
  font-family: ${numerals};
  font-size: 0.9em;
  text-align: center;
`
