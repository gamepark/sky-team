import { css } from '@emotion/react'
import { Airport, airportNames } from '@gamepark/sky-team/material/Airport'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { internTokens, realTime, trafficDie } from '@gamepark/sky-team/material/constants'
import { Scenario } from '@gamepark/sky-team/material/Scenario'
import { Module } from '@gamepark/sky-team/material/Module'
import { DieView } from '../dice/DieView'
import { Attention, Defeat, Goal, HelpSheet, Now, Rules, Victory } from './HelpSheet'
import { formatWind } from './formatWind'
import { FlightAltitude, FlightApproach } from './FlightTracks'
import { HelpText } from './HelpText'
import { AlarmsPicture, InternPicture, KerosenePicture, WindPicture } from './ModulePictures'
import { Instrument } from './Instrument'
import { getAirportImage } from '../intro/airportImage'
import { ScenarioStory } from '../intro/ScenarioStory'
import { DifficultyLabel, FlightRules } from './ScenarioRules'
import { RunwayText } from './RunwayText'
import { useFlight } from './useFlight'

export const ScenarioHelp = () => {
  const flight = useFlight()
  const { airport, difficulty } = flight.scenario
  const scenario = flight.approachTrack.getItem<Scenario>()!.id
  return (
    <HelpSheet
      title={
        <>
          {Airport[airport]} {airportNames[airport]}
        </>
      }
      picture={<img src={getAirportImage(scenario)} css={flightPictureCss} alt="" />}
    >
      <ScenarioStory scenario={scenario} />
      <DifficultyLabel difficulty={difficulty} />
      <FlightRules />
    </HelpSheet>
  )
}

export const TrafficHelp = () => {
  const flight = useFlight()
  const { traffic = 0 } = flight.approachSpace
  const die = flight.material(MaterialType.Die).id(trafficDie).getIndexes()[0]
  return (
    <HelpSheet title={<HelpText k="traffic.title" en="Traffic" />} picture={die !== undefined && <DieView index={die} />}>
      <Goal>
        <RunwayText
          k="traffic.goal"
          en="The black die adds new airplanes on the approach track."
          penguins="The black die adds new penguins on the approach track."
        />
      </Goal>
      <Rules>
        <li>
          <HelpText k="traffic.roll" en="At the start of a round, the traffic die is rolled once for each black die printed on the current space." />
        </li>
        <li>
          <RunwayText
            k="traffic.add"
            en="Each roll adds one airplane at this distance: a 1 is the current space, a 2 the next one, and so on."
            penguins="Each roll adds one penguin at this distance: a 1 is the current space, a 2 the next one, and so on."
          />
        </li>
        <li>
          <RunwayText
            k="traffic.beyond"
            en="Beyond the airport, the airplane is added at the airport. With 12 airplanes on the track, no more are added."
            penguins="Beyond the airport, the penguin is added at the airport. With 12 penguins on the track, no more are added."
          />
        </li>
        <li>
          <HelpText k="traffic.stay" en="If the plane stays on its space, the die is rolled again the next round. The spaces it crossed do not count." />
        </li>
      </Rules>
      <Now>
        <HelpText k="traffic.now" en="Rolls on the current space: {count}" values={{ count: traffic }} />
      </Now>
    </HelpSheet>
  )
}

export const TurnsHelp = () => {
  const flight = useFlight()
  const { turn } = flight.approachSpace
  return (
    <HelpSheet
      title={<HelpText k="turns.title" en="Turns" />}
      picture={
        <>
          <Instrument flight={flight} area={{ x: 5.4, y: 3.6, width: 6.7, height: 6.7 }} scale={1.1} />
          <FlightApproach flight={flight} scale={0.7} />
        </>
      }
    >
      <Goal>
        <HelpText k="turns.goal" en="The route turns: the plane needs the right tilt to leave these spaces." />
      </Goal>
      <Rules>
        <li>
          <HelpText
            k="turns.leave"
            en="When the plane leaves a space with a turn, its <axis>axis</axis> must be in one of the positions printed on the space."
          />
        </li>
        <li>
          <HelpText k="turns.two" en="If it advances 2 spaces, this applies to both spaces it leaves." />
        </li>
        <li>
          <HelpText k="turns.stay" en="If it does not advance, its tilt does not matter." />
        </li>
      </Rules>
      <Now>
        {!turn ? (
          <HelpText k="turns.now.none" en="No turn on the current space." />
        ) : turn.includes(flight.tilt) ? (
          <HelpText k="turns.now.ok" en="The plane has the right tilt to leave the current space." />
        ) : (
          <HelpText k="turns.now.ko" en="The plane does not have the right tilt to leave the current space." />
        )}
      </Now>
      <Defeat>
        <HelpText k="turns.defeat" en="The plane leaves the space with another tilt: the game is lost at once." />
      </Defeat>
    </HelpSheet>
  )
}

