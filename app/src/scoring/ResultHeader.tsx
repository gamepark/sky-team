import { useResultText, useRules } from '@gamepark/react-game'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { useTranslation } from 'react-i18next'
import { useDefeatCause } from './useDefeatCause'

export const ResultHeader = () => {
  const { t } = useTranslation()
  const resultText = useResultText()
  const result = useRules<SkyTeamRules>()?.result
  const cause = useDefeatCause()
  if (result === undefined) return <>{resultText}</>
  return <>{cause === undefined ? t('result.1', 'Victory! The plane has landed safely') : t('result.defeat', { defaultValue: 'Defeat: {cause}', cause })}</>
}
