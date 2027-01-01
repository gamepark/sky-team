import { css, Interpolation, Theme } from '@emotion/react'
import { ItemMenuButton, MessageDialog, PlayMoveButton, ThemeButton } from '@gamepark/react-game'
import { MaterialMove } from '@gamepark/rules-api'
import { FC, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { medallionCss } from '../medallions/medallion.css'
import { RerollMedallion } from '../medallions/Medallions'
import { secondaryButtonCss, touchAreaCss } from '../theme/buttons'

/** A reroll cannot be taken back: the players confirm it */
export const RerollButton: FC<{ move: MaterialMove; y: number; buttonCss: Interpolation<Theme> }> = ({ move, y, buttonCss }) => {
  const { t } = useTranslation('common')
  const [isOpen, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <>
      <ItemMenuButton x={0} y={y} onClick={() => setOpen(true)} labelPosition="right" label={<Trans i18nKey="reroll" defaults="Reroll" />} css={[medallionCss, buttonCss]}>
        <RerollMedallion />
      </ItemMenuButton>
      <MessageDialog open={isOpen} close={close} onBackdropClick={close} title={<Trans i18nKey="reroll.title" defaults="Reroll dice?" />}>
        <p>
          <Trans i18nKey="reroll.confirm" defaults="You and your teammate then choose which of your remaining dice you roll again. The token cannot be taken back." />
        </p>
        <div css={buttonsCss}>
          <ThemeButton css={[inDialogCss, secondaryButtonCss]} onClick={close}>
            {t('Cancel')}
          </ThemeButton>
          <PlayMoveButton css={inDialogCss} move={move} onPlay={close}>
            <Trans i18nKey="reroll.spend" defaults="Spend the token" />
          </PlayMoveButton>
        </div>
      </MessageDialog>
    </>
  )
}

const buttonsCss = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.6em 0.9em;
  margin: 0.9em 0 0.5em;

  @media (max-aspect-ratio: 1/1) {
    flex-wrap: wrap-reverse;
  }
`

/** On a vertical screen, equal parts of the line, like the buttons of the other windows */
const inDialogCss = css`
  ${touchAreaCss};
  margin: 0;
  padding: 0.45em 0.9em;

  @media (max-aspect-ratio: 1/1) {
    flex: 1 1 0;
    min-width: fit-content;
    min-height: 2.6em;
    font-size: 1.05em;
  }
`
