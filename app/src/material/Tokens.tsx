import { css } from '@emotion/react'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { BoardDescription, ItemContext, ItemMenuButton, RoundTokenDescription, TokenDescription } from '@gamepark/react-game'
import { isDeleteItemType, MaterialGame, MaterialItem, MaterialMove } from '@gamepark/rules-api'
import { AltitudeTrack } from '@gamepark/sky-team/material/AltitudeTrack'
import { Scenario, Scenarios } from '@gamepark/sky-team/material/Scenario'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { Trans } from 'react-i18next'
import { HelpTopic, spaceHelp, topicHelp } from '../help/HelpTopic'
import ControlPanel from '../images/panel/ControlPanel.png'
import AxisDial from '../images/tokens/AxisDial.png'
import BlueMarker from '../images/tokens/BlueMarker.png'
import CoffeeToken from '../images/tokens/CoffeeToken.png'
import OrangeMarker from '../images/tokens/OrangeMarker.png'
import PlaneToken from '../images/tokens/PlaneToken.png'
import RedMarker from '../images/tokens/RedMarker.png'
import RerollToken from '../images/tokens/RerollToken.jpg'
import Switch from '../images/tokens/Switch.jpg'
import PenguinToken from '../images/tokens/PenguinToken.png'
import { coffeeTokenSize, getTrackHeight, panelSize, trackSize } from '../locators/TableLayout'
import { medallionCss } from '../medallions/medallion.css'
import { RerollMedallion } from '../medallions/Medallions'
import { altitudeTracks, approachTracks } from './trackImages'
import { panelBack } from '../theme/colors'
import { getScreenImages } from './screenImages'

class ControlPanelDescription extends BoardDescription {
  width = panelSize.width
  height = panelSize.height
  image = ControlPanel
  staticItem = { location: { type: LocationType.ControlPanelSpot } }

  /** The control panel is in every game: it also gives the images of the screen around the table */
  getImages(game?: MaterialGame) {
    return [...super.getImages(), ...getScreenImages(game)]
  }

  /** The tracks are beside the control panel: its two windows are dark, behind what they show of the tracks */
  getItemExtraCss() {
    return darkWindowsCss
  }

  displayHelp() {
    return topicHelp(HelpTopic.Overview)
  }
}

class ApproachTrackDescription extends BoardDescription {
  width = trackSize.width
  borderRadius = 0.35
  images = approachTracks

  /** The approach tracks have 5 to 8 spaces */
  getSize(scenario: Scenario) {
    return { width: this.width, height: getTrackHeight(Scenarios[scenario]?.approach.length ?? 7) }
  }

  /** 61 tracks, and a single one in the game */
  getImages(game?: MaterialGame) {
    return game ? [approachTracks[new FlightHelper(game).approachTrack.getItem<Scenario>()!.id]] : []
  }

  displayHelp() {
    return topicHelp(HelpTopic.Approach)
  }
}

class AltitudeTrackDescription extends BoardDescription {
  width = trackSize.width
  height = trackSize.height
  borderRadius = 0.35
  images = altitudeTracks

  getImages(game?: MaterialGame) {
    return game ? [altitudeTracks[new FlightHelper(game).altitudeTrack.getItem<AltitudeTrack>()!.id]] : []
  }

  displayHelp() {
    return topicHelp(HelpTopic.Altitude)
  }
}

class PlaneTokenDescription extends TokenDescription {
  width = 1.35
  height = 1.37
  image = PlaneToken
  transparency = true

  getImages(game?: MaterialGame) {
    return game ? [new FlightHelper(game).scenario.penguins ? PenguinToken : PlaneToken] : []
  }

  /** In Antarctica, penguins stand on the runway */
  getItemExtraCss(_item: MaterialItem, { rules }: ItemContext) {
    return new FlightHelper(rules.game).scenario.penguins ? penguinCss : undefined
  }

