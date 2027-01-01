import { css } from '@emotion/react'
import { getEnumValues } from '@gamepark/rules-api'
import { Ability } from '@gamepark/sky-team/material/Ability'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FC } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { AbilityFace } from '../material/AbilityFace'
import { abilityImages, abilityTexts } from '../material/abilityTexts'
import { abilityCardSize } from '../locators/ModuleLayout'
import { Attention, HelpSheet, Now, Rules } from './HelpSheet'
import { HelpText, TopicLink } from './HelpText'
import { abilityTopic } from './HelpTopic'
import { useFlight } from './useFlight'
import { nightShade } from '../theme/colors'

export const AbilitiesHelp = () => {
  const flight = useFlight()
  return (
    <HelpSheet title={<HelpText k="abilities.title" en="Abilities" />}>
      <Rules>
        <li>
          <HelpText
            k="abilities.choose"
            en="Before the flight, the players choose together as many abilities as the scenario allows: {count}."
            values={{ count: flight.scenario.abilities }}
          />
        </li>
        <li>
          <HelpText k="abilities.effect" en="Both players use them during the whole game." />
        </li>
      </Rules>
      <ul css={listCss}>
        {getEnumValues(Ability).map((ability) => (
          <li key={ability}>
            <TopicLink topic={abilityTopic(ability)}>
              <Trans i18nKey={`ability.${ability}`} defaults={abilityTexts[ability].name} />
            </TopicLink>
          </li>
        ))}
      </ul>
    </HelpSheet>
  )
}

/** What the text of the card does not say */
const Details: Record<Ability, FC> = {
  [Ability.Anticipation]: () => (
    <HelpText
      k="ability.anticipation"
      en="To use it: select a die, then its reroll button. It is possible once per round, before the first die of the round."
    />
  ),
  [Ability.Adaptation]: () => (
    <HelpText
      k="ability.adaptation"
      en="To use it: select a die, then its turn button. It is possible at any time while the dice are being placed. The 1 becomes a 6, the 2 a 5, the 3 a 4, and the other way round."
    />
  ),
  [Ability.Mastery]: () => <HelpText k="ability.mastery" en="The game has 2 reroll tokens: a token still on the altitude track is not available." />,
  [Ability.Synchronization]: () => (
    <HelpText k="ability.synchronization" en="The die can be modified with <coffee>coffee</coffee>. The restrictions of value still apply." />
  ),
  [Ability.WorkingTogether]: () => <HelpText k="ability.together" en="To use it: select a die, then its exchange button, or place it on the card." />,
  [Ability.Control]: () => <HelpText k="ability.control" en="The reserve holds 3 <coffee>coffees</coffee> at most." />
}

export const AbilityHelp: FC<{ ability: Ability }> = ({ ability }) => {
  const Detail = Details[ability]
  const flight = useFlight()
  const isUsed = flight.isUsed(ability)
  const { t } = useTranslation()
  const adapted = ability === Ability.Adaptation ? [PlayerRole.Pilot, PlayerRole.Copilot].filter((role) => flight.hasAdapted(role)) : []
  return (
    <HelpSheet
      title={<Trans i18nKey={`ability.${ability}`} defaults={abilityTexts[ability].name} />}
      picture={
        <div css={cardCss} style={{ backgroundImage: `url(${abilityImages[ability]})` }}>
          <AbilityFace ability={ability} />
        </div>
      }
    >
      <p>
        <Trans i18nKey={`ability.${ability}.text`} defaults={abilityTexts[ability].text} />
      </p>
      <Attention>
        <Detail />
      </Attention>
      {isUsed && (
        <Now>
          <HelpText k="ability.used" en="Already used during this round." />
        </Now>
      )}
      {adapted.length > 0 && (
        <Now>
          <HelpText k="ability.used.by" en="Already used by: {names}." values={{ names: adapted.map((role) => t(`role.${role}`, PlayerRole[role])).join(', ') }} />
        </Now>
      )}
    </HelpSheet>
  )
}

const cardCss = css`
  position: relative;
  width: ${abilityCardSize.width}em;
  height: ${abilityCardSize.height}em;
  border-radius: 0.55em;
  background-size: 100% 100%;
  box-shadow: 0 0.1em 0.4em ${nightShade(0.5)};
  font-size: 1.5em;
`

const listCss = css`
  margin: 0;
  padding: 0;
  list-style: none;

  > li {
    margin-bottom: 0.35em;
  }
`
