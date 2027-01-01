import { css } from '@emotion/react'
import { Ability } from '@gamepark/sky-team/material/Ability'
import { FC } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { abilityInk, condensed, glow, glowHalo } from '../theme/colors'
import { abilityTexts } from './abilityTexts'

/** The name on the lit plate and the text on the sheet of paper, around the drawings of the card */
export const AbilityFace: FC<{ ability: Ability }> = ({ ability }) => {
  const { t } = useTranslation()
  const name = t(`ability.${ability}`, abilityTexts[ability].name)
  return (
    <>
      <div css={nameCss}>
        <span style={{ fontSize: `${Math.min(1, plateLength(name) / name.length)}em` }}>{name}</span>
      </div>
      <div css={[textCss, textAreas[ability]]}>
        <Trans i18nKey={`ability.${ability}.text`} defaults={abilityTexts[ability].text} />
      </div>
    </>
  )
}

/** How many letters fit on the plate: the Cyrillic ones are wider */
const plateLength = (name: string) => (/[а-я]/i.test(name) ? 9.5 : 13.5)

const nameCss = css`
  position: absolute;
  top: 0.32em;
  left: 2.2em;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 6.6em;
  height: 1.1em;
  color: ${glow};
  font-family: ${condensed};
  font-size: 0.8em;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-shadow: 0 0 0.35em ${glowHalo(0.75)};
  white-space: nowrap;
`

const textCss = css`
  position: absolute;
  top: 3.9em;
  left: 2.1em;
  width: 17.8em;
  color: ${abilityInk};
  font-family: ${condensed};
  font-size: 0.4em;
  font-weight: 600;
  line-height: 1.12;
  text-align: center;
`

/** Where the drawings leave some room */
const textAreas: Partial<Record<Ability, ReturnType<typeof css>>> = {
  [Ability.Synchronization]: css`
    width: 16em;
    left: 1.7em;
    text-align: left;
  `,
  [Ability.WorkingTogether]: css`
    top: 4.1em;
    left: 1.7em;
    width: 22.4em;
    font-size: 0.34em;
  `
}
