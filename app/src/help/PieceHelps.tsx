import { Module } from '@gamepark/sky-team/material/Module'
import { trafficDie } from '@gamepark/sky-team/material/constants'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { DiceSpace, DiceSpaces, PanelAction } from '@gamepark/sky-team/material/DiceSpace'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FC, ReactNode } from 'react'
import { DieView } from '../dice/DieView'
import CoffeeToken from '../images/tokens/CoffeeToken.png'
import PenguinToken from '../images/tokens/PenguinToken.png'
import PlaneToken from '../images/tokens/PlaneToken.png'
import { diceSpaces, getSwitchPosition } from '../locators/TableLayout'
import { Attention, Goal, HelpSheet, Now, Rules, Victory } from './HelpSheet'
import { HelpText } from './HelpText'
import { Instrument } from './Instrument'
import { tokenCss } from './token.css'
import { TrafficHelp } from './ScenarioHelps'
import { PlanesLeft, PlanesVictory } from './PlanesLeft'
import { RunwayText } from './RunwayText'
import { useFlight } from './useFlight'

/** The help of a single piece: what it is and what it does. The words in it open the page of the whole action. */

export const DieHelp: FC<{ index: number }> = ({ index }) => {
  const id = useFlight().material(MaterialType.Die).getItem<number>(index)?.id
  if (id === undefined) return null
  return id === trafficDie ? <TrafficHelp /> : <PlayerDieHelp role={id} index={index} />
}

const PlayerDieHelp: FC<{ role: PlayerRole; index: number }> = ({ role, index }) => (
  <HelpSheet
    title={role === PlayerRole.Pilot ? <HelpText k="die.pilot" en="Dice of the pilot" /> : <HelpText k="die.copilot" en="Dice of the copilot" />}
    picture={<DieView index={index} />}
  >
    <Goal>
      <HelpText k="die.goal" en="A die is placed on the control panel to do an action." />
    </Goal>
    <Rules>
      <li>
        <HelpText k="die.roll" en="Each player secretly rolls their 4 dice at the start of the round." />
      </li>
      <li>
        <HelpText k="die.place" en="Each player in turn <dice>places one</dice> on the control panel: its action takes effect at once." />
      </li>
      <li>
        <HelpText k="dice.color" en="Blue spaces are for the pilot, orange ones for the copilot, two-colored ones for both." />
      </li>
      <li>
        <HelpText k="die.change" en="A <coffee>coffee</coffee> changes the value of a die. A <reroll>reroll token</reroll> lets the players roll again." />
      </li>
    </Rules>
  </HelpSheet>
)

export const CoffeeHelp = () => (
  <HelpSheet title={<HelpText k="coffee.token" en="Coffee token" />} picture={<img src={CoffeeToken} alt="" css={tokenCss} />}>
    <Goal>
      <HelpText k="coffee.token.goal" en="It changes the value of a die by 1." />
    </Goal>
    <Rules>
      <li>
        <HelpText k="coffee.spend" en="When a die is placed, each coffee spent changes its value by 1, up or down. Several can be spent at once." />
      </li>
      <li>
        <HelpText k="coffee.limits" en="The value stays between 1 and 6: a 6 never becomes a 1." />
      </li>
      <li>
        <HelpText k="coffee.origin" en="It comes from <coffee>concentration</coffee>." />
      </li>
    </Rules>
    <Attention>
      <HelpText k="coffee.how" en="To spend coffee: select a die, then use the − and + buttons before placing it." />
    </Attention>
    <Now>
      <HelpText k="coffee.now" en="Coffees in reserve: {count} of 3" values={{ count: useFlight().coffees.getQuantity() }} />
    </Now>
  </HelpSheet>
)

