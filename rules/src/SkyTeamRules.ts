import {
  Action,
  HidingSecretsStrategy,
  isDeleteItemType,
  isMoveItemType,
  isRollItemType,
  MaterialGame,
  MaterialItem,
  MaterialMove,
  MaterialMoveRandomized,
  MoveItem,
  PositiveSequenceStrategy,
  RollItem,
  SecretMaterialRules,
  TimeLimit
} from '@gamepark/rules-api'
import { omit } from 'es-toolkit'
import { GameResult } from './GameResult'
import { LocationType } from './material/LocationType'
import { MaterialType } from './material/MaterialType'
import { PlayerRole } from './PlayerRole'
import { BriefingRule } from './rules/BriefingRule'
import { ChooseAbilitiesRule } from './rules/ChooseAbilitiesRule'
import { Memory } from './rules/Memory'
import { PlaceDiceRule } from './rules/PlaceDiceRule'
import { PlaceInternTokenRule } from './rules/PlaceInternTokenRule'
import { PlaceTrafficDieRule } from './rules/PlaceTrafficDieRule'
import { RerollRule } from './rules/RerollRule'
import { RoundEndRule } from './rules/RoundEndRule'
import { RoundStartRule } from './rules/RoundStartRule'
import { RuleId } from './rules/RuleId'
import { SwapDiceRule } from './rules/SwapDiceRule'

const hideValueToOthers: HidingSecretsStrategy = (item: MaterialItem, player?: number) => (item.location.player === player ? [] : ['location.rotation'])

/** The alarms are face down until they go off */
const hideFaceDown: HidingSecretsStrategy = (item: MaterialItem) => (item.location.rotation ? [] : ['id'])

export class SkyTeamRules
  extends SecretMaterialRules<PlayerRole, MaterialType, LocationType>
  implements TimeLimit<MaterialGame<PlayerRole, MaterialType, LocationType>, MaterialMove<PlayerRole, MaterialType, LocationType>, PlayerRole>
{
  rules = {
    [RuleId.ChooseAbilities]: ChooseAbilitiesRule,
    [RuleId.Briefing]: BriefingRule,
    [RuleId.RoundStart]: RoundStartRule,
    [RuleId.PlaceDice]: PlaceDiceRule,
    [RuleId.PlaceInternToken]: PlaceInternTokenRule,
    [RuleId.PlaceTrafficDie]: PlaceTrafficDieRule,
    [RuleId.SwapDice]: SwapDiceRule,
    [RuleId.Reroll]: RerollRule,
    [RuleId.RoundEnd]: RoundEndRule
  }

  hidingStrategies = {
    [MaterialType.Die]: {
      [LocationType.PlayerDice]: hideValueToOthers
    },
    [MaterialType.AlarmToken]: {
      [LocationType.AlarmBoard]: hideFaceDown
    }
  }

  locationsStrategies = {
    [MaterialType.Die]: {
      [LocationType.PlayerDice]: new PositiveSequenceStrategy(),
      [LocationType.AsideDice]: new PositiveSequenceStrategy(),
      [LocationType.SpentDice]: new PositiveSequenceStrategy()
    },
    [MaterialType.AbilityCard]: {
      [LocationType.AbilitySlot]: new PositiveSequenceStrategy()
    }
  }

  /** The value of a die is its location.rotation, from 1 to 6 */
  roll() {
    return Math.floor(Math.random() * 6) + 1
  }

  getMoveView(move: MaterialMoveRandomized<PlayerRole, MaterialType, LocationType>, player?: PlayerRole): MaterialMove<PlayerRole, MaterialType, LocationType> {
    // The framework does not hide the result of a roll, nor the value given to a die that comes back behind a screen
    if (this.givesHiddenValue(move, player)) {
      return { ...move, location: omit(move.location, ['rotation']) } as MaterialMove<PlayerRole, MaterialType, LocationType>
    }
    const view = super.getMoveView(move, player)
    // The framework reveals the value the die had before the move. It would replace the value modified with coffee,
    // and tell the other player what was rolled. The value placed is already in the location of the move.
    if (isMoveItemType(MaterialType.Die)(view) && view.reveal) return { ...view, reveal: {} }
    return view
  }

  givesHiddenValue(
    move: MaterialMove<PlayerRole, MaterialType, LocationType>,
    player?: PlayerRole
  ): move is MoveItem<PlayerRole, MaterialType, LocationType> | RollItem<PlayerRole, MaterialType, LocationType> {
    return (
      (isRollItemType(MaterialType.Die)(move) || isMoveItemType(MaterialType.Die)(move)) &&
      move.location.type === LocationType.PlayerDice &&
      move.location.player !== player
    )
  }

  /** After an exchange, the player who chose last must not keep the value of the other die on their screen */
  isUnpredictableMove(move: MaterialMove<PlayerRole, MaterialType, LocationType>, player: PlayerRole): boolean {
    return super.isUnpredictableMove(move, player) || (this.givesHiddenValue(move, player) && move.location.rotation !== undefined)
  }

  /** A reroll token makes both players choose dice, but nothing is rolled yet: it can be taken back until one of them does something */
  canUndo(action: Action<MaterialMove<PlayerRole, MaterialType, LocationType>, PlayerRole>, consecutiveActions: Action<MaterialMove<PlayerRole, MaterialType, LocationType>, PlayerRole>[]): boolean {
    if (isDeleteItemType(MaterialType.RerollToken)(action.move)) return !consecutiveActions.length
    return super.canUndo(action, consecutiveActions)
  }

  get result() {
    return this.remind<GameResult | undefined>(Memory.Result)
  }

  giveTime(): number {
    return this.game.rule?.id === RuleId.Briefing || this.game.rule?.id === RuleId.ChooseAbilities ? 60 : 45
  }
}
