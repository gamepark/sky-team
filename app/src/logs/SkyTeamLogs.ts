import { LogDescription, MoveComponentContext, MovePlayedLogDescription, SetupLogDescription } from '@gamepark/react-game'
import {
  isCustomMoveType,
  isDeleteItemType,
  isEndGame,
  isEndPlayerTurn,
  isMoveItemType,
  isRollItemType,
  isStartRule,
  MaterialGame,
  MaterialMove
} from '@gamepark/rules-api'
import { isEqual } from 'es-toolkit'
import { GameResult } from '@gamepark/sky-team/GameResult'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { trafficDie } from '@gamepark/sky-team/material/constants'
import { CustomMoveType } from '@gamepark/sky-team/rules/CustomMoveType'
import { RuleId } from '@gamepark/sky-team/rules/RuleId'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { AbilityLog, AdaptationLog, AnticipationLog, DieLog, InternTokenLog, RerolledDiceLog, RerollLog, SwapLog } from './ActionLogs'
import { isPlacing } from './effects'
import { FlightLog, RerollGainedLog, ResultLog, RoundLog } from './LogEntries'
import { AdvanceRow, KeroseneRow } from './RoundEndRows'
import { AlarmLog, TimeUpLog, TrafficLog } from './ModuleLogEntries'
import { defeatCss, rowCss, roundCss, victoryCss } from './logs.css'

const isTrafficDie = (index: number, game: MaterialGame) => new SkyTeamRules(game).material(MaterialType.Die).getItem(index).id === trafficDie

const hasLanded = (game: MaterialGame) => new SkyTeamRules(game).result === GameResult.Landed

/** The flight log: a bar per round, then a line per action, with everything the action changes on the control panel */
export class SkyTeamLogs implements LogDescription<MaterialMove, PlayerRole, MaterialGame> {
  getSetupLogDescriptions(): SetupLogDescription<MaterialGame>[] {
    return [{ Component: FlightLog, css: rowCss }]
  }

  getMovePlayedLogDescription(move: MaterialMove, context: MoveComponentContext<MaterialMove, PlayerRole, MaterialGame>): MovePlayedLogDescription | undefined {
    if (isStartRule(move) && move.id === RuleId.RoundStart) return { Component: RoundLog, css: roundCss, liveCss: true }
    if (isEndGame(move)) return { Component: ResultLog, css: hasLanded(context.game) ? victoryCss : defeatCss, liveCss: true }
    const Component = this.getRow(move, context)
    return Component && { Component, css: rowCss, liveCss: true }
  }

  /** What a die changes is told with the die: see EffectLines */
  private getRow(move: MaterialMove, { game, action }: MoveComponentContext<MaterialMove, PlayerRole, MaterialGame>): MovePlayedLogDescription['Component'] | undefined {
    if (isCustomMoveType(CustomMoveType.ChooseAbility)(move) || isCustomMoveType(CustomMoveType.RemoveAbility)(move)) return AbilityLog
    if (isCustomMoveType(CustomMoveType.TimeUp)(move)) return TimeUpLog
    if (isCustomMoveType(CustomMoveType.Anticipate)(move)) return AnticipationLog
    if (isRollItemType(MaterialType.Die)(move)) return isTrafficDie(move.itemIndex, game) ? TrafficLog : undefined
    if (isMoveItemType(MaterialType.RerollToken)(move)) return RerollGainedLog
    if (isMoveItemType(MaterialType.Die)(move)) {
      if (move.location.type === LocationType.DiceSpace) return DieLog
      if (move.location.type === LocationType.SwapSpace) return SwapLog
      // Among the moves of a die to a hand, only Adaptation is played by someone: the others are consequences
      return move.location.type === LocationType.PlayerDice && isEqual(action.move, move) ? AdaptationLog : undefined
    }
    if (isMoveItemType(MaterialType.InternToken)(move)) return InternTokenLog
    if (isMoveItemType(MaterialType.AlarmToken)(move)) return AlarmLog
    if (isDeleteItemType(MaterialType.RerollToken)(move)) return RerollLog
    if (isEndPlayerTurn(move) && game.rule?.id === RuleId.Reroll) return RerolledDiceLog
    // At the end of a round, the kerosene goes down and the plane advances by themselves in some flights
    if (isPlacing(game)) return
    if (isMoveItemType(MaterialType.KeroseneMarker)(move)) return KeroseneRow
    if (isMoveItemType(MaterialType.ApproachTrack)(move)) return AdvanceRow
    return
  }
}
