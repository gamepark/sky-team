import { css } from '@emotion/react'
import { faCheck } from '@fortawesome/free-solid-svg-icons/faCheck'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Ability } from '@gamepark/sky-team/material/Ability'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FC } from 'react'
import { useFlight } from '../help/useFlight'
import { copilotBadge, copilotLight, deepShade, ledOff, pilotBadge, pilotLight, rim, white } from '../theme/colors'

/**
 * Whether the card can still be used, on its top corners.
 * Adaptation has one lamp per player, lit until they use it. The abilities used once per round are only ticked.
 */
export const AbilityUse: FC<{ ability: Ability }> = ({ ability }) => {
  const flight = useFlight()
  if (!flight.hasAbility(ability)) return null
  if (ability !== Ability.Adaptation) {
    return flight.isUsed(ability) ? (
      <>
        <div css={veilCss} />
        <Lamp isUsed css={rightCss} />
      </>
    ) : null
  }
  const [pilot, copilot] = [PlayerRole.Pilot, PlayerRole.Copilot].map((role) => flight.hasAdapted(role))
  return (
    <>
      {pilot && copilot && <div css={veilCss} />}
      <Lamp isUsed={pilot} css={[leftCss, pilotCss, !pilot && pilotLitCss]} />
      <Lamp isUsed={copilot} css={[rightCss, copilotCss, !copilot && copilotLitCss]} />
    </>
  )
}

const Lamp: FC<{ isUsed: boolean; className?: string }> = ({ isUsed, className }) => (
  <div css={lampCss} className={className}>
    {isUsed && <FontAwesomeIcon icon={faCheck} />}
  </div>
)

const veilCss = css`
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: ${deepShade(0.5)};
`

const lampCss = css`
  position: absolute;
  top: 0.16em;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.12em;
  height: 1.12em;
  border: 0.13em solid ${rim};
  border-radius: 50%;
  background: ${ledOff};
  color: ${white};

  > svg {
    font-size: 0.68em;
  }
`

const leftCss = css`
  left: 0.26em;
`

const rightCss = css`
  right: 0.26em;
`

const pilotCss = css`
  border-color: ${pilotBadge};
`

const copilotCss = css`
  border-color: ${copilotBadge};
`

const pilotLitCss = css`
  background: ${pilotLight};
  box-shadow: 0 0 0.4em 0.1em ${pilotLight};
`

const copilotLitCss = css`
  background: ${copilotLight};
  box-shadow: 0 0 0.4em 0.1em ${copilotLight};
`
