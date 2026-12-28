import { getEnumValues, OptionsSpecV2 } from '@gamepark/rules-api'
import { Box, Scenario, Scenarios } from './material/Scenario'
import { PlayerRole } from './PlayerRole'

type PlayerOptions = { id: PlayerRole }

export type SkyTeamOptions = {
  players: PlayerOptions[]
  /** Only there to filter the scenarios: the flight is all the game needs */
  turbulence?: boolean
  scenario?: Scenario
}

export const SkyTeamOptionsSpecV2: OptionsSpecV2 = {
  specVersion: 2,
  players: { min: 2, max: 2 },
  identities: { values: getEnumValues(PlayerRole) },
  options: {
    turbulence: { kind: 'boolean' },
    scenario: {
      kind: 'enum',
      values: getEnumValues(Scenario).map((value) => ({
        value,
        requires: [{ option: 'turbulence', values: [Scenarios[value].box === Box.Turbulence] }]
      }))
    }
  }
}
