import { css } from '@emotion/react'
import { range } from 'es-toolkit'
import { FC, ReactNode } from 'react'
import PlaneToken from '../images/tokens/PlaneToken.png'
import PenguinToken from '../images/tokens/PenguinToken.png'
import RerollToken from '../images/tokens/RerollToken.jpg'
import { getTrackHeight, trackSize, trackSpaceSize, trackSpaceY } from '../locators/TableLayout'
import { lit, nightShade } from '../theme/colors'

type TrackPictureProps = {
  image: string
  /** Length of the track */
  spaces: number
  current: number
  /** Airplane tokens on each space */
  planes?: number[]
  penguins?: boolean
  /** Spaces with a reroll token */
  rerolls?: number[]
  scale: number
  /** Whether the current space has its yellow frame */
  isFramed?: boolean
}

/** A whole track, with its tokens and the frame on the current space */
export const TrackPicture: FC<TrackPictureProps> = ({ image, spaces, current, planes = [], penguins, rerolls = [], scale, isFramed = true }) => {
  const token = (key: string, src: string, x: number, space: number, size: number): ReactNode => (
    <img
      key={key}
      src={src}
      alt=""
      css={tokenCss}
      style={{ left: `${x - size / 2}em`, top: `${trackSpaceY(space, spaces) - size / 2}em`, width: `${size}em` }}
    />
  )
  return (
    <div css={trackCss} style={{ fontSize: `${scale}em`, height: `${getTrackHeight(spaces)}em`, backgroundImage: `url(${image})` }}>
      {planes.flatMap((count, space) =>
        range(count).map((index) =>
          token(
            `${space}_${index}`,
            penguins ? PenguinToken : PlaneToken,
            trackSize.width / 2 + (count > 2 ? 0.08 : 0.25) + (index - (count - 1) / 2) * Math.min(1.45, 2.8 / (count - 1 || 1)),
            space,
            1.35
          )
        )
      )}
      {rerolls.map((space) => token(`r${space}`, RerollToken, trackSize.width / 2 + 1.5, space, 1.65))}
      {isFramed && <div css={currentCss} style={{ top: `${trackSpaceY(current, spaces) - trackSpaceSize.height / 2}em` }} />}
    </div>
  )
}

const trackCss = css`
  position: relative;
  width: ${trackSize.width}em;
  border-radius: 0.35em;
  background-size: 100% 100%;
  box-shadow: 0 0.1em 0.4em ${nightShade(0.5)};
`

const tokenCss = css`
  position: absolute;
  border-radius: 50%;
`

const currentCss = css`
  position: absolute;
  left: ${(trackSize.width - trackSpaceSize.width) / 2}em;
  box-sizing: border-box;
  width: ${trackSpaceSize.width}em;
  height: ${trackSpaceSize.height}em;
  border: 0.16em solid ${lit};
  border-radius: 0.3em;
`
