import { css, keyframes } from '@emotion/react'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { getDieHome } from '@gamepark/sky-team/rules/RoundEndRule'
import { MaterialGameAnimations } from '@gamepark/react-game'
import { isMoveItem, isMoveItemTypeAtOnce, isRoll, isRollItemType } from '@gamepark/rules-api'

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
    if (!isRollItemType(MaterialType.Die)(move)) return super.getItemAnimation(context, animation, action, boundaries)
    if (context.type !== MaterialType.Die || context.index !== move.itemIndex) return
    return css`
      animation: ${bounces[(context.index + (move.location.rotation ?? 0)) % bounces.length]} ${animation.duration}s ease-out;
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

// The dice are rolled one after the other every round: slow enough to be read, without waiting too long
gameAnimations
  .when()
  .move((move) => isRoll(move))
  .duration(0.6)

// These pieces slide on the control panel. The tracks stay in place, only the frame of their current space moves: lifted, they would pass over it.
const slidingPieces = [
  MaterialType.ApproachTrack,
  MaterialType.AltitudeTrack,
  MaterialType.AxisDial,
  MaterialType.AerodynamicsMarker,
  MaterialType.BrakeMarker,
  MaterialType.Switch,
  MaterialType.KeroseneMarker,
  MaterialType.WindPlane
]
gameAnimations.configure((move) => isMoveItem(move) && slidingPieces.includes(move.itemType)).flat()
