import { FC } from 'react'
import { Module } from '@gamepark/sky-team/material/Module'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { Defeat, Goal, HelpSheet, Now, Rules, Victory } from './HelpSheet'
import { HelpText } from './HelpText'
import { FlightAltitude, FlightApproach } from './FlightTracks'
import { hasTurns, hasWeather } from './flightRules'
import { PlanesLeft, PlanesVictory } from './PlanesLeft'
import { RunwayText } from './RunwayText'
import { useFlight } from './useFlight'

/** Without the picture when the page comes from the window that already shows the tracks */
type TrackRulesProps = { hasPicture?: boolean }

export const ApproachRules: FC<TrackRulesProps> = ({ hasPicture = true }) => {
  const flight = useFlight()
  return (
    <HelpSheet title={<HelpText k="approach.title" en="Approach track" />} picture={hasPicture && <FlightApproach flight={flight} />}>
      <Goal>
        <RunwayText
          k="approach.goal"
          en="The way to the airport, and the airplanes that block it."
          penguins="The way to the airport, and the penguins that block it."
        />
      </Goal>
      <Rules>
        <li>
          <HelpText k="approach.position" en="The framed space is the current position of the plane. The airport is at the top." />
        </li>
        <li>
          <HelpText k="approach.frame" en="The frame goes up when the plane advances, thanks to the <engines>engines</engines>." />
        </li>
        <li>
          <RunwayText
            k="approach.planes"
            en="The airplanes on the spaces are the traffic. The <radio>radio</radio> removes them."
            penguins="The penguins on the spaces are the traffic. The <radio>radio</radio> removes them."
          />
        </li>
        {flight.hasTraffic && (
          <li>
            <RunwayText
              k="approach.traffic"
              en="The black dice on some spaces add airplanes: <traffic>traffic</traffic>."
              penguins="The black dice on some spaces add penguins: <traffic>traffic</traffic>."
            />
          </li>
        )}
        {hasTurns(flight.scenario) && (
          <li>
            <HelpText k="approach.turns" en="Some spaces can only be left with the right tilt: <turns>turns</turns>." />
          </li>
        )}
        <li>
          <HelpText k="approach.scenario" en="The airport and the modules: <scenario>rules of the flight</scenario>" />
        </li>
      </Rules>
      <Now>
        <p>
          {flight.isAtAirport ? (
            <HelpText k="approach.now.airport" en="The plane is at the airport: it must not advance any more." />
          ) : (
            <HelpText k="approach.now" en="Spaces to the airport: {count}" values={{ count: flight.airport - flight.position }} />
          )}
        </p>
        <p>
          <PlanesLeft flight={flight} />
        </p>
      </Now>
      <Defeat>
        <RunwayText
          k="approach.defeat"
          en="The plane leaves a space where an airplane remains, or goes past the airport."
          penguins="The plane leaves a space where a penguin remains, or goes past the airport."
        />
      </Defeat>
      <Victory>
        <PlanesVictory />
      </Victory>
    </HelpSheet>
  )
}

export const AltitudeRules: FC<TrackRulesProps> = ({ hasPicture = true }) => {
  const flight = useFlight()
  return (
    <HelpSheet title={<HelpText k="altitude.title" en="Altitude track" />} picture={hasPicture && <FlightAltitude flight={flight} />}>
      <Goal>
        <HelpText k="altitude.goal" en="The countdown of the flight. The plane must be at the airport when the last space is reached." />
      </Goal>
      <Rules>
        <li>
          <HelpText k="altitude.round" en="Each space is a round. Whatever happens, the plane goes down 1,000 feet at the end of each round." />
        </li>
        <li>
          <HelpText k="altitude.first" en="The arrow of the space, blue or orange, tells who places the first die." />
        </li>
        <li>
          <HelpText k="altitude.reroll" en="A <reroll>reroll token</reroll> on the current space joins the reserve at the start of the round." />
        </li>
        {hasWeather(flight) && (
          <li>
            <HelpText k="altitude.weather" en="Some spaces have symbols: <weather>turbulence and bad visibility</weather>." />
          </li>
        )}
        {flight.hasModule(Module.Start5000) && (
          <li>
            <HelpText k="start5000" en="The flight starts at 5,000 feet: one round less, and no reroll token at the start." />
          </li>
        )}
      </Rules>
      <Now>
        <p>
          <HelpText k="altitude.now" en="Round {round} of {rounds}" values={{ round: flight.round, rounds: flight.rounds }} />
        </p>
        <p>
          {flight.firstPlayer === PlayerRole.Pilot ? (
            <HelpText k="altitude.now.pilot" en="The pilot places the first die." />
          ) : (
            <HelpText k="altitude.now.copilot" en="The copilot places the first die." />
          )}
        </p>
      </Now>
      <Defeat>
        <HelpText k="altitude.defeat" en="The plane reaches the last space before it is at the airport: it crashes." />
      </Defeat>
    </HelpSheet>
  )
}
