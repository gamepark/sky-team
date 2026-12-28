import { spinTilt } from '@gamepark/sky-team/material/constants'
import { DiceSpace, getActionSpaces, PanelAction } from '@gamepark/sky-team/material/DiceSpace'
import { Module } from '@gamepark/sky-team/material/Module'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { Attention, Defeat, Goal, HelpSheet, Now, Rules, Victory } from './HelpSheet'
import { HelpText } from './HelpText'
import { Instrument } from './Instrument'
import { hasTurns } from './flightRules'
import { SpeedTable } from './SpeedTable'
import { PlanesLeft, PlanesVictory } from './PlanesLeft'
import { RunwayText } from './RunwayText'
import { useFlight } from './useFlight'

const deployed = (flight: FlightHelper, action: PanelAction) => getActionSpaces(action).filter((space: DiceSpace) => flight.isDeployed(space)).length

export const AxisHelp = () => {
  const flight = useFlight()
  const count = Math.abs(flight.tilt)
  return (
    <HelpSheet
      title={<HelpText k="axis.title" en="Axis" />}
      mandatory
      picture={<Instrument flight={flight} area={{ x: 2.9, y: 3, width: 11.7, height: 7.4 }} scale={1.15} />}
    >
      <Goal>
        <HelpText k="axis.goal" en="The tilt of the plane. It must stay close to level during the whole flight." />
      </Goal>
      <Rules>
        <li>
          <HelpText k="mandatory" en="Mandatory: each player must place one die there every round." />
        </li>
        <li>
          <HelpText k="axis.compare" en="Once both dice are placed, their values are compared." />
        </li>
        <li>
          <HelpText k="axis.same" en="Same value: the tilt does not change." />
        </li>
        <li>
          <HelpText k="axis.tilt" en="Different values: the plane tilts towards the player with the highest die, one notch per point of difference." />
        </li>
        <li>
          <HelpText k="axis.kept" en="The tilt is kept from one round to the next." />
        </li>
        {hasTurns(flight.scenario) && (
          <li>
            <HelpText k="axis.turns" en="The tilt must follow the <turns>turns</turns> of the approach track." />
          </li>
        )}
        {flight.hasWind && (
          <li>
            <HelpText k="axis.wind" en="The tilt turns the <wind>wind</wind>." />
          </li>
        )}
      </Rules>
      <Now>
        {!count ? (
          <HelpText k="axis.now.level" en="The plane is level." />
        ) : flight.tilt < 0 ? (
          <HelpText k="axis.now.pilot" en="Tilt towards the pilot: {count}. Spin at {spin}." values={{ count, spin: spinTilt }} />
        ) : (
          <HelpText k="axis.now.copilot" en="Tilt towards the copilot: {count}. Spin at {spin}." values={{ count, spin: spinTilt }} />
        )}
      </Now>
      <Defeat>
        <HelpText k="axis.defeat" en="When the arrow reaches a red cross, the plane goes into a spin: the game is lost at once." />
      </Defeat>
      <Victory>
        <HelpText k="axis.victory" en="At the end of the last round, the plane must be level." />
      </Victory>
    </HelpSheet>
  )
}

