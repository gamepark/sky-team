import { css } from '@emotion/react'
import { getEnumValues } from '@gamepark/rules-api'
import { internTokens, realTime } from '@gamepark/sky-team/material/constants'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { Difficulty } from '@gamepark/sky-team/material/Scenario'
import { Module } from '@gamepark/sky-team/material/Module'
import { FC, ReactNode } from 'react'
import { Trans } from 'react-i18next'
import { difficultyBlack, green, orange, red } from '../theme/colors'
import { HelpTopic, moduleTopics } from './HelpTopic'
import { Now } from './HelpSheet'
import { HelpText, TopicLink } from './HelpText'
import { hasTurns, hasWeather } from './flightRules'
import { useFlight } from './useFlight'

const moduleNames: Record<Module, string> = {
  [Module.Kerosene]: 'Kerosene',
  [Module.KeroseneLeak]: 'Kerosene leak',
  [Module.Intern]: 'Intern',
  [Module.Wind]: 'Wind',
  [Module.Headwind]: 'Headwind',
  [Module.RealTime]: 'Real time',
  [Module.IceBrakes]: 'Ice brakes',
  [Module.Alarms]: 'Alarms',
  [Module.Start5000]: 'Altitude 5000',
  [Module.Gliding]: 'Engines out',
  [Module.BellyLanding]: 'Belly landing',
  [Module.StuckGear]: 'Damaged landing gear',
  [Module.TotalTrust]: 'Total trust'
}

const difficultyNames: Record<Difficulty, string> = {
  [Difficulty.Green]: 'Routine landing',
  [Difficulty.Yellow]: 'Exceptional conditions',
  [Difficulty.Red]: 'Elite pilots required',
  [Difficulty.Black]: 'Heroic landing'
}

const difficultyColors: Record<Difficulty, string> = {
  [Difficulty.Green]: green,
  [Difficulty.Yellow]: orange,
  [Difficulty.Red]: red,
  [Difficulty.Black]: difficultyBlack
}

export const DifficultyLabel: FC<{ difficulty: Difficulty }> = ({ difficulty }) => (
  <p css={{ order: -2 }}>
    <span css={dotCss} style={{ background: difficultyColors[difficulty] }} />
    <HelpText k="scenario.difficulty" en="Difficulty {level} of {max}:" values={{ level: difficulty, max: getEnumValues(Difficulty).length }} />{' '}
    <Trans i18nKey={`difficulty.${difficulty}`} defaults={difficultyNames[difficulty]} />
  </p>
)

/** In a few words, what each module changes in the flight */
const moduleSummaries: Record<Module, ReactNode> = {
  [Module.Kerosene]: <HelpText k="summary.kerosene" en="the flight uses some every round. Once it runs out, the game is lost." />,
  [Module.KeroseneLeak]: (
    <HelpText k="summary.leak" en="the further apart the two engine dice are, the more the flight loses. Once it runs out, the game is lost." />
  ),
  [Module.Intern]: (
    <HelpText k="summary.intern" en="the {count} tokens are used as extra dice, and all of them before the end." values={{ count: internTokens.length }} />
  ),
  [Module.Wind]: <HelpText k="summary.wind" en="it is added to the speed, and turns with the tilt of the plane." />,
  [Module.Headwind]: <HelpText k="summary.headwind" en="it slows the plane down at the start, then turns with its tilt." />,
  [Module.RealTime]: <HelpText k="summary.clock" en="each round lasts {count} seconds." values={{ count: realTime }} />,
  [Module.IceBrakes]: <HelpText k="summary.icebrakes" en="they replace the brakes. 4 steps to do, each with 2 identical dice." />,
  [Module.Alarms]: <HelpText k="summary.alarms" en="an action stops working until a die resets its alarm." />,
  [Module.Start5000]: <HelpText k="summary.start5000" en="the flight starts lower: one round less, and no reroll token at the start." />,
  [Module.Gliding]: (
    <HelpText
      k="summary.gliding"
      en="no die on the engines, the plane advances 1 space by itself at the end of each round. Each player places 3 of their 4 dice, and only the <axis>axis</axis> is mandatory."
    />
  ),
  [Module.BellyLanding]: <HelpText k="summary.belly" en="the landing gear does not come out. It takes no die, and is not needed to land." />,
  [Module.StuckGear]: (
    <HelpText
      k="summary.stuck"
      en="the <gear>landing gear</gear> does not move the blue marker of the speed gauge, and only the first of the <brakes>brakes</brakes> can be deployed."
    />
  ),
  [Module.TotalTrust]: <HelpText k="summary.trust" en="there is no briefing during the whole flight." />
}

