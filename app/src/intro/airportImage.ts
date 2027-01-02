import { Airport } from '@gamepark/sky-team/material/Airport'
import { Scenario, Scenarios } from '@gamepark/sky-team/material/Scenario'

/** The printed cards of these flights show the airport under a storm */
const stormScenarios = [Scenario.TurbulenceDusYellow, Scenario.TurbulenceDusRed, Scenario.TurbulenceSxmRed, Scenario.TurbulenceSydRed]

/** The printed illustration of the destination: the same file as in the options of the game */
export const getAirportImage = (scenario: Scenario) => {
  const name = Airport[Scenarios[scenario].airport].toLowerCase()
  return `${import.meta.env.BASE_URL}options/${name}${stormScenarios.includes(scenario) ? '-storm' : ''}.webp`
}
