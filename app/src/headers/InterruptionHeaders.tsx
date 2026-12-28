import { usePlayerId, usePlayerName, useRules } from '@gamepark/react-game'
import { DiceSpace } from '@gamepark/sky-team/material/DiceSpace'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { Memory } from '@gamepark/sky-team/rules/Memory'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { Trans } from 'react-i18next'
import { HelpTopic } from '../help/HelpTopic'
import { TopicLink } from '../help/HelpText'
import { useFlight } from '../help/useFlight'

const useActivePlayer = () => {
  const active = useRules<SkyTeamRules>()!.getActivePlayer()
  const me = usePlayerId<PlayerRole>()
  return { player: usePlayerName(active), isMe: me !== undefined && me === active }
}

export const PlaceInternTokenHeader = () => {
  const { player, isMe } = useActivePlayer()
  const space = useRules<SkyTeamRules>()!.remind<DiceSpace>(Memory.InternSpace)
  const value = useFlight().getInternToken(space).getItem<number>()?.id
  return isMe ? (
    <Trans i18nKey="header.intern" defaults="Place the token {value} of the intern on one of your spaces" values={{ value }} />
  ) : (
    <Trans i18nKey="header.intern.player" defaults="{player} must place the token {value} of the intern" values={{ player, value }} />
  )
}

export const PlaceTrafficDieHeader = () => {
  const { player, isMe } = useActivePlayer()
  const components = { ability: <TopicLink topic={HelpTopic.Synchronization} isOnDark /> }
  return isMe ? (
    <Trans
      i18nKey="header.traffic-die"
      defaults="<ability>Synchronization</ability>: place the traffic die on an available space, whatever its color"
      components={components}
    />
  ) : (
    <Trans
      i18nKey="header.traffic-die.player"
      defaults="<ability>Synchronization</ability>: {player} must place the traffic die"
      values={{ player }}
      components={components}
    />
  )
}

export const SwapDiceHeader = () => {
  const { player, isMe } = useActivePlayer()
  const components = { ability: <TopicLink topic={HelpTopic.WorkingTogether} isOnDark /> }
  return isMe ? (
    <Trans i18nKey="header.swap" defaults="<ability>Working together</ability>: choose the die you exchange with your teammate" components={components} />
  ) : (
    <Trans
      i18nKey="header.swap.player"
      defaults="<ability>Working together</ability>: {player} must choose the die to exchange"
      values={{ player }}
      components={components}
    />
  )
}
