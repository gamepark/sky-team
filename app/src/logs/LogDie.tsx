import { css } from '@emotion/react'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { getStillRender } from '../dice/dieRenders'

/** Its picture has room around for its shadow */
const dieCss = css`
  &&& {
    flex: none;
    max-width: none;
    height: 3.5em;
    margin: -0.7em;
  }
`

/** The die as it stands on the table */
export const LogDie: FC<{ id: number; value?: number }> = ({ id, value }) => {
  const { t } = useTranslation()
  const names: Record<number, string> = { [PlayerRole.Pilot]: t('role.1', 'Pilot'), [PlayerRole.Copilot]: t('role.2', 'Copilot') }
  const name = names[id] ?? t('module.traffic', 'Traffic')
  return <img src={getStillRender(id, value)} alt={value ? `${name} ${value}` : name} css={dieCss} />
}
