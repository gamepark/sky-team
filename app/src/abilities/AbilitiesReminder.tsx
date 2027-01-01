import { css, keyframes } from '@emotion/react'
import { ThemeButton } from '@gamepark/react-game'
import { FC } from 'react'
import { Trans } from 'react-i18next'
import { useFlight } from '../help/useFlight'
import { blue, deepShade, litGlow, screen, white } from '../theme/colors'

/** In the middle of the table while the dialog is closed: the flight cannot start before the choice. Small enough to let the flight be seen. */
export const AbilitiesReminder: FC<{ open: () => void }> = ({ open }) => {
  const flight = useFlight()
  return (
    <div css={centerCss}>
      <ThemeButton onClick={open} css={buttonCss}>
        <Trans i18nKey="abilities.open" defaults="Choose the abilities" />
        <span css={countCss}>
          {flight.chosenAbilities.length} / {flight.scenario.abilities}
        </span>
      </ThemeButton>
    </div>
  )
}

const centerCss = css`
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
`

const pulse = keyframes`
  50% {
    box-shadow: 0 0.2em 0.8em ${deepShade(0.8)}, 0 0 1.4em 0.35em ${litGlow(0.75)};
  }
`

const buttonCss = css`
  display: flex;
  align-items: center;
  gap: 0.7em;
  margin: 0;
  padding: 0.55em 0.8em;
  box-shadow:
    0 0.2em 0.8em ${deepShade(0.8)},
    0 0 0.6em 0.1em ${litGlow(0.5)};
  font-size: min(2.1vw, 4.4vh);
  pointer-events: auto;

  @media (max-aspect-ratio: 1/1) {
    font-size: 4.4vw;
  }

  @media (prefers-reduced-motion: no-preference) {
    animation: ${pulse} 2.4s ease-in-out infinite;
  }

  &:focus-visible {
    outline: 0.14em solid ${blue};
    outline-offset: 0.1em;
  }
`

const countCss = css`
  padding: 0.1em 0.5em;
  border-radius: 1em;
  background: ${screen};
  color: ${white};
  font-size: 0.8em;
`
