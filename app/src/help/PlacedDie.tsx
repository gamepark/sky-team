import { css } from '@emotion/react'
import { XYCoordinates } from '@gamepark/rules-api'
import { FC } from 'react'
import { DiePicture } from '../dice/DiePicture'
import { dieSize } from '../dice/diePicture.css'

/** A die on its space in the picture of a help, the same as on the table */
export const PlacedDie: FC<{ id: number; value?: number; at: XYCoordinates }> = ({ id, value, at }) => (
  <div css={dieCss} style={{ left: `${at.x - dieSize / 2}em`, top: `${at.y - dieSize / 2}em` }}>
    <DiePicture id={id} value={value} />
  </div>
)

const dieCss = css`
  position: absolute;
  width: ${dieSize}em;
  height: ${dieSize}em;
`
