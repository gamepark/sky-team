import { css, keyframes } from '@emotion/react'
import { StyledPlayerPanel, usePlayers, useRules } from '@gamepark/react-game'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { FC } from 'react'
import { Trans } from 'react-i18next'
import Copilot from '../images/panels/Copilot.jpg'
import Pilot from '../images/panels/Pilot.jpg'
import { SeatPlace } from '../portrait/PortraitLayout'
import { condensed, copilotBadge, copilotBorder, pilotBadge, pilotBorder, white } from '../theme/colors'

/** The panels show the screens of the players: the blue sky of the pilot, the orange runway of the copilot */
const screens: Record<PlayerRole, string> = { [PlayerRole.Pilot]: Pilot, [PlayerRole.Copilot]: Copilot }

type Props = { player: ReturnType<typeof usePlayers<PlayerRole>>[number]; place: SeatPlace }

export const SeatPanel: FC<Props> = ({ player, place: { x, y, scale, width } }) => {
  const isPlaying = useRules<SkyTeamRules>()!.isTurnToPlay(player.id)
  const isPilot = player.id === PlayerRole.Pilot
  return (
    <div css={seatCss} style={{ left: `${x / scale}em`, top: `${y / scale}em`, width: `${width}em`, fontSize: `${scale}em` }}>
      <StyledPlayerPanel player={player} backgroundImage={screens[player.id]} css={[panelCss, isPilot ? pilotCss : copilotCss, isPlaying && ringCss]} />
      <div css={[roleCss, isPilot ? pilotRoleCss : copilotRoleCss]}>
        {isPilot ? <Trans i18nKey="role.1" defaults="Pilot" /> : <Trans i18nKey="role.2" defaults="Copilot" />}
      </div>
    </div>
  )
}

const seatCss = css`
  position: absolute;
`

const panelCss = css`
  position: relative;
  width: 100%;
  border: 0.35em solid;
  border-radius: 1.5em;

  > h2 {
    max-width: 7.2em;
  }
`

const pilotCss = css`
  border-color: ${pilotBorder};
`

const copilotCss = css`
  border-color: ${copilotBorder};
`

const turn = keyframes`
  to {
    transform: rotate(360deg);
  }
`

/** The ring of the active player, drawn by the avatar itself to share its center */
const ringCss = css`
  > div:first-of-type::before {
    content: '';
    position: absolute;
    z-index: -1;
    inset: -0.55em;
    border-radius: 50%;
    background: linear-gradient(to bottom, var(--gp-ring-color-1), var(--gp-ring-color-2));
    animation: ${turn} 1.5s linear infinite;

    @media (prefers-reduced-motion: reduce) {
      animation: none;
    }
  }
`

/** The role, between the avatar and the time */
const roleCss = css`
  position: absolute;
  bottom: 0.45em;
  left: 3.2em;
  padding: 0.05em 0.5em 0.1em;
  border-radius: 0.25em;
  color: ${white};
  font-family: ${condensed};
  font-size: 2.1em;
  font-weight: 700;
  pointer-events: none;
`

const pilotRoleCss = css`
  background: ${pilotBadge};
`

const copilotRoleCss = css`
  background: ${copilotBadge};
`
