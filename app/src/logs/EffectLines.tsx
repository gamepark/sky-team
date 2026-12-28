import { MaterialLogProps, MoveComponentContext } from '@gamepark/react-game'
import { isCreateItem, isDeleteItem, MaterialGame, MaterialMove } from '@gamepark/rules-api'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { ComponentType, FC } from 'react'
import { getEffects } from './effects'
import { AdvanceLog, AxisLog, CoffeeGainedLog, CoffeeSpentLog, DeployLog, PlaneRemovedLog } from './LogEntries'
import { AlarmOffLog, IceBrakesLog, KeroseneLog, MasteryLog, WindLog } from './ModuleLogEntries'
import { lineCss } from './logs.css'

type Context = MoveComponentContext<MaterialMove, PlayerRole, MaterialGame>

/** The change of each piece, whether it comes from a die or from the end of the round */
const lines: Partial<Record<MaterialType, unknown>> = {
  [MaterialType.AxisDial]: AxisLog,
  [MaterialType.WindPlane]: WindLog,
  [MaterialType.ApproachTrack]: AdvanceLog,
  [MaterialType.KeroseneMarker]: KeroseneLog,
  [MaterialType.Switch]: DeployLog,
  [MaterialType.BrakeMarker]: IceBrakesLog,
  [MaterialType.PlaneToken]: PlaneRemovedLog,
  [MaterialType.AlarmToken]: AlarmOffLog,
  [MaterialType.RerollToken]: MasteryLog
}

const getLine = (move: MaterialMove) => {
  if (!('itemType' in move)) return
  if (move.itemType === MaterialType.CoffeeToken) return (isDeleteItem(move) ? CoffeeSpentLog : isCreateItem(move) ? CoffeeGainedLog : undefined) as unknown
  return lines[move.itemType as MaterialType]
}

/** What the die changes on the control panel, a line for each change */
export const EffectLines: FC<{ move: MaterialMove; context: Context }> = ({ move, context }) => {
  const effects = getEffects(move, context)
  return (
  <>
    {effects.map((effect, index) => {
      const Line = getLine(effect.move) as ComponentType<MaterialLogProps> | undefined
      return (
        Line && (
          <div key={index} css={lineCss}>
            <Line move={effect.move} context={{ action: context.action, consequenceIndex: context.consequenceIndex, game: effect.game }} />
          </div>
        )
      )
    })}
  </>
  )
}
