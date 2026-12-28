import { MaterialGame, MaterialMove, MaterialMoveBuilder } from '@gamepark/rules-api'
import { Module } from '../../material/Module'
import { CustomMoveType } from '../CustomMoveType'
import { FlightHelper } from './FlightHelper'

export const timeUp = MaterialMoveBuilder.customMove(CustomMoveType.TimeUp)

/** The rules have no clock: the screens of the players count the 60 seconds, then end the round with this move */
export const getTimeUpMoves = (game: MaterialGame): MaterialMove[] => (new FlightHelper(game).hasModule(Module.RealTime) ? [timeUp] : [])
