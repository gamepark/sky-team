import { getEnumValues, OptionsSpecV2 } from '@gamepark/rules-api'
import { Module } from './material/Module'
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
        requires: [{ option: 'turbulence', values: [Scenarios[value].box === Box.Turbulence] }],
        // The rounds of these scenarios last 60 seconds: the players must play at the same time
        ...(Scenarios[value].modules?.includes(Module.RealTime) && { realTimeOnly: true })
      }))
    }
  }
}
