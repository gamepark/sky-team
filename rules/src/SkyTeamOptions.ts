import { getEnumValues, OptionsSpecV2 } from '@gamepark/rules-api'
import { Box, Scenario, Scenarios } from './material/Scenario'
import { PlayerRole } from './PlayerRole'

type PlayerOptions = { id: PlayerRole }

export type SkyTeamOptions = {
  players: PlayerOptions[]
  box?: Box
  scenario?: Scenario
}

export const SkyTeamOptionsSpecV2: OptionsSpecV2 = {
  specVersion: 2,
  players: { min: 2, max: 2 },
  identities: { values: getEnumValues(PlayerRole) },
  options: {
    box: { kind: 'enum', values: getEnumValues(Box) },
    scenario: {
      kind: 'enum',
      values: getEnumValues(Scenario).map((value) => ({ value, requires: [{ option: 'box', values: [Scenarios[value].box] }] }))
    }
  }
}