export const KeroseneHelp = () => {
  const flight = useFlight()
  const isLeaking = flight.hasModule(Module.KeroseneLeak)
  return (
    <HelpSheet
      title={isLeaking ? <HelpText k="leak.title" en="Kerosene leak" /> : <HelpText k="kerosene.title" en="Kerosene" />}
      picture={flight.hasKerosene && <KerosenePicture flight={flight} />}
    >
      <Goal>
        {isLeaking ? (
          <HelpText k="leak.goal" en="The fuel of the plane leaks, faster when the two engine dice are far apart. It must last until the landing." />
        ) : (
          <HelpText k="kerosene.goal" en="The fuel of the plane, used every round. It must last until the landing." />
        )}
      </Goal>
      {isLeaking ? (
        <Rules>
          <li>
            <HelpText
              k="leak.loss"
              en="As soon as both <engines>engine</engines> dice are placed, the kerosene goes down by the difference between them, plus 1."
            />
          </li>
          <li>
            <HelpText k="leak.example" en="For instance, with a 6 and a 3: 6 − 3 + 1 = 4 units." />
          </li>
          <li>
            <HelpText k="leak.closed" en="No die can be placed on the kerosene space." />
          </li>
        </Rules>
      ) : (
        <Rules>
          <li>
            <HelpText k="kerosene.die" en="Either player can place a die there, of any value: the kerosene goes down by this value at once." />
          </li>
          <li>
            <HelpText k="kerosene.none" en="Without any die there at the end of the round, the kerosene goes down by 6." />
          </li>
        </Rules>
      )}
      <Now>
        <HelpText k="kerosene.now" en="Kerosene left: {count}" values={{ count: Math.max(0, flight.kerosene) }} />
      </Now>
      <Defeat>
        <HelpText k="kerosene.defeat" en="The marker reaches the red cross, below 0: the game is lost at once, even in the last round." />
      </Defeat>
    </HelpSheet>
  )
}

export const InternHelp = () => {
  const flight = useFlight()
  return (
    <HelpSheet title={<HelpText k="intern.title" en="Intern" />} picture={<InternPicture flight={flight} />}>
      <Goal>
        <HelpText
          k="intern.goal"
          en="The intern learns the job: their {count} tokens are used as extra dice, and must all be used before the end of the flight."
          values={{ count: internTokens.length }}
        />
      </Goal>
      <Rules>
        <li>
          <HelpText k="intern.die" en="Each player can place one die per round on the space of their color." />
        </li>
        <li>
          <HelpText
            k="intern.token"
            en="This gives the first token on their side: it is placed at once on one of their spaces, and counts as a die of this value."
          />
        </li>
        <li>
          <HelpText k="intern.value" en="The die must not have the same value as this token." />
        </li>
        <li>
          <HelpText k="intern.coffee" en="A token cannot be changed by a <coffee>coffee</coffee>, nor placed on concentration." />
        </li>
      </Rules>
      <Now>
        <HelpText k="intern.now" en="Tokens left: {count}" values={{ count: flight.internTokens.length }} />
      </Now>
      <Victory>
        <HelpText k="intern.victory" en="All the tokens must be used before the end of the last round." />
      </Victory>
    </HelpSheet>
  )
}

export const WindHelp = () => {
  const flight = useFlight()
  const { wind } = flight
  return (
    <HelpSheet
      title={flight.hasModule(Module.Headwind) ? <HelpText k="headwind.title" en="Headwind" /> : <HelpText k="wind.title" en="Wind" />}
      picture={flight.hasWind && <WindPicture flight={flight} />}
    >
      <Goal>
        <HelpText k="wind.goal" en="The wind speeds the plane up or slows it down, depending on its direction." />
      </Goal>
      <Rules>
        <li>
          <HelpText
            k="wind.speed"
            en="The number the small plane points at is added to the sum of the <engines>engine</engines> dice, in every round including the last one."
          />
        </li>
        <li>
          <HelpText
            k="wind.turn"
            en="Each time both <axis>axis</axis> dice are placed, the small plane turns by as many notches as the tilt of the axis, in the same direction."
          />
        </li>
        <li>
          <HelpText k="wind.still" en="It turns even when the axis has not moved during this round." />
        </li>
      </Rules>
      <Now>
        <HelpText k="wind.now" en="Wind: {wind}" values={{ wind: formatWind(wind) }} />
      </Now>
      <Attention>
        <HelpText k="wind.order" en="The order matters: the wind is the one of the moment when the second engine die is placed." />
      </Attention>
    </HelpSheet>
  )
}

