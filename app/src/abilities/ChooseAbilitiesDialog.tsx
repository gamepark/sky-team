import { css } from '@emotion/react'
import { faCheck } from '@fortawesome/free-solid-svg-icons/faCheck'
import { faChevronDown } from '@fortawesome/free-solid-svg-icons/faChevronDown'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { MaterialComponent, PlayMoveButton, RulesDialog, useLegalMove, useLegalMoves } from '@gamepark/react-game'
import { CustomMove, getEnumValues, isCustomMoveType, isEndPlayerTurn } from '@gamepark/rules-api'
import { Ability } from '@gamepark/sky-team/material/Ability'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { CustomMoveType } from '@gamepark/sky-team/rules/CustomMoveType'
import { FC } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { abilityTexts } from '../material/abilityTexts'
import { abilityCardSize } from '../locators/ModuleLayout'
import { useFlight } from '../help/useFlight'
import { blue, green, greenDeep, inkShade, white } from '../theme/colors'
import { keyRimCss, touchAreaCss } from '../theme/buttons'
import { plaqueCss } from '../theme/plaque'
import { blueKeyCss } from '../theme/textures'
import { useMoreBelow } from './useMoreBelow'

type Props = { open: boolean; close: () => void }

/** The six cards side by side: a click on a card chooses it, or puts it back. Once the choice is complete, it takes the place of the first one. */
export const ChooseAbilitiesDialog: FC<Props> = ({ open, close }) => {
  const { t } = useTranslation()
  const flight = useFlight()
  const total = flight.scenario.abilities
  const chosen = flight.chosenAbilities
  const count = chosen.length
  const names = chosen.map((ability) => t(`ability.${ability}`, abilityTexts[ability].name)).join(', ')
  const moves = useLegalMoves<CustomMove>(
    (move) => isCustomMoveType(CustomMoveType.ChooseAbility)(move) || isCustomMoveType(CustomMoveType.RemoveAbility)(move)
  )
  const ready = useLegalMove(isEndPlayerTurn)
  const { ref, hasMore, showMore } = useMoreBelow()
  return (
    <RulesDialog open={open} close={close} css={dialogCss}>
      <h2 css={titleCss}>
        <Trans i18nKey="abilities.title" defaults="Abilities of the flight" />
      </h2>
      <div css={listCss}>
        <div ref={ref} css={[gridCss, hasMore && fadeCss]}>
          {getEnumValues(Ability).map((ability) => {
            const isChosen = chosen.includes(ability)
            return (
              <PlayMoveButton key={ability} move={moves.find((move) => move.data === ability)} css={[cardCss, isChosen && chosenCss]} aria-pressed={isChosen}>
                <MaterialComponent type={MaterialType.AbilityCard} itemId={ability} />
                {isChosen && (
                  <span css={badgeCss}>
                    <FontAwesomeIcon icon={faCheck} />
                  </span>
                )}
              </PlayMoveButton>
            )
          })}
        </div>
        {hasMore && (
          <button css={moreCss} onClick={showMore}>
            <Trans i18nKey="abilities.more" defaults="Other abilities" />
            <FontAwesomeIcon icon={faChevronDown} />
          </button>
        )}
      </div>
      <div css={footerCss}>
        <span>
          <Trans i18nKey="abilities.count" defaults="{count} of {total} chosen, together with your teammate" count={count} values={{ count, total }} />
          {count > 0 && (
            <strong css={namesCss}>
              <Trans i18nKey="abilities.chosen" defaults="Chosen: {names}" count={count} values={{ count, names }} />
            </strong>
          )}
        </span>
        <PlayMoveButton move={ready} css={confirmCss}>
          <Trans i18nKey="abilities.agree" defaults="I agree" />
        </PlayMoveButton>
      </div>
    </RulesDialog>
  )
}

/** On a phone, the cards are large enough to be read, and only they scroll: one per line, or two when it is held horizontally */
const verticalPhone = '@media (max-aspect-ratio: 1/1) and (max-width: 600px)'
const horizontalPhone = '@media (orientation: landscape) and (max-height: 500px)'
const phone = `${verticalPhone}, ${horizontalPhone.replace('@media ', '')}`

/** Three cards wide, two cards high, or the opposite on a vertical screen: 1em is 1 cm of the printed cards */
const dialogCss = css`
  && {
    --screw: 0.8em;
    --screw-gap: 0.3em;
    --key: 1.7em;

    padding: 0.8em 1.4em 1.3em;
    border-radius: 0.6em;
    overflow-y: auto;
  }

  font-size: min(2.8vw, 4.3vh);

  @media (max-aspect-ratio: 1/1) {
    font-size: min(4.5vw, 3.5vh);
  }

  ${phone} {
    && {
      display: flex;
      flex-direction: column;
      padding: 0.8em 0 calc(1em + env(safe-area-inset-bottom));
      overflow: hidden;
    }
  }
`

