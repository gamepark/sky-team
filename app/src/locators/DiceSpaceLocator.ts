import { css } from '@emotion/react'
import { DropAreaDescription, ItemContext, LocationContext, Locator, MaterialContext } from '@gamepark/react-game'
import { isMoveItemType, Location, MaterialItem, MaterialMove } from '@gamepark/rules-api'
import { DiceSpace } from '@gamepark/sky-team/material/DiceSpace'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { getSelectedDie, isMoveWithChosenValue } from '../dice/diceSelection'
import { spaceHelp } from '../help/HelpTopic'
import Closed from '../images/modules/InternTokenBack.png'
import { ownShineCss, playableCss } from './playable.css'
import { SpaceShine } from './SpaceShine'
import { diceSpacePosition, internTokenLift, internTokenSize, isAlarmShown, isAlarmSpace, onInternSpot } from './ModuleLayout'
import { shortTouchScreen } from '../theme/buttons'
import { alarm, alarmGlow, deepShade, redShade } from '../theme/colors'

/** Click a die, then a space: only the spaces that take its value are highlighted */
class DiceSpaceDescription extends DropAreaDescription {
  content = SpaceShine

  canShortClick(move: MaterialMove, location: Location, context: MaterialContext) {
    if (!this.isMoveToLocation(move, location, context)) return false
    // The intern has a single token to place: there is nothing to select
    if (isMoveItemType(MaterialType.InternToken)(move)) return true
    const selected = getSelectedDie(context.rules.game)
    return selected !== undefined && isMoveWithChosenValue(move, selected.index, context.rules.game)
  }

  canLongClick() {
    return false
  }

  displayHelp(location: Location) {
    return spaceHelp(location.id)
  }

  getExtraCss(location: Location, context: LocationContext) {
    return [isAlarmSpace(location.id) ? alarmTouchCss : [touchCss, shortTouchCss(getTouchMargins(location.id, context))], this.getStateCss(location, context)]
  }

  private getStateCss(location: Location, context: LocationContext) {
    const { rules, player } = context
    const flight = new FlightHelper(rules.game)
    if (flight.visibleClosedSpaces.includes(location.id)) return closedCss
    const isPlayable =
      context.canDrop || (player !== undefined && rules.getLegalMoves(player).some((move) => this.canShortClick(move, location, context)))
    if (isPlayable) {
      return flight.isAlarmed(location.id) ? [alarmedCss, playableCss, ownShineCss] : [playableCss, ownShineCss]
    }
    return flight.isAlarmed(location.id) ? alarmedCss : undefined
  }
}

/** Larger than the printed space, for a finger. */
const touchCss = css`
  &::before {
    content: '';
    position: absolute;
    inset: -0.4em;
  }
`

const spaceSize = 1.75
/** About 44 px on a phone held horizontally, where the spaces are small */
const fingerMargin = 0.66

/** Up to half the way to the next spaces */
const getTouchMargins = (space: DiceSpace, { rules }: MaterialContext) => {
  const flight = new FlightHelper(rules.game)
  const { x, y } = diceSpacePosition(space, flight)
  const margins = { x: fingerMargin, y: fingerMargin }
  for (const other of flight.spaces) {
    if (other === space || isAlarmSpace(other)) continue
    const position = diceSpacePosition(other, flight)
    const gapX = Math.abs(position.x - x) - spaceSize
    const gapY = Math.abs(position.y - y) - spaceSize
    if (gapX >= 2 * fingerMargin || gapY >= 2 * fingerMargin) continue
    if (gapX > gapY) margins.x = Math.min(margins.x, gapX / 2)
    else margins.y = Math.min(margins.y, gapY / 2)
  }
  return margins
}

const shortTouchCss = ({ x, y }: { x: number; y: number }) => css`
  ${shortTouchScreen} {
    &::before {
      inset: ${-y}em ${-x}em;
    }
  }
`

/** The whole token of the alarm, whose picture is on the left of the space */
const alarmTouchCss = css`
  &::before {
    content: '';
    position: absolute;
    inset: -0.27em -0.27em -0.27em -2.13em;
  }
`

/** The scenario puts the space out of order: the back of an intern token stands on it, as in the rulebook */
const closedCss = css`
  background: ${deepShade(0.75)};

  &::before {
    content: '';
    position: absolute;
    top: calc(50% - ${internTokenSize.height / 2 + internTokenLift}em);
    left: calc(50% - ${internTokenSize.width / 2}em);
    width: ${internTokenSize.width}em;
    height: ${internTokenSize.height}em;
    background: url(${Closed}) center / 100% 100%;
  }
`

const alarmedCss = css`
  border: 0.14em solid ${alarm};
  background: ${redShade(0.45)};
  box-shadow: 0 0 0.5em 0.12em ${alarmGlow(0.85)};
`

class DiceSpaceLocator extends Locator {
  locationDescription = new DiceSpaceDescription({ width: spaceSize, height: spaceSize, borderRadius: 0.3 })

  getLocations({ rules }: MaterialContext) {
    const flight = new FlightHelper(rules.game)
    const spaces = flight.spaces.filter((space) => !isAlarmSpace(space) || isAlarmShown(space, flight))
    return [...spaces, ...flight.visibleClosedSpaces].map((id) => ({ type: LocationType.DiceSpace, id }))
  }

  getCoordinates({ id }: Location, { rules }: MaterialContext) {
    return { ...diceSpacePosition(id as DiceSpace, new FlightHelper(rules.game)), z: 0.2 }
  }

  getItemCoordinates(item: MaterialItem, context: ItemContext) {
    const position = this.getCoordinates(item.location, context)
    return context.type === MaterialType.InternToken ? { ...onInternSpot(position), z: position.z } : position
  }
}

export const diceSpaceLocator = new DiceSpaceLocator()