export const IceBrakesHelp = () => {
  const flight = useFlight()
  return (
    <HelpSheet
      title={<HelpText k="icebrakes.title" en="Ice brakes" />}
      picture={<Instrument flight={flight} area={{ x: 2.9, y: 14.8, width: 11.7, height: 6.8 }} scale={1.15} />}
    >
      <Goal>
        <HelpText k="icebrakes.goal" en="They replace the brakes on an icy runway. The 4 steps are needed to land." />
      </Goal>
      <Rules>
        <li>
          <HelpText
            k="icebrakes.two"
            en="Each step takes 2 dice of the same value in the same round: one from the pilot above, one from either player below."
          />
        </li>
        <li>
          <HelpText k="icebrakes.order" en="The steps are done in order: 2, 3, 4, then 5. Several can be done in the same round." />
        </li>
        <li>
          <HelpText k="icebrakes.lost" en="A die alone on its step at the end of the round is lost." />
        </li>
      </Rules>
      <Now>
        <HelpText k="icebrakes.now" en="Steps done: {count} of 4" values={{ count: flight.brakesDeployed }} />
      </Now>
      <Victory>
        <p>
          <HelpText k="icebrakes.victory" en="All 4 steps must be done before the end of the last round." />
        </p>
        <p>
          <HelpText k="brakes.victory" en="In the last round, the speed of the <engines>engines</engines> must be lower than the red marker." />
        </p>
      </Victory>
    </HelpSheet>
  )
}

export const RealTimeHelp = () => (
  <HelpSheet title={<HelpText k="clock.title" en="Real time" />}>
    <Rules>
      <li>
        <HelpText k="clock.start" en="Each round lasts {count} seconds, from the moment the dice are rolled." values={{ count: realTime }} />
      </li>
      <li>
        <HelpText k="clock.end" en="When the time is over, the round ends at once: the dice that are not placed are ignored." />
      </li>
    </Rules>
    <Defeat>
      <HelpText k="clock.defeat" en="A die is missing on the <axis>axis</axis> or the <engines>engines</engines> when the time is over." />
    </Defeat>
  </HelpSheet>
)

export const AlarmsHelp = () => {
  const flight = useFlight()
  return (
    <HelpSheet title={<HelpText k="alarms.title" en="Alarms" />} picture={<AlarmsPicture flight={flight} />}>
      <Goal>
        <HelpText k="alarms.goal" en="A breakdown on the control panel: the action shown no longer works until the alarm is reset." />
      </Goal>
      <Rules>
        <li>
          <HelpText k="alarms.start" en="At the start of a round, one alarm goes off for each bell printed on the current space of the approach track." />
        </li>
        <li>
          <HelpText k="alarms.effect" en="The dice placed on the action shown by the token have no effect." />
        </li>
        <li>
          <HelpText
            k="alarms.reset"
            en="A die of the color and value printed on the token, placed on it, resets the alarm. The token leaves the game, and the die is spent for this round."
          />
        </li>
        <li>
          <HelpText k="alarms.coffee" en="During the concentration alarm, no <coffee>coffee</coffee> is gained, but the ones in reserve can be spent." />
        </li>
      </Rules>
      <Now>
        <HelpText k="alarms.now" en="Active alarms: {count}" values={{ count: flight.activeAlarms.length }} />
      </Now>
      <Attention>
        <HelpText k="alarms.land" en="Alarms do not prevent the plane from landing." />
      </Attention>
    </HelpSheet>
  )
}

export const WeatherHelp = () => {
  const flight = useFlight()
  const { turbulence, badVisibility } = flight.altitudeSpace
  return (
    <HelpSheet title={<HelpText k="weather.title" en="Turbulence and bad visibility" />} picture={<FlightAltitude flight={flight} />}>
      <Rules>
        <li>
          <HelpText k="weather.where" en="The symbols of the current space of the <altitude>altitude track</altitude> apply during the round." />
        </li>
        <li>
          <HelpText k="weather.turbulence" en="<b>Turbulence</b> (waves): each time a player places a die, their remaining dice are rolled again." />
        </li>
        <li>
          <HelpText
            k="weather.visibility"
            en="<b>Bad visibility</b> (crossed-out eye): each player only rolls 2 dice. Each die placed is replaced by one of the 2 others, rolled at that moment."
          />
        </li>
        <li>
          <HelpText k="weather.both" en="With both symbols, the 2 available dice are rolled each time." />
        </li>
      </Rules>
      <Now>
        {turbulence && (
          <p>
            <HelpText k="weather.now.turbulence" en="Turbulence during this round." />
          </p>
        )}
        {badVisibility && (
          <p>
            <HelpText k="weather.now.visibility" en="Bad visibility during this round." />
          </p>
        )}
        {!turbulence && !badVisibility && <HelpText k="weather.now.none" en="Calm weather during this round." />}
      </Now>
    </HelpSheet>
  )
}

const flightPictureCss = css`
  display: block;
  width: 20em;
  aspect-ratio: 500 / 222;
  border-radius: 0.3em;

  @media (max-aspect-ratio: 1/1) {
    width: 100%;
  }
`
