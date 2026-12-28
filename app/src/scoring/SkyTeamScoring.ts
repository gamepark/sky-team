import { ScoringDescription } from '@gamepark/react-game'
import { ResultDialogHeader } from './ResultDialogHeader'
import { ResultHeader } from './ResultHeader'

/** No score: the players land the plane together, or lose together */
export class SkyTeamScoring implements ScoringDescription {
  ResultHeader = ResultHeader
  ResultDialogHeader = ResultDialogHeader

  getScoringKeys() {
    return []
  }

  getScoringHeader() {
    return ''
  }

  getScoringPlayerData() {
    return null
  }
}
