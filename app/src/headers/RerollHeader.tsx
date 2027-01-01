import { PlayMoveButton, useLegalMove, usePlayerId, useRules } from '@gamepark/react-game'
import { isCustomMoveType, isEndPlayerTurn } from '@gamepark/rules-api'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { CustomMoveType } from '@gamepark/sky-team/rules/CustomMoveType'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { Trans } from 'react-i18next'
import { headerSecondaryButtonCss } from '../theme/buttons'

export const RerollHeader = () => {
  const player = usePlayerId<PlayerRole>()
  const rules = useRules<SkyTeamRules>()!
  const confirm = useLegalMove(isEndPlayerTurn)
  const keepAll = useLegalMove(isCustomMoveType(CustomMoveType.KeepAllDice))
  if (!confirm || player === undefined) return <Trans i18nKey="header.reroll.wait" defaults="The players choose the dice they reroll" />
  const count = new FlightHelper(rules.game).getPlayerDice(player).filter((die) => !!die.selected).length
  const components = { confirm: <PlayMoveButton move={confirm} />, keep: <PlayMoveButton css={headerSecondaryButtonCss} move={keepAll} /> }
  return count ? (
    <Trans
      i18nKey="header.reroll"
      defaults="Choose the dice to reroll. <confirm>Reroll ({count})</confirm> <keep>Keep them all</keep>"
      values={{ count }}
      components={components}
    />
  ) : (
    <Trans i18nKey="header.reroll.none" defaults="Choose the dice to reroll. <confirm>Keep them all</confirm>" components={components} />
  )
}