  displayHelp() {
    return topicHelp(HelpTopic.Plane)
  }
}

class CoffeeTokenDescription extends TokenDescription {
  width = coffeeTokenSize.width
  height = coffeeTokenSize.height
  image = CoffeeToken
  transparency = true

  displayHelp() {
    return topicHelp(HelpTopic.Coffee)
  }
}

class RerollTokenDescription extends RoundTokenDescription {
  diameter = 1.65
  image = RerollToken

  displayHelp() {
    return topicHelp(HelpTopic.Reroll)
  }

  /** A button rather than a click on the token: a reroll cannot be taken back */
  isMenuAlwaysVisible() {
    return true
  }

  canLongClick() {
    return false
  }

  /** One button for the whole reserve, on its first token. It stands on the top edge of the control panel, above the window of the approach track. */
  getItemMenu(_item: MaterialItem, { index, displayIndex, screen }: ItemContext, legalMoves: MaterialMove[]) {
    const reroll = legalMoves.find(isDeleteItemType(MaterialType.RerollToken))
    if (reroll?.itemIndex !== index || displayIndex > 0) return
    // The players are just above on a vertical screen: the button takes the place of the token, and its label the edge of the panel
    const isPortrait = screen?.orientation === 'portrait'
    return (
      <ItemMenuButton x={0} y={isPortrait ? 0 : -1.34} move={reroll} labelPosition="right" label={<Trans i18nKey="reroll" defaults="Reroll" />} css={[medallionCss, isPortrait ? portraitRerollButtonCss : rerollButtonCss]}>
        <RerollMedallion />
      </ItemMenuButton>
    )
  }
}

const penguinCss = css`
  && > * > div {
    background: url(${PenguinToken}) center / contain no-repeat;
  }
`

const darkWindowsCss = css`
  > * > div {
    background-color: ${panelBack};
  }
`

const rerollButtonCss = css`
  font-size: 1.4em;
`

const portraitRerollButtonCss = css`
  font-size: 2.05em;

  > span {
    top: -0.55em;
    right: auto;
    left: -0.2em;
    padding: 0 0.3em;
    font-size: 0.36em;
    transform: none;
  }
`

class AxisDialDescription extends TokenDescription {
  width = 6.07
  height = 6.07
  image = AxisDial
  transparency = true

  displayHelp() {
    return topicHelp(HelpTopic.Axis)
  }
}

class AerodynamicsMarkerDescription extends TokenDescription {
  width = 0.65
  height = 1
  transparency = true
  images = { [PlayerRole.Pilot]: BlueMarker, [PlayerRole.Copilot]: OrangeMarker }

  displayHelp() {
    return topicHelp(HelpTopic.Engines)
  }
}

class BrakeMarkerDescription extends TokenDescription {
  width = 0.65
  height = 1
  transparency = true
  image = RedMarker

  displayHelp() {
    return topicHelp(HelpTopic.Brakes)
  }
}

class SwitchDescription extends TokenDescription {
  width = 0.9
  height = 0.9
  borderRadius = 0.18
  image = Switch

  displayHelp(item: MaterialItem) {
    return spaceHelp(item.location.id)
  }
}

export const tokens = {
  [MaterialType.ControlPanel]: new ControlPanelDescription(),
  [MaterialType.ApproachTrack]: new ApproachTrackDescription(),
  [MaterialType.AltitudeTrack]: new AltitudeTrackDescription(),
  [MaterialType.PlaneToken]: new PlaneTokenDescription(),
  [MaterialType.CoffeeToken]: new CoffeeTokenDescription(),
  [MaterialType.RerollToken]: new RerollTokenDescription(),
  [MaterialType.AxisDial]: new AxisDialDescription(),
  [MaterialType.AerodynamicsMarker]: new AerodynamicsMarkerDescription(),
  [MaterialType.BrakeMarker]: new BrakeMarkerDescription(),
  [MaterialType.Switch]: new SwitchDescription()
}
