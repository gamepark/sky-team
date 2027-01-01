import { css } from '@emotion/react'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { FC } from 'react'
import { trackSpaceY, trackWindowSize } from '../locators/TableLayout'
import { TrackType, useTrackPosition } from '../locators/useTrackPosition'
import { FlightAltitude, FlightApproach } from './FlightTracks'
import { deepShade, panelBack } from '../theme/colors'

/** The current space of a track, in the window of the control panel where the printed track slides */
export const TrackWindow: FC<{ track: TrackType; flight: FlightHelper }> = ({ track, flight }) => {
  const isApproach = track === MaterialType.ApproachTrack
  const Track = isApproach ? FlightApproach : FlightAltitude
  const { position, duration } = useTrackPosition(track)
  const y = trackSpaceY(position, isApproach ? flight.airport + 1 : flight.altitudes.length)
  return (
    <div css={windowCss}>
      <div css={slidingCss} style={{ transform: `translate(-50%, ${trackWindowSize.height / 2 - y}em)`, transitionDuration: `${duration}s` }}>
        <Track flight={flight} scale={1} isFramed={false} />
      </div>
    </div>
  )
}

const windowCss = css`
  position: relative;
  overflow: hidden;
  width: ${trackWindowSize.width}em;
  height: ${trackWindowSize.height}em;
  border-radius: 0 0 0.25em 0.25em;
  background: ${panelBack};

  /* The track is under the control panel */
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: inset 0 0 0.35em 0.05em ${deepShade(0.85)};
  }
`

const slidingCss = css`
  position: absolute;
  top: 0;
  left: 50%;
  transition: transform ease-in-out;
`
