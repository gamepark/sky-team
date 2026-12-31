import { css } from '@emotion/react'
import { shineEffect } from '@gamepark/react-game'
import { FC } from 'react'
import { dieFrameCss } from './diePicture.css'

/** The shine of the framework, on a die that can be played. The picture of the die is its mask, so that the light stays on its faces. */
export const DieShine: FC<{ image: string }> = ({ image }) => (
  <div css={[dieFrameCss, maskCss]} style={{ maskImage: `url(${image})` }}>
    <div css={[facesCss, shineEffect]} />
  </div>
)

const maskCss = css`
  mask-size: 100% 100%;
`

/** The die in its picture, without the shadow around it */
const facesCss = css`
  position: absolute;
  inset: 17.5% 21.4%;
  border-radius: 0.26em;

  @media (prefers-reduced-motion: reduce) {
    display: none;
  }
`
