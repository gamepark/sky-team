import { css } from '@emotion/react'
import { Location } from '@gamepark/rules-api'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { FC } from 'react'
import { trackSpaceGap, trackSpaceSize } from './TableLayout'
import { useTrackPosition } from './useTrackPosition'
import { lit, litGlow } from '../theme/colors'

/** The frame around the current space goes up along the track, from the first space. It moves together with the windows of the control panel. */
export const CurrentSpaceFrame: FC<{ location: Location }> = ({ location }) => {
  const { position, duration } = useTrackPosition(location.type === LocationType.ApproachSlot ? MaterialType.ApproachTrack : MaterialType.AltitudeTrack)
  return <div css={frameCss} style={{ transform: `translateY(${-position * trackSpaceGap}em)`, transitionDuration: `${duration}s` }} />
}

const frameCss = css`
  width: ${trackSpaceSize.width}em;
  height: ${trackSpaceSize.height}em;
  border: 0.13em solid ${lit};
  border-radius: 0.3em;
  box-shadow:
    0 0 0.5em 0.1em ${litGlow(0.7)},
    inset 0 0 0.3em ${litGlow(0.5)};
  transition: transform ease-in-out;
`
