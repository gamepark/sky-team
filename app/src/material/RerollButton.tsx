import { css, Interpolation, Theme } from '@emotion/react'
import { ItemMenuButton, MessageDialog, PlayMoveButton, ThemeButton } from '@gamepark/react-game'
import { MaterialMove } from '@gamepark/rules-api'
import { FC, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { medallionCss } from '../medallions/medallion.css'
import { RerollMedallion } from '../medallions/Medallions'
import { dialogFooterCss, keyTouchAreaCss, secondaryButtonCss, touchAreaCss } from '../theme/buttons'

/** A reroll cannot be taken back: the players confirm it */
export const RerollButton: FC<{ move: MaterialMove; y: number; buttonCss: Interpolation<Theme> }> = ({ move, y, buttonCss }) => {
  const { t } = useTranslation('common')
  const [isOpen, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <>
      <ItemMenuButton x={0} y={y} onClick={() => setOpen(true)} labelPosition="right" label={<Trans i18nKey="reroll" defaults="Reroll" />} css={[medallionCss, buttonCss, keyTouchAreaCss('-0.45em -0.35em -0.75em')]}>
        <RerollMedallion />
      </ItemMenuButton>
      <MessageDialog open={isOpen} close={close} onBackdropClick={close} title={<Trans i18nKey="reroll.title" defaults="Reroll dice?" />}>
        <p>
          <Trans i18nKey="reroll.confirm" defaults="You and your teammate then choose which of your remaining dice you roll again." />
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
  ${dialogFooterCss};
  display: flex;
  gap: 0.6em 0.9em;
  margin: 0.9em 0 0.5em;
`

const inDialogCss = css`
  ${touchAreaCss};
  padding: 0.45em 0.9em;
`
