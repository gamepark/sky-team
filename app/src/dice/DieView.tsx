import { css } from '@emotion/react'
import { useMaterialContext } from '@gamepark/react-game'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FC } from 'react'
import { getDisplayedValue } from './diceSelection'
import { DiePicture } from './DiePicture'
import { dieSize } from './diePicture.css'

/** A die of the game in a dialog, as it is on the table: same value, or no value when it is hidden */
export const DieView: FC<{ index: number }> = ({ index }) => {
  const { rules } = useMaterialContext<PlayerRole, MaterialType, LocationType>()
  const die = rules.material(MaterialType.Die).getItem<PlayerRole>(index)
  return (
    <div css={dieCss}>
      <DiePicture id={die.id} value={getDisplayedValue(die, index, rules.game)} />
    </div>
  )
}

/** The margins leave room for the shadow */
const dieCss = css`
  position: relative;
  width: ${dieSize}em;
  height: ${dieSize}em;
  margin: 0.45em 0.2em 0.35em;
  font-size: 3.6em;
`
