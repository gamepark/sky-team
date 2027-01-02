import { css } from '@emotion/react'
import { RulesDialog, ThemeButton, usePlayerId, useRules } from '@gamepark/react-game'
import { RuleId } from '@gamepark/sky-team/rules/RuleId'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { FC, ReactNode, useState } from 'react'
import { Trans } from 'react-i18next'
import { ScenarioHelp } from '../help/ScenarioHelps'
import { useFlight } from '../help/useFlight'
import { touchAreaCss } from '../theme/buttons'

/** Before the first dice, the story of the flight and its extra rules. What the player has to choose waits until they close it. */
export const FlightIntro: FC<{ children: ReactNode }> = ({ children }) => {
  const rules = useRules<SkyTeamRules>()!
  const player = usePlayerId()
  const { altitude, firstAltitude } = useFlight()
  const ruleId = rules.game.rule?.id
  const isBeforeFlight = ruleId === RuleId.ChooseAbilities || (ruleId === RuleId.Briefing && altitude === firstAltitude)
  // Once the flight has begun, it never opens: the scenario button shows the same page
  const [isClosed, setClosed] = useState(false)
  const isOpen = !isClosed && isBeforeFlight && player !== undefined && !rules.game.tutorial
  const close = () => setClosed(true)
  return (
    <>
      {/* A click beside the window does not close it: it opens under the finger of an impatient player, who would never see it */}
      <RulesDialog open={isOpen} close={close} onBackdropClick={stayOpen}>
        <div css={contentCss}>
          <ScenarioHelp />
          <ThemeButton onClick={close} css={buttonCss}>
            <Trans i18nKey="intro.start" defaults="Prepare the flight" />
          </ThemeButton>
        </div>
      </RulesDialog>
      {!isOpen && children}
    </>
  )
}

const stayOpen = () => {}

/** Only the page scrolls: the button stays in sight, on the metal */
const contentCss = css`
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  min-height: 0;
  font-size: calc(2.4em * var(--gp-scale));
`

const buttonCss = css`
  ${touchAreaCss};
  flex: none;
  align-self: center;
  margin: 0.7em 0 0.1em;
  padding: 0.45em 1.2em;
  font-size: 1.15em;
`
