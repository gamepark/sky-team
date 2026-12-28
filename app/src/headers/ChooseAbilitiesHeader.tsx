import { PlayMoveButton, ThemeButton, useLegalMove, usePlayerId, useRules } from '@gamepark/react-game'
import { isEndPlayerTurn } from '@gamepark/rules-api'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { useContext } from 'react'
import { Trans } from 'react-i18next'
import { AbilitiesDialogContext } from '../abilities/AbilitiesDialogContext'
import { useFlight } from '../help/useFlight'

export const ChooseAbilitiesHeader = () => {
  const player = usePlayerId<PlayerRole>()
  const rules = useRules<SkyTeamRules>()!
  const ready = useLegalMove(isEndPlayerTurn)
  const flight = useFlight()
  const total = flight.scenario.abilities
  const count = flight.chosenAbilities.length
  const { setIsOpen } = useContext(AbilitiesDialogContext)
  if (player === undefined) return <Trans i18nKey="header.abilities.watch" defaults="The players choose the abilities of the flight" />
  if (!rules.isTurnToPlay(player)) return <Trans i18nKey="header.abilities.wait" defaults="Your teammate must confirm the abilities" />
  const open = <ThemeButton onClick={() => setIsOpen(true)} />
  return ready ? (
    <Trans
      i18nKey="header.abilities.confirm"
      defaults="Abilities chosen. <ready>I agree</ready> <open>Change</open>"
      components={{ ready: <PlayMoveButton move={ready} />, open }}
    />
  ) : (
    <Trans
      i18nKey="header.abilities"
      defaults="Abilities of the flight: {count} of {total} <open>Choose</open>"
      count={count}
      values={{ count, total }}
      components={{ open }}
    />
  )
}
