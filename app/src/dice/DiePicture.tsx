import { css } from '@emotion/react'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FC } from 'react'
import { dieFrameCss, playedDownCss } from './diePicture.css'
import { getStillRender } from './dieRenders'

/** A die at rest: a single picture, with its shadow. Without a value, its faces are blank. */
export const DiePicture: FC<{ id: PlayerRole; value?: number; isPlayedDown?: boolean }> = ({ id, value, isPlayedDown }) => (
  <div css={[dieFrameCss, isPlayedDown && playedDownCss]}>
    <img src={getStillRender(id, value)} alt="" decoding="sync" draggable={false} css={stillCss} />
  </div>
)

const stillCss = css`
  display: block;
  width: 100%;
  height: 100%;
`