export const EnginesHelp = () => {
  const flight = useFlight()
  return (
    <HelpSheet
      title={<HelpText k="engines.title" en="Engines" />}
      mandatory
      picture={<Instrument flight={flight} area={{ x: 2.9, y: 6.2, width: 11.7, height: 11.2 }} scale={1.05} />}
    >
      <Goal>
        <HelpText k="engines.goal" en="The speed of the plane: it decides whether the plane advances towards the airport, and how far." />
      </Goal>
      <Rules>
        <li>
          <HelpText k="mandatory" en="Mandatory: each player must place one die there every round." />
        </li>
        <li>
          <HelpText
            k="engines.sum"
            en="Once both dice are placed, they are added: this is the speed. The plane advances on the <approach>approach track</approach>."
          />
        </li>
        <li>
          <HelpText
            k="engines.markers"
            en="The blue and orange markers set the limits. The <gear>landing gear</gear> moves the blue one, the <flaps>flaps</flaps> move the orange one: a faster speed is then needed to advance."
          />
        </li>
        {flight.hasWind && (
          <li>
            <HelpText k="engines.wind" en="The <wind>wind</wind> is added to the speed." />
          </li>
        )}
        {flight.hasModule(Module.KeroseneLeak) && (
          <li>
            <HelpText k="engines.leak" en="The difference between the dice costs <kerosene>kerosene</kerosene>." />
          </li>
        )}
      </Rules>
      <Now>
        {flight.isLastRound ? (
          <HelpText
            k="engines.last.now"
            en="Last round: the speed is compared to the <brakes>brakes</brakes> only. Maximum speed now: {max}."
            values={{ max: flight.maxLandingSpeed }}
          />
        ) : (
          <SpeedTable
            low={flight.getAerodynamicsMarker(PlayerRole.Pilot).getItem()!.location.x!}
            high={flight.getAerodynamicsMarker(PlayerRole.Copilot).getItem()!.location.x!}
          />
        )}
      </Now>
      {!flight.isLastRound && (
        <Defeat>
          <RunwayText
            k="engines.defeat"
            en="Collision: the plane must advance while an airplane is still on the current space. Overshoot: it must advance while it is already at the airport."
            penguins="Collision: the plane must advance while a penguin is still on the current space. Overshoot: it must advance while it is already at the airport."
          />
        </Defeat>
      )}
      <Victory>
        <HelpText k="engines.victory" en="In the last round, the speed must be lower than the red marker of the <brakes>brakes</brakes>." />
      </Victory>
    </HelpSheet>
  )
}

export const RadioHelp = () => {
  const flight = useFlight()
  return (
    <HelpSheet
      title={<HelpText k="radio.title" en="Radio" />}
      picture={
        <>
          <Instrument flight={flight} area={{ x: 0.2, y: 0.4, width: 2.9, height: 5.2 }} scale={1.4} />
          <Instrument flight={flight} area={{ x: 14.6, y: 0.4, width: 2.9, height: 5.2 }} scale={1.4} />
        </>
      }
    >
      <Goal>
        <RunwayText
          k="radio.goal"
          en="The contact with the control tower: it moves the other airplanes out of the way."
          penguins="The contact with the control tower: it moves the penguins out of the way."
        />
      </Goal>
      <Rules>
        <li>
          <HelpText
            k="radio.distance"
            en="The value of the die is a distance on the <approach>approach track</approach>: 1 for the current space, 2 for the next one, and so on."
          />
        </li>
        <li>
          <RunwayText
            k="radio.one"
            en="Each die removes a single airplane, at once. Without an airplane at this distance, it has no effect."
            penguins="Each die removes a single penguin, at once. Without a penguin at this distance, it has no effect."
          />
        </li>
        <li>
          <HelpText k="radio.spaces" en="The pilot has one radio space, the copilot has two. Any value fits." />
        </li>
      </Rules>
      <Now>
        <PlanesLeft flight={flight} />
      </Now>
      <Victory>
        <PlanesVictory />
      </Victory>
    </HelpSheet>
  )
}

export const LandingGearHelp = () => {
  const flight = useFlight()
  return (
    <HelpSheet
      title={<HelpText k="gear.title" en="Landing gear" />}
      picture={<Instrument flight={flight} area={{ x: 0.1, y: 5.8, width: 2.9, height: 14.6 }} scale={1.05} />}
    >
      <Goal>
        <HelpText k="gear.goal" en="The wheels the plane lands on. All 3 parts are needed to land." />
      </Goal>
      <Rules>
        <li>
          <HelpText k="gear.who" en="For the pilot only, in any order. The die must show one of the two values printed." />
        </li>
        <li>
          <HelpText
            k="gear.effect"
            en="The light turns green and the blue marker of the <engines>speed gauge</engines> moves one space: a faster speed is needed to advance."
          />
        </li>
        <li>
          <HelpText k="green-again" en="A space whose light is already green can be played again, without any effect." />
        </li>
      </Rules>
      <Now>
        <HelpText k="gear.now" en="Landing gear deployed: {count} of 3" values={{ count: deployed(flight, PanelAction.LandingGear) }} />
      </Now>
      <Victory>
        <HelpText k="gear.victory" en="All 3 lights must be green at the end of the last round." />
      </Victory>
    </HelpSheet>
  )
}

