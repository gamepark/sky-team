import { css } from '@emotion/react'
import { useRules, useScreen } from '@gamepark/react-game'
import { Location } from '@gamepark/rules-api'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { FC } from 'react'
import { TrackWindow } from '../help/TrackWindow'
import { useFlight } from '../help/useFlight'
import { medallionCss } from '../medallions/medallion.css'
import { ZoomMedallion } from '../medallions/Medallions'
import { getTableView, TableView } from '../portrait/TableView'

/** While the dice are placed on a vertical screen, the window is the only way to the whole tracks: the magnifying glass tells it can be touched */
export const TrackWindowContent: FC<{ location: Location }> = ({ location }) => {
  const isPortrait = useScreen().orientation === 'portrait'
  const rules = useRules<SkyTeamRules>()!
  const areTracksFolded = isPortrait && getTableView(rules) === TableView.Dice
  return (
    <>
      <TrackWindow track={location.id} flight={useFlight()} />
      {areTracksFolded && (
        <div css={[medallionCss, zoomCss]}>
          <ZoomMedallion />
        </div>
      )}
    </>
  )
}

const zoomCss = css`
  position: absolute;
  right: -0.35em;
  bottom: -0.15em;
  font-size: 1.15em;
  pointer-events: none;
`
