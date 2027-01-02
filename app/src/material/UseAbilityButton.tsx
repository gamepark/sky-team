import { css } from '@emotion/react'
import { ItemMenuButton } from '@gamepark/react-game'
import { MaterialGame } from '@gamepark/rules-api'
import { Ability } from '@gamepark/sky-team/material/Ability'
import { FC } from 'react'
import { Trans } from 'react-i18next'
import { startAbility } from '../dice/abilityInUse'
import { unselectDie } from '../dice/diceSelection'
import { actionButtonCss, secondaryButtonCss, shortScreen } from '../theme/buttons'

type Props = { ability: Ability; game: MaterialGame; isInUse: boolean; isOnPhone: boolean }

/** At the bottom of the card, where nothing is printed: the card itself opens its help */
export const UseAbilityButton: FC<Props> = ({ ability, game, isInUse, isOnPhone }) => (
  <ItemMenuButton
    x={0}
    y={isOnPhone ? 2.05 : 2.95}
    move={isInUse ? unselectDie : startAbility(ability, game)}
    options={{ local: true }}
    css={[actionButtonCss, isInUse && secondaryButtonCss, buttonCss, isOnPhone && phoneCss]}
  >
    {isInUse ? <Trans i18nKey="ability.cancel" defaults="Cancel" /> : <Trans i18nKey="ability.use" defaults="Use" />}
  </ItemMenuButton>
)

const buttonCss = css`
  width: auto;
  height: auto;
  padding: 0.15em 0.6em;
  border-radius: 0.3em;
  font-size: 0.9em;
  line-height: 1.1;
  white-space: nowrap;
`

/** The finger touches the lower half of the card, which is larger than the button */
const phoneCss = css`
  font-size: 1.15em;

  &::before {
    content: '';
    position: absolute;
    inset: -0.85em -0.9em -0.3em;
  }

  ${shortScreen} {
    font-size: 1.4em;

    &::before {
      inset: -1.3em -0.9em -0.9em;
    }
  }
`
