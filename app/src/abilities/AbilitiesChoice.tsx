import { usePlayerId, useRules } from '@gamepark/react-game'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { RuleId } from '@gamepark/sky-team/rules/RuleId'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { useContext, useEffect } from 'react'
import { AbilitiesDialogContext } from './AbilitiesDialogContext'
import { AbilitiesReminder } from './AbilitiesReminder'
import { ChooseAbilitiesDialog } from './ChooseAbilitiesDialog'

/**
 * The player can close the dialog to look at the flight, and opens it again from the middle of the table.
 * It opens by itself when the teammate changes the choice they agreed with.
 */
export const AbilitiesChoice = () => {
  const player = usePlayerId<PlayerRole>()
  const rules = useRules<SkyTeamRules>()!
  const { isOpen, setIsOpen } = useContext(AbilitiesDialogContext)
  const isChoosing = rules.game.rule?.id === RuleId.ChooseAbilities && player !== undefined && rules.isTurnToPlay(player)
  useEffect(() => {
    if (isChoosing) setIsOpen(true)
  }, [isChoosing, setIsOpen])
  return (
    <>
      {isChoosing && !isOpen && <AbilitiesReminder open={() => setIsOpen(true)} />}
      <ChooseAbilitiesDialog open={isChoosing && isOpen} close={() => setIsOpen(false)} />
    </>
  )
}
