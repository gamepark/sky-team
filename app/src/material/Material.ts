import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { MaterialDescription } from '@gamepark/react-game'
import { dieDescription } from '../dice/DieDescription'
import { abilityCardDescription } from './AbilityCardDescription'
import { modulePieces } from './ModulePieces'
import { tokens } from './Tokens'

export const Material: Partial<Record<MaterialType, MaterialDescription>> = {
  ...tokens,
  ...modulePieces,
  [MaterialType.AbilityCard]: abilityCardDescription,
  [MaterialType.Die]: dieDescription
}