export const FlapsHelp = () => {
  const flight = useFlight()
  return (
    <HelpSheet
      title={<HelpText k="flaps.title" en="Flaps" />}
      picture={<Instrument flight={flight} area={{ x: 14.5, y: 5.8, width: 2.9, height: 18.5 }} scale={0.95} />}
    >
      <Goal>
        <HelpText k="flaps.goal" en="The flaps hold the plane in the air at low speed. All 4 are needed to land." />
      </Goal>
      <Rules>
        <li>
          <HelpText k="flaps.who" en="For the copilot only, from top to bottom. The die must show one of the two values printed." />
        </li>
        <li>
          <HelpText
            k="flaps.effect"
            en="The light turns green and the orange marker of the <engines>speed gauge</engines> moves one space: a faster speed is needed to advance 2 spaces."
          />
        </li>
        <li>
          <HelpText k="green-again" en="A space whose light is already green can be played again, without any effect." />
        </li>
      </Rules>
      <Now>
        <HelpText k="flaps.now" en="Flaps deployed: {count} of 4" values={{ count: deployed(flight, PanelAction.Flaps) }} />
      </Now>
      <Victory>
        <HelpText k="flaps.victory" en="All 4 lights must be green at the end of the last round." />
      </Victory>
    </HelpSheet>
  )
}

export const BrakesHelp = () => {
  const flight = useFlight()
  const count = deployed(flight, PanelAction.Brakes)
  return (
    <HelpSheet
      title={<HelpText k="brakes.title" en="Brakes" />}
      picture={<Instrument flight={flight} area={{ x: 4.2, y: 14.9, width: 9.1, height: 6.4 }} scale={1.35} />}
    >
      <Goal>
        <HelpText k="brakes.goal" en="They stop the plane on the runway. The more there are, the faster the plane can land." />
      </Goal>
      <Rules>
        <li>
          <HelpText k="brakes.who" en="For the pilot only, in order: a 2, then a 4, then a 6." />
        </li>
        <li>
          <HelpText k="brakes.effect" en="The light turns green and the red marker moves to the next position: the plane can land faster." />
        </li>
        <li>
          <HelpText k="brakes.optional" en="Deploying all of them is not required, but at least one is needed to stop." />
        </li>
      </Rules>
      <Now>
        {count ? (
          <HelpText k="brakes.now" en="Maximum speed at the landing: {max}" values={{ max: flight.maxLandingSpeed }} />
        ) : (
          <HelpText k="brakes.now.none" en="No brake is deployed: the plane could not stop." />
        )}
      </Now>
      <Victory>
        <HelpText k="brakes.victory" en="In the last round, the speed of the <engines>engines</engines> must be lower than the red marker." />
      </Victory>
    </HelpSheet>
  )
}

export const ConcentrationHelp = () => {
  const flight = useFlight()
  return (
    <HelpSheet
      title={<HelpText k="coffee.title" en="Concentration" />}
      picture={<Instrument flight={flight} area={{ x: 0.4, y: 20.6, width: 13.9, height: 3.8 }} scale={0.95} />}
    >
      <Goal>
        <HelpText k="coffee.goal" en="The coffee break: it gives coffee tokens, which change the value of a die later." />
      </Goal>
      <Rules>
        <li>
          <HelpText k="coffee.gain" en="Any die of either player brings one coffee, up to 3 in reserve." />
        </li>
        <li>
          <HelpText k="coffee.spend" en="When a die is placed, each coffee spent changes its value by 1, up or down. Several can be spent at once." />
        </li>
        <li>
          <HelpText k="coffee.limits" en="The value stays between 1 and 6: a 6 never becomes a 1." />
        </li>
        <li>
          <HelpText k="coffee.shared" en="The coffees belong to both players, and are kept from one round to the next." />
        </li>
      </Rules>
      <Now>
        <HelpText k="coffee.now" en="Coffees in reserve: {count} of 3" values={{ count: flight.coffees.getQuantity() }} />
      </Now>
      <Attention>
        <HelpText k="coffee.how" en="To spend coffee: select a die, then use the − and + buttons before placing it." />
      </Attention>
    </HelpSheet>
  )
}
