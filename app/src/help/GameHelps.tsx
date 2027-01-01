import { css } from '@emotion/react'
import { PlayMoveButton, useLegalMove } from '@gamepark/react-game'
import { isDeleteItemType } from '@gamepark/rules-api'
import { PanelAction } from '@gamepark/sky-team/material/DiceSpace'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { Module } from '@gamepark/sky-team/material/Module'
import { FC } from 'react'
import { Trans } from 'react-i18next'
import RerollToken from '../images/tokens/RerollToken.jpg'
import { panelSize } from '../locators/TableLayout'
import { Attention, Check, Defeat, Goal, HelpSheet, Now, Rules } from './HelpSheet'
import { HelpText } from './HelpText'
import { Instrument } from './Instrument'
import { tokenCss } from './token.css'
import { FlightRules } from './ScenarioRules'
import { RunwayText } from './RunwayText'
import { useFlight } from './useFlight'

const wholePanel = { x: 0, y: 0, ...panelSize }

/** The conditions of the landing, checked on the table as it is now */
const LandingChecks = () => {
  const flight = useFlight()
  return (
    <Rules>
      <Check done={flight.isAtAirport}>
        <HelpText k="landing.airport" en="The plane is at the airport on the <approach>approach track</approach>" />
      </Check>
      <Check done={!flight.planes.length}>
        <RunwayText k="landing.planes" en="No airplane is left: <radio>radio</radio>" penguins="No penguin is left: <radio>radio</radio>" />
      </Check>
      {!flight.hasModule(Module.BellyLanding) && (
        <Check done={flight.isEveryDeployed(PanelAction.LandingGear)}>
          <HelpText k="landing.gear" en="The 3 lights of the <gear>landing gear</gear> are green" />
        </Check>
      )}
      <Check done={flight.isEveryDeployed(PanelAction.Flaps)}>
        <HelpText k="landing.flaps" en="The 4 lights of the <flaps>flaps</flaps> are green" />
      </Check>
      <Check done={flight.tilt === 0}>
        <HelpText k="landing.axis" en="The plane is level: <axis>axis</axis>" />
      </Check>
      {flight.hasModule(Module.Intern) && (
        <Check done={flight.isInternTrained}>
          <HelpText k="landing.intern" en="All the tokens of the <intern>intern</intern> are used" />
        </Check>
      )}
      {flight.hasModule(Module.IceBrakes) && (
        <Check done={flight.areIceBrakesDeployed}>
          <HelpText k="landing.icebrakes" en="The 4 steps of the <icebrakes>ice brakes</icebrakes> are done" />
        </Check>
      )}
    </Rules>
  )
}

export const OverviewHelp = () => (
  <HelpSheet title={<HelpText k="overview.title" en="Control panel" />} picture={<Instrument flight={useFlight()} area={wholePanel} scale={0.8} />}>
    <p>
      <HelpText
        k="overview.aim"
        en="The pilot and the copilot land the plane together in {rounds} rounds, by placing their <dice>dice</dice> here."
        values={{ rounds: useFlight().rounds }}
      />
    </p>
    <Rules>
      <li>
        <HelpText k="overview.mandatory" en="Mandatory every round, for both players: <axis>axis</axis> and <engines>engines</engines>" />
      </li>
      <li>
        <HelpText k="overview.pilot" en="Pilot: <gear>landing gear</gear> and <brakes>brakes</brakes>" />
      </li>
      <li>
        <HelpText k="overview.copilot" en="Copilot: <flaps>flaps</flaps>" />
      </li>
      <li>
        <HelpText k="overview.both" en="Both: <radio>radio</radio> and <coffee>concentration</coffee>" />
      </li>
      <li>
        <HelpText
          k="overview.tracks"
          en="Around the panel: <approach>approach track</approach>, <altitude>altitude track</altitude> and <reroll>rerolls</reroll>"
        />
      </li>
    </Rules>
    <FlightRules isShort />
    <Now>
      <HelpText k="overview.landing" en="Conditions of the <landing>landing</landing>" />
      <LandingChecks />
    </Now>
  </HelpSheet>
)

export const LandingHelp = () => {
  const flight = useFlight()
  return (
    <HelpSheet
      title={<HelpText k="landing.title" en="Last round: the landing" />}
      picture={<Instrument flight={flight} area={{ x: 2.9, y: 3, width: 11.7, height: 18.3 }} scale={0.95} />}
    >
      <Attention>
        <HelpText
          k="landing.speed"
          en="In this round, the speed is no longer compared to the blue and orange markers but to the <brakes>brakes</brakes>: it must be lower than the red marker as soon as the second engine die is placed."
        />
      </Attention>
      <p css={{ marginTop: '0.6em' }}>
        <HelpText k="landing.win" en="At the end of the round, the game is won if:" />
      </p>
      <LandingChecks />
      <Defeat>
        <HelpText k="landing.defeat" en="A single condition is missing: the game is lost." />
      </Defeat>
    </HelpSheet>
  )
}

