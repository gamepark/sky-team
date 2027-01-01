import { css } from '@emotion/react'
import { faCheck } from '@fortawesome/free-solid-svg-icons/faCheck'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { MaterialComponent, PlayMoveButton, RulesDialog, useLegalMove, useLegalMoves } from '@gamepark/react-game'
import { CustomMove, getEnumValues, isCustomMoveType, isEndPlayerTurn } from '@gamepark/rules-api'
import { Ability } from '@gamepark/sky-team/material/Ability'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { CustomMoveType } from '@gamepark/sky-team/rules/CustomMoveType'
import { FC } from 'react'
import { Trans } from 'react-i18next'
import { abilityCardSize } from '../locators/ModuleLayout'
import { useFlight } from '../help/useFlight'
import { blue, green, greenDeep, inkShade, white } from '../theme/colors'
import { plaqueCss } from '../theme/plaque'

type Props = { open: boolean; close: () => void }

/** The six cards side by side: a click on a card chooses it, or puts it back */
export const ChooseAbilitiesDialog: FC<Props> = ({ open, close }) => {
  const flight = useFlight()
  const total = flight.scenario.abilities
  const chosen = flight.chosenAbilities
  const count = chosen.length
  const moves = useLegalMoves<CustomMove>(
    (move) => isCustomMoveType(CustomMoveType.ChooseAbility)(move) || isCustomMoveType(CustomMoveType.RemoveAbility)(move)
  )
  const ready = useLegalMove(isEndPlayerTurn)
  return (
    <RulesDialog open={open} close={close} css={dialogCss}>
      <h2 css={titleCss}>
        <Trans i18nKey="abilities.title" defaults="Abilities of the flight" />
      </h2>
      <div css={gridCss}>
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
      <div css={footerCss}>
        <span>
          <Trans i18nKey="abilities.count" defaults="{count} of {total} chosen, together with your teammate" count={count} values={{ count, total }} />
        </span>
        <PlayMoveButton move={ready} css={confirmCss}>
          <Trans i18nKey="abilities.agree" defaults="I agree" />
        </PlayMoveButton>
      </div>
    </RulesDialog>
  )
}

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

`

const titleCss = css`
  ${plaqueCss};
  align-self: center;
  max-width: calc(100% - 5em);
  margin: 0 0 0.7em;
  font-size: 1.2em;
`

const gridCss = css`
  display: grid;
  grid-template-columns: repeat(3, ${abilityCardSize.width}em);
  gap: 0.7em;

  @media (max-aspect-ratio: 1/1) {
    grid-template-columns: repeat(2, ${abilityCardSize.width}em);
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
  transition: box-shadow 0.15s;

  &:hover,
  &:active {
    background: none;
  }

  &:hover {
    box-shadow: 0 0 0 0.14em ${blue};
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
`

const footerCss = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1em;
  margin-top: 0.7em;

  > span {
    font-size: 0.85em;
    font-weight: 700;
  }
`

const confirmCss = css`
  margin: 0;
  font-size: 0.85em;
`
