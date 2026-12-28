import { css } from '@emotion/react'
import { range } from 'es-toolkit'
import Alarms from '../images/modules/Alarms.png'
import { alarmBoard, alarmTokenSpot } from '../locators/ModuleLayout'
import { alarmCell, alarmCellCenter, alarmGrid, alarmGridSize } from './PortraitLayout'

/** The board of the alarms is a column: each of its places is cut out of the picture, to make two lines */
export const AlarmGrid = () => (
  <>
    {range(alarmGrid.columns * alarmGrid.lines).map((place) => {
      const center = alarmCellCenter(place)
      const spot = alarmTokenSpot(place)
      return (
        <div
          key={place}
          css={cellCss}
          style={{
            left: `${alarmGridSize.width / 2 + center.x - alarmCell.width / 2}em`,
            top: `${alarmGridSize.height / 2 + center.y - alarmCell.height / 2}em`,
            backgroundPosition: `${alarmCell.width / 2 - spot.x}em ${alarmCell.height / 2 - spot.y}em`
          }}
        />
      )
    })}
  </>
)

const cellCss = css`
  position: absolute;
  width: ${alarmCell.width}em;
  height: ${alarmCell.height}em;
  background-image: url(${Alarms});
  background-size: ${alarmBoard.width}em ${alarmBoard.height}em;
`