export const DiceHelp = () => {
  const flight = useFlight()
  const isGliding = flight.hasModule(Module.Gliding)
  return (
    <HelpSheet title={<HelpText k="dice.title" en="Placing the dice" />} picture={<Instrument flight={flight} area={wholePanel} scale={0.8} />}>
      <Goal>
        <HelpText k="dice.goal" en="Each die placed on the control panel makes one action of the flight: it takes effect at once." />
      </Goal>
      <Rules>
        <li>
          <HelpText k="dice.turn" en="Each player in turn places one die on a free space of their color, or a two-colored one." />
        </li>
        <li>
          {isGliding ? (
            <HelpText k="gliding.dice" en="Each player rolls 4 dice but only places 3 of them. Only the <axis>axis</axis> is mandatory." />
          ) : (
            <HelpText
              k="dice.mandatory"
              en="Each player uses two of their dice for the <axis>axis</axis> and the <engines>engines</engines>. The others go wherever they want."
            />
          )}
        </li>
        <li>
          <HelpText k="dice.value" en="When a space shows values, the die must have one of them. A <coffee>coffee</coffee> can change its value." />
        </li>
        <li>
          <HelpText k="dice.reroll" en="At any time, a <reroll>reroll token</reroll> lets both players roll again." />
        </li>
      </Rules>
      <Attention>
        <HelpText k="dice.silence" en="The values stay secret and the players stay silent until the end of the round." />
      </Attention>
      <Defeat>
        {isGliding ? (
          <HelpText k="dice.defeat.gliding" en="At the end of a round, each player must have one die on the <axis>axis</axis>. Otherwise the game is lost." />
        ) : (
          <HelpText
            k="dice.defeat"
            en="At the end of a round, each player must have one die on the <axis>axis</axis> and one on the <engines>engines</engines>. Otherwise the game is lost."
          />
        )}
      </Defeat>
    </HelpSheet>
  )
}

export const BriefingHelp = () => (
  <HelpSheet title={<HelpText k="briefing.title" en="Briefing" />} picture={<Instrument flight={useFlight()} area={wholePanel} scale={0.8} />}>
    <Rules>
      <li>
        <RunwayText
          k="briefing.talk"
          en="Before the dice are rolled, the players talk about their strategy: advance or stay, which airplane to remove…"
          penguins="Before the dice are rolled, the players talk about their strategy: advance or stay, which penguin to remove…"
        />
      </li>
      <li>
        <HelpText k="briefing.dice" en="Talking about the dice to come is not allowed: “if you roll a 6, place it here” is forbidden." />
      </li>
      <li>
        <HelpText k="briefing.silence" en="Once both players are ready, the <dice>dice</dice> are rolled and silence begins." />
      </li>
    </Rules>
    <FlightRules />
    <Now>
      <HelpText k="overview.landing" en="Conditions of the <landing>landing</landing>" />
      <LandingChecks />
    </Now>
  </HelpSheet>
)

export const RerollHelp: FC<{ close?: () => void }> = ({ close }) => {
  const flight = useFlight()
  const reroll = useLegalMove(isDeleteItemType(MaterialType.RerollToken))
  return (
    <HelpSheet title={<HelpText k="reroll.token" en="Reroll token" />} picture={<img src={RerollToken} alt="" css={[tokenCss, { borderRadius: '50%' }]} />}>
      <Goal>
        <HelpText k="reroll.goal" en="It lets both players roll dice again during a round." />
      </Goal>
      <Rules>
        <li>
          <HelpText k="reroll.when" en="Either player can spend a reroll token at any time while the dice are being placed." />
        </li>
        <li>
          <HelpText k="reroll.effect" en="Both players then choose which of their remaining dice they roll again: none, some or all." />
        </li>
        <li>
          <HelpText k="reroll.gain" en="The tokens come from the <altitude>altitude track</altitude>." />
        </li>
      </Rules>
      <Now>
        <HelpText k="reroll.now" en="Rerolls available: {count}" values={{ count: flight.rerollTokens.getQuantity() }} />
      </Now>
      {reroll && (
        <PlayMoveButton move={reroll} onPlay={close} css={rerollCss}>
          <Trans i18nKey="reroll.spend" defaults="Spend the token" />
        </PlayMoveButton>
      )}
    </HelpSheet>
  )
}

const rerollCss = css`
  align-self: center;
  margin: 0.2em 0 0.7em;
  padding: 0.5em 1.1em;
`
