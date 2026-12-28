import { useRules } from '@gamepark/react-game'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'

/** The flight as it is now on the table */
export const useFlight = () => new FlightHelper(useRules<SkyTeamRules>()!.game)
