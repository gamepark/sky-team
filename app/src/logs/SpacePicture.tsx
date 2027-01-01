import { css } from '@emotion/react'
import { PlayMoveButton } from '@gamepark/react-game'
import { XYCoordinates } from '@gamepark/rules-api'
import { Alarm } from '@gamepark/sky-team/material/Alarm'
import { DiceSpace, DiceSpaces, PanelAction } from '@gamepark/sky-team/material/DiceSpace'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { spaceHelp } from '../help/HelpTopic'
import IceBrakes from '../images/modules/IceBrakes.jpg'
import Intern from '../images/modules/Intern.png'
import Kerosene from '../images/modules/Kerosene.jpg'
import ControlPanel from '../images/panel/ControlPanel.png'
import { alarmDieOffset, alarmTokenSize, internBoard, internDieSpots, keroseneBoard, keroseneDieSpot } from '../locators/ModuleLayout'
import { diceSpaces, iceBrakesBoard, panelSize } from '../locators/TableLayout'
import { alarmImages } from '../material/ModulePieces'
import { actionNames } from './logHelpers'
import { panelBack } from '../theme/colors'

type PrintedSpace = { image: string; size: { width: number; height: number }; at: XYCoordinates }

/** Where the space is printed, in centimeters from the top left corner of its board */
const getPrintedSpace = (space: DiceSpace): PrintedSpace => {
  const { action } = DiceSpaces[space]
  const at = diceSpaces[space]
  if (at && action === PanelAction.IceBrakes) {
    const { x, y, width, height } = iceBrakesBoard
    return { image: IceBrakes, size: iceBrakesBoard, at: { x: at.x - x + width / 2, y: at.y - y + height / 2 } }
  }
  if (at) return { image: ControlPanel, size: panelSize, at }
  if (space === DiceSpace.Kerosene) return { image: Kerosene, size: keroseneBoard, at: keroseneDieSpot }
  if (space === DiceSpace.PilotIntern || space === DiceSpace.CopilotIntern) return { image: Intern, size: internBoard, at: internDieSpots[space] }
  // The space of an alarm is on its token
  const { width, height } = alarmTokenSize
  return { image: alarmImages[DiceSpaces[space].values![0] as Alarm], size: alarmTokenSize, at: { x: width / 2 + alarmDieOffset, y: height / 2 } }
}

/** What is seen of the board, in centimeters, and the size of the picture, in em */
const seen = 1.75
const pictureSize = 2.1
const scale = pictureSize / seen

/** The space where a die is placed, cut out of its board. It opens the page of its action. */
export const SpacePicture: FC<{ space: DiceSpace }> = ({ space }) => {
  const { t } = useTranslation()
  const { image, size, at } = getPrintedSpace(space)
  const { action } = DiceSpaces[space]
  const name = t(`action.${action}`, actionNames[action])
  return (
    <PlayMoveButton
      move={spaceHelp(space)}
      transient
      aria-label={name}
      title={name}
      css={spaceCss}
      style={{
        backgroundImage: `url(${image})`,
        backgroundSize: `${size.width * scale}em ${size.height * scale}em`,
        backgroundPosition: `${(seen / 2 - at.x) * scale}em ${(seen / 2 - at.y) * scale}em`
      }}
    />
  )
}

const spaceCss = css`
  &&& {
    flex: none;
    width: ${pictureSize}em;
    height: ${pictureSize}em;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 0.35em;
    background-color: ${panelBack};
    background-repeat: no-repeat;
    font-size: 1em;
    cursor: pointer;
  }
`