const titleCss = css`
  ${plaqueCss};
  align-self: center;
  max-width: calc(100% - 5em);
  margin: 0 0 0.7em;
  font-size: 1.2em;

  ${phone} {
    flex: none;
    margin-bottom: 0.5em;
  }
`

const listCss = css`
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;

  ${phone} {
    flex: 1 1 auto;
  }
`

/** The last visible cards fade out: the list goes on */
const fadeCss = css`
  mask-image: linear-gradient(${white} calc(100% - 2em), transparent);
`

const moreCss = css`
  ${blueKeyCss};
  ${keyRimCss};
  position: absolute;
  bottom: 0;
  left: 50%;
  display: flex;
  align-items: center;
  gap: 0.5em;
  padding: 0.35em 0.9em;
  border-radius: 2em;
  color: ${white};
  font-size: 0.9em;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  transform: translateX(-50%);

  /* A finger needs 44px */
  &::before {
    content: '';
    position: absolute;
    inset: -0.5em 0;
  }
`

const gridCss = css`
  display: grid;
  justify-content: center;
  grid-template-columns: repeat(3, ${abilityCardSize.width}em);
  gap: 0.7em;

  @media (max-aspect-ratio: 1/1) {
    grid-template-columns: repeat(2, ${abilityCardSize.width}em);
  }

  ${phone} {
    flex: 1 1 auto;
    gap: 0.4em;
    min-height: 0;
    padding: 0.4em 0.6em;
    overflow: hidden auto;
    overscroll-behavior: contain;
  }

  ${verticalPhone} {
    grid-template-columns: ${abilityCardSize.width}em;
    font-size: 10vw;
  }

  ${horizontalPhone} {
    grid-template-columns: repeat(2, ${abilityCardSize.width}em);
    font-size: min(4.6vw, 7.8vh, 36px);
  }
`

const cardCss = css`
  position: relative;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0.55em;
  background: none;
  box-shadow: 0 0 0 0.05em ${inkShade(0.25)};
  color: inherit;
  font-size: 1em;
  font-weight: inherit;
  transition:
    box-shadow 0.15s,
    transform 0.15s;

  &:hover,
  &:active {
    background: none;
  }

  /* The card comes off the metal under the mouse: a finger has no hover, it would stay on the last card touched */
  @media (hover: hover) {
    &:hover:enabled {
      z-index: 1;
      box-shadow:
        0 0 0 0.2em var(--ring, ${blue}),
        0 0.5em 0.9em 0.1em ${inkShade(0.6)};
      transform: translateY(-0.15em) scale(1.04);
    }

    &:active:enabled {
      transform: scale(1);
    }
  }

  &:focus-visible {
    outline: 0.14em solid ${blue};
    outline-offset: 0.1em;
  }

  &:disabled {
    background: none;
    box-shadow: none;
    color: inherit;
    opacity: 0.45;
  }
`

const chosenCss = css`
  --ring: ${green};

  &,
  &:hover,
  &:active {
    box-shadow: 0 0 0 0.2em ${green};
  }
`

const badgeCss = css`
  position: absolute;
  top: -0.35em;
  right: -0.35em;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.3em;
  height: 1.3em;
  border-radius: 50%;
  background: ${greenDeep};
  color: ${white};

  > svg {
    font-size: 0.75em;
  }

  ${phone} {
    top: -0.3em;
    right: -0.3em;
    width: 1em;
    height: 1em;
  }
`

const footerCss = css`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1em;
  margin-top: 0.7em;

  > span {
    font-size: 0.85em;
    font-weight: 700;
  }

  ${phone} {
    flex: none;
    padding: 0 1.4em;
  }

  ${verticalPhone} {
    flex-direction: column;
    align-items: stretch;
    gap: 0.5em;
    text-align: center;
  }
`

/** The chosen card may be out of sight on a phone */
const namesCss = css`
  display: none;

  ${phone} {
    display: block;
    font-size: 1.15em;
  }
`

const confirmCss = css`
  ${touchAreaCss};
  flex: none;
  margin: 0;
  font-size: 0.85em;
  white-space: nowrap;

  ${verticalPhone} {
    padding-block: 0.6em;
    font-size: 1em;
  }
`
