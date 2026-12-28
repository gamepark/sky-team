import { MaterialLogProps } from '@gamepark/react-game'
import { MoveItem } from '@gamepark/rules-api'
import { FC } from 'react'
import { AdvanceLog } from './LogEntries'
import { LogRow } from './LogRow'
import { KeroseneLog } from './ModuleLogEntries'

export const KeroseneRow: FC<MaterialLogProps<MoveItem>> = (props) => (
  <LogRow>
    <KeroseneLog {...props} />
  </LogRow>
)

export const AdvanceRow: FC<MaterialLogProps<MoveItem>> = (props) => (
  <LogRow>
    <AdvanceLog {...props} />
  </LogRow>
)