type FlightRule = { name: ReactNode; summary: ReactNode; topic?: HelpTopic }

const getFlightRules = (flight: FlightHelper): FlightRule[] => {
  const { modules, abilities, approach, penguins } = flight.scenario
  const rules: FlightRule[] = []
  if (penguins) {
    rules.push({
      topic: HelpTopic.Plane,
      name: <Trans i18nKey="module.penguins" defaults="Penguins" />,
      summary: (
        <HelpText
          k="summary.penguins"
          en="in Antarctica, they replace the airplanes on the track. The <radio>radio</radio> drives them away in the same way."
        />
      )
    })
  }
  if (flight.hasTraffic) {
    rules.push({
      topic: HelpTopic.Traffic,
      name: <Trans i18nKey="module.traffic" defaults="Traffic" />,
      summary: penguins ? (
        <HelpText k="summary.traffic.penguins" en="the black die adds penguins on the track at the start of some rounds." />
      ) : (
        <HelpText k="summary.traffic" en="the black die adds airplanes on the track at the start of some rounds." />
      )
    })
  }
  if (hasTurns(flight.scenario)) {
    rules.push({
      topic: HelpTopic.Turns,
      name: <Trans i18nKey="module.turns" defaults="Turns" />,
      summary: <HelpText k="summary.turns" en="some spaces can only be left with the right tilt." />
    })
  }
  if (hasWeather(flight)) {
    rules.push({
      topic: HelpTopic.Weather,
      name: <Trans i18nKey="module.weather" defaults="Turbulence and bad visibility" />,
      summary: <HelpText k="summary.weather" en="in some rounds, the dice are rolled again after each placement, or only 2 are available at a time." />
    })
  }
  for (const module of modules) {
    const topic = moduleTopics[module]
    rules.push({
      topic: topic === HelpTopic.Scenario ? undefined : topic,
      name: <Trans i18nKey={`module.${module}`} defaults={moduleNames[module]} />,
      summary: moduleSummaries[module]
    })
  }
  if (!flight.hasModule(Module.TotalTrust) && approach.some(({ silence }) => silence)) {
    rules.push({
      name: <Trans i18nKey="module.13" defaults="Total trust" />,
      summary: <HelpText k="summary.silence" en="when a round ends on a space with the crossed-out speech symbol, the next one starts without any briefing." />
    })
  }
  if (abilities) {
    rules.push({
      topic: HelpTopic.Abilities,
      name: <Trans i18nKey="module.abilities" defaults="Abilities: {count}" count={abilities} values={{ count: abilities }} />,
      summary: <HelpText k="summary.abilities" en="cards chosen before the flight, which help the players." />
    })
  }
  return rules
}

/** What this flight adds to the rules of the game, each with its page. Only the names when the place is short. */
export const FlightRules: FC<{ isShort?: boolean }> = ({ isShort }) => {
  const rules = getFlightRules(useFlight())
  return (
    <Now title={<HelpText k="scenario.modules" en="Extra rules of this flight" />}>
      {!rules.length && <HelpText k="scenario.first" en="None: this is the first flight, with the basic rules." />}
      <ul css={[listCss, isShort && shortListCss]}>
        {rules.map(({ topic, name, summary }, index) => (
          <li key={index}>
            {topic !== undefined ? <TopicLink topic={topic}>{name}</TopicLink> : <strong>{name}</strong>}
            {!isShort && (
              <>
                {' – '}
                {summary}
              </>
            )}
          </li>
        ))}
      </ul>
    </Now>
  )
}

const dotCss = css`
  display: inline-block;
  width: 0.8em;
  height: 0.8em;
  margin-right: 0.45em;
  border-radius: 50%;
  vertical-align: -0.05em;
`

const listCss = css`
  margin: 0.2em 0 0;
  padding: 0;
  list-style: none;

  > li {
    margin-bottom: 0.25em;
  }
`

const shortListCss = css`
  display: flex;
  flex-wrap: wrap;
  column-gap: 1em;
`
