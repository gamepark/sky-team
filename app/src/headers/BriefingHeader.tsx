import { PlayMoveButton, useLegalMove, usePlayerId } from '@gamepark/react-game'
import { isEndPlayerTurn } from '@gamepark/rules-api'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { Trans } from 'react-i18next'

export const BriefingHeader = () => {
  const player = usePlayerId<PlayerRole>()
  const ready = useLegalMove(isEndPlayerTurn)
  if (ready) {
    return (
      <Trans
        i18nKey="header.briefing"
        defaults="Agree on a strategy before the dice are rolled <ready>Ready</ready>"
        components={{ ready: <PlayMoveButton move={ready} /> }}
      />
    )
  }
  return player ? (
    <Trans i18nKey="header.briefing.wait" defaults="Your teammate is still preparing the round" />
  ) : (
    <Trans i18nKey="header.briefing.watch" defaults="The players prepare the round" />
  )
}
