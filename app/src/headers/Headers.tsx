import { RuleId } from '@gamepark/sky-team/rules/RuleId'
import { ComponentType } from 'react'
import { BriefingHeader } from './BriefingHeader'
import { ChooseAbilitiesHeader } from './ChooseAbilitiesHeader'
import { PlaceInternTokenHeader, PlaceTrafficDieHeader, SwapDiceHeader } from './InterruptionHeaders'
import { PlaceDiceHeader } from './PlaceDiceHeader'
import { RerollHeader } from './RerollHeader'
import { RoundEndHeader, RoundStartHeader } from './RoundHeaders'

export const Headers: Partial<Record<RuleId, ComponentType>> = {
  [RuleId.ChooseAbilities]: ChooseAbilitiesHeader,
  [RuleId.Briefing]: BriefingHeader,
  [RuleId.RoundStart]: RoundStartHeader,
  [RuleId.PlaceDice]: PlaceDiceHeader,
  [RuleId.PlaceInternToken]: PlaceInternTokenHeader,
  [RuleId.PlaceTrafficDie]: PlaceTrafficDieHeader,
  [RuleId.SwapDice]: SwapDiceHeader,
  [RuleId.Reroll]: RerollHeader,
  [RuleId.RoundEnd]: RoundEndHeader
}
