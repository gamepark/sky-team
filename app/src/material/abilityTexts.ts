import { Ability } from '@gamepark/sky-team/material/Ability'
import Adaptation from '../images/abilities/Adaptation.jpg'
import Anticipation from '../images/abilities/Anticipation.jpg'
import Control from '../images/abilities/Control.jpg'
import Mastery from '../images/abilities/Mastery.jpg'
import Synchronization from '../images/abilities/Synchronization.jpg'
import WorkingTogether from '../images/abilities/WorkingTogether.jpg'

export const abilityImages: Record<Ability, string> = {
  [Ability.Anticipation]: Anticipation,
  [Ability.Adaptation]: Adaptation,
  [Ability.Mastery]: Mastery,
  [Ability.Synchronization]: Synchronization,
  [Ability.WorkingTogether]: WorkingTogether,
  [Ability.Control]: Control
}

/** English texts of the cards. The other languages are in the translation files. */
export const abilityTexts: Record<Ability, { name: string; text: string }> = {
  [Ability.Anticipation]: { name: 'Anticipation', text: 'Each round, before placing their first die, the first player may reroll one of their dice.' },
  [Ability.Adaptation]: { name: 'Adaptation', text: 'Once per game, each player may turn one of their available dice to its opposite face.' },
  [Ability.Mastery]: { name: 'Mastery', text: 'Two dice of the same value on the ENGINES: gain a reroll token at once, if one is available.' },
  [Ability.Synchronization]: {
    name: 'Synchronization',
    text: 'Once per round, with at least one die on the landing gear and one on the flaps, the copilot rolls the traffic die at once. It is placed on any available space, whatever its color, and resolved like a normal die.'
  },
  [Ability.WorkingTogether]: {
    name: 'Working together',
    text: 'Once per round, at any time, a player may place an available die on this card. The other player must do the same if they can. The values are exchanged, and the dice come back.'
  },
  [Ability.Control]: { name: 'Control', text: 'Two dice of the same value on the AXIS: gain a coffee token at once.' }
}
