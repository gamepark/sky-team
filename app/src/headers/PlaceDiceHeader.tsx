import { useLegalMoves, usePlayerId, usePlayerName, useRules } from '@gamepark/react-game'
import { isMoveItemType } from '@gamepark/rules-api'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { Trans } from 'react-i18next'
import { getAbilityInUse } from '../dice/abilityInUse'
import { getSelectedDie } from '../dice/diceSelection'
import { TopicLink } from '../help/HelpText'
import { abilityTopic } from '../help/HelpTopic'
import { abilityTexts } from '../material/abilityTexts'

export const PlaceDiceHeader = () => {
  const rules = useRules<SkyTeamRules>()!
  const active = rules.getActivePlayer()
  const me = usePlayerId<PlayerRole>()
  const player = usePlayerName(active)
  const canPlace = useLegalMoves((move) => isMoveItemType(MaterialType.Die)(move) && move.location.type === LocationType.DiceSpace).length > 0
  const legalMoves = useLegalMoves()
  const ability = me && getAbilityInUse(rules.game, legalMoves)
  if (ability) {
    return (
      <Trans
        i18nKey="header.ability.die"
        defaults="<ability/>: choose one of your dice"
        components={{
          ability: (
            <TopicLink topic={abilityTopic(ability)} isOnDark>
              <Trans i18nKey={`ability.${ability}`} defaults={abilityTexts[ability].name} />
            </TopicLink>
          )
        }}
      />
    )
  }
  if (me === undefined || active !== me) return <Trans i18nKey="header.place-die.player" defaults="{player} must place a die, in silence" values={{ player }} />
  // The turn only ends once everything the die changes has been played
  if (!canPlace) return <Trans i18nKey="header.place-die.done" defaults="The die takes effect" />
  if (getSelectedDie(rules.game)) return <Trans i18nKey="header.place-die.selected" defaults="Choose a space for this die" />
  return <Trans i18nKey="header.place-die.you" defaults="Place a die on the control panel, in silence" />
}
