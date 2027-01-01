import { css, keyframes } from '@emotion/react'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { getDieHome } from '@gamepark/sky-team/rules/RoundEndRule'
import { MaterialGameAnimations } from '@gamepark/react-game'
import { isCreateItem, isMoveItem, isMoveItemTypeAtOnce, isRoll, isRollItemType, MoveKind } from '@gamepark/rules-api'
import { getCreationAnimation, givenPieces } from './creationOrigin'
import { getDiceTogether, hasMovedWithPrevious } from './diceTogether'

class SkyTeamAnimations extends MaterialGameAnimations<PlayerRole, MaterialType, LocationType> {
  /**
   * At the end of a round, a move brings back the dice of each player: all the dice leave during the first one, each towards its player.
   * The next moves take no time, see below.
   */
  private getDiceReturnAnimation(
    ...[context, animation, action, boundaries]: Parameters<MaterialGameAnimations<PlayerRole, MaterialType, LocationType>['getItemAnimation']>
  ) {
    const die = context.rules.material(MaterialType.Die).getItem<number>(context.index)
    if (die.location.type === LocationType.TrafficDieSpot) return
    const move = { ...animation.move, indexes: [context.index], location: getDieHome(die.id) } as typeof animation.move
    return super.getItemAnimation(context, { ...animation, move }, action, boundaries)
  }

  /** The pictures of a die roll by themselves, see DieBody: the framework would turn them flat. Each die only bounces its own way. */
  getItemAnimation(
    ...[context, animation, action, boundaries]: Parameters<MaterialGameAnimations<PlayerRole, MaterialType, LocationType>['getItemAnimation']>
  ) {
    const { move } = animation
    if (isMoveItemTypeAtOnce(MaterialType.Die)(move) && context.type === MaterialType.Die) {
      return this.getDiceReturnAnimation(context, animation, action, boundaries)
    }
    const standard = () => super.getItemAnimation(context, animation, action, boundaries)
    // The framework knows which of the items is created: it does not animate the other ones
    if (isCreateItem(move)) return standard() && (getCreationAnimation(context, animation, action) ?? standard())
    const dieMove = context.type === MaterialType.Die ? getDiceTogether(move, action).find(({ itemIndex }) => itemIndex === context.index) : undefined
    if (!isRollItemType(MaterialType.Die)(move)) {
      return super.getItemAnimation(context, dieMove ? { ...animation, move: dieMove } : animation, action, boundaries)
    }
    const roll = dieMove ?? move
    if (context.type !== MaterialType.Die || context.index !== roll.itemIndex) return
    return css`
      animation: ${bounces[(context.index + (roll.location.rotation ?? 0)) % bounces.length]} ${animation.duration}s ease-out;

      @media (prefers-reduced-motion: reduce) {
        animation: none;
      }
    `
  }
}

const bounces = [-0.4, 0.25, -0.15, 0.4, 0.1].map(
  (x, index) => keyframes`
    40% {
      translate: ${x}em ${-0.2 - 0.07 * index}em;
    }
  `
)

export const gameAnimations = new SkyTeamAnimations()

gameAnimations
  .when()
  .move((move, { rules }) => isMoveItemTypeAtOnce(MaterialType.Die)(move) && move.location.player !== rules.players[0])
  .none()

// The dice of my teammate roll without showing their value: there is nothing to see
gameAnimations
  .when()
  .move((move) => isRollItemType(MaterialType.Die)(move) && move.location.rotation === undefined)
  .none()

// The dice of a hand are rolled, or put aside, all together
gameAnimations
  .when()
  .move((move, { action }) => hasMovedWithPrevious(move, action))
  .none()

// Slow enough to be read, without waiting too long: the traffic die can be rolled 3 times in a row
gameAnimations
  .when()
  .move((move) => isRoll(move))
  .duration(0.6)

// These pieces slide on the control panel. Lifted, they would pass over it.
const slidingPieces = [
  MaterialType.AxisDial,
  MaterialType.AerodynamicsMarker,
  MaterialType.BrakeMarker,
  MaterialType.Switch,
  MaterialType.KeroseneMarker,
  MaterialType.WindPlane
]
gameAnimations
  .configure((move) => isMoveItem(move) && slidingPieces.includes(move.itemType))
  .flat()
  .duration(350)

// The flight goes on: the moments of the round to look at
gameAnimations
  .configure((move) => isMoveItem(move) && [MaterialType.ApproachTrack, MaterialType.AltitudeTrack].includes(move.itemType))
  .flat()
  .duration(700)

// Everything a die changes moves one after the other, and the minute of a flight in real time runs meanwhile: each move is quick
gameAnimations
  .when()
  .move((move) => move.kind === MoveKind.ItemMove && move.itemType === MaterialType.Die)
  .duration(0.5)

// From the die that gives it to its place
gameAnimations
  .when()
  .move((move) => isCreateItem(move) && givenPieces.includes(move.itemType))
  .duration(0.5)

gameAnimations
  .when()
  .move((move) => move.kind === MoveKind.ItemMove)
  .duration(0.3)
