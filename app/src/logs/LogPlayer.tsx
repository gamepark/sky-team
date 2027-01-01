import { css } from '@emotion/react'
import { usePlayerName } from '@gamepark/react-game'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FC } from 'react'
import { copilotLight, pilotLight } from '../theme/colors'

/** The name of a player, in the color of their dice: always the name, even for the one who reads */
export const LogPlayer: FC<{ player: PlayerRole }> = ({ player }) => <span css={nameCss[player]}>{usePlayerName(player)}</span>

const nameCss = {
  [PlayerRole.Pilot]: css`
    color: ${pilotLight};
  `,
  [PlayerRole.Copilot]: css`
    color: ${copilotLight};
  `
}
