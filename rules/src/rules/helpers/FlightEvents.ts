import { MaterialMove, MaterialRulesPart } from '@gamepark/rules-api'
import { GameResult } from '../../GameResult'
import { emptyTank } from '../../material/constants'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { PlayerRole } from '../../PlayerRole'
import { Memory } from '../Memory'
import { FlightHelper } from './FlightHelper'

/** What happens to the plane, during a round or at its end */
export class FlightEvents extends MaterialRulesPart<PlayerRole, MaterialType, LocationType> {
  flight = new FlightHelper(this.game)

  end(result: GameResult): MaterialMove[] {
    this.memorize(Memory.Result, result)
    return [...this.stopChronometers(), this.endGame()]
  }

  /** Real time: the round, or the game, ends before the time is up */
  stopChronometers(): MaterialMove[] {
    return this.game.chronometers?.length ? [this.stopChronometer()] : []
  }

  get hasEnded() {
    return this.remind(Memory.Result) !== undefined
  }

  /** The plane leaves its space, and the ones it crosses */
  advance(steps: number): MaterialMove[] {
    const moves: MaterialMove[] = []
    for (let step = 0; step < steps; step++) {
      const position = this.flight.position + step
      if (position === this.flight.airport) return [...moves, ...this.end(GameResult.Overshoot)]
      if (this.flight.getPlanes(position).length) return [...moves, ...this.end(GameResult.Collision)]
      const { turn } = this.flight.scenario.approach[position]
      if (turn && !turn.includes(this.flight.tilt)) return [...moves, ...this.end(GameResult.MissedTurn)]
      moves.push(this.flight.approachTrack.moveItem({ type: LocationType.ApproachSlot, x: position + 1 }))
    }
    return moves
  }

  useKerosene(quantity: number): MaterialMove[] {
    const kerosene = Math.max(emptyTank, this.flight.kerosene - quantity)
    const moves: MaterialMove[] = [this.flight.keroseneMarker.moveItem({ type: LocationType.KeroseneGauge, x: kerosene })]
    if (kerosene === emptyTank) moves.push(...this.end(GameResult.OutOfKerosene))
    return moves
  }
}