export const PlaneHelp = () => {
  const flight = useFlight()
  return (
    <HelpSheet
      title={<RunwayText k="plane.title" en="Airplane on the track" penguins="Penguin on the track" />}
      picture={<img src={flight.scenario.penguins ? PenguinToken : PlaneToken} alt="" css={tokenCss} />}
    >
      <Goal>
        <RunwayText
          k="plane.goal"
          en="Another airplane on the way to the airport. It must be moved away."
          penguins="This flight lands in Antarctica: penguins replace the airplanes on the track. They must be driven away, in the same way."
        />
      </Goal>
      <Rules>
        <li>
          <HelpText k="plane.block" en="The plane cannot leave a space where one is left: the collision loses the game." />
        </li>
        <li>
          <HelpText k="plane.remove" en="A die on the <radio>radio</radio> removes one, at the distance given by its value." />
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

type SwitchTexts = { title: ReactNode; what: ReactNode; effect: ReactNode }

const switchTexts: Partial<Record<PanelAction, SwitchTexts>> = {
  [PanelAction.LandingGear]: {
    title: <HelpText k="gear.title" en="Landing gear" />,
    what: <HelpText k="switch.gear" en="One of the 3 parts of the <gear>landing gear</gear>, the wheels the plane lands on." />,
    effect: (
      <HelpText
        k="gear.effect"
        en="The light turns green and the blue marker of the <engines>speed gauge</engines> moves one space: a faster speed is needed to advance."
      />
    )
  },
  [PanelAction.Flaps]: {
    title: <HelpText k="flaps.title" en="Flaps" />,
    what: <HelpText k="switch.flaps" en="One of the 4 steps of the <flaps>flaps</flaps>, which hold the plane in the air at low speed." />,
    effect: (
      <HelpText
        k="flaps.effect"
        en="The light turns green and the orange marker of the <engines>speed gauge</engines> moves one space: a faster speed is needed to advance 2 spaces."
      />
    )
  },
  [PanelAction.Brakes]: {
    title: <HelpText k="brakes.title" en="Brakes" />,
    what: <HelpText k="switch.brakes" en="One of the 3 steps of the <brakes>brakes</brakes>, which stop the plane on the runway." />,
    effect: <HelpText k="brakes.effect" en="The light turns green and the red marker moves to the next position: the plane can land faster." />
  }
}

/** A die space and its switch below, as they are now */
export const SwitchHelp: FC<{ space: DiceSpace }> = ({ space }) => {
  const flight = useFlight()
  const { action, player, values, previous } = DiceSpaces[space]
  const { title, what, effect } = switchTexts[action]!
  const { x, y } = diceSpaces[space]!
  const area = { x: x - 1.25, y: y - 1.1, width: 2.5, height: getSwitchPosition(space).y - y + 1.8 }
  const isGearStuck = action === PanelAction.LandingGear && flight.hasModule(Module.StuckGear)
  return (
    <HelpSheet title={title} picture={<Instrument flight={flight} area={area} scale={2.6} />}>
      <Goal>{what}</Goal>
      {flight.visibleClosedSpaces.includes(space) ? (
        <Attention>
          <HelpText k="switch.closed" en="Out of order during this flight: no die can be placed there." />
        </Attention>
      ) : (
        <>
          <Rules>
            <li>
              {player === PlayerRole.Pilot ? (
                <HelpText k="switch.pilot" en="Die of the pilot, value: {values}" values={{ values: values!.join(' / ') }} />
              ) : (
                <HelpText k="switch.copilot" en="Die of the copilot, value: {values}" values={{ values: values!.join(' / ') }} />
              )}
            </li>
            {previous !== undefined && (
              <li>
                <HelpText k="switch.previous" en="The light of the previous one must already be green." />
              </li>
            )}
            <li>{isGearStuck ? <HelpText k="stuck.gear" en="The <gear>landing gear</gear> does not move the blue marker of the speed gauge." /> : effect}</li>
          </Rules>
          <Now>
            {flight.isDeployed(space) ? <HelpText k="switch.on" en="Green light: it is done." /> : <HelpText k="switch.off" en="Light off: still to do." />}
          </Now>
        </>
      )}
    </HelpSheet>
  )
}
