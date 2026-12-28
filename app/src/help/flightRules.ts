import { ScenarioDescription } from '@gamepark/sky-team/material/Scenario'
import { FlightHelper } from '@gamepark/sky-team/rules/helpers/FlightHelper'

export const hasWeather = (flight: FlightHelper) => flight.altitudes.some(({ turbulence, badVisibility }) => turbulence || badVisibility)
export const hasTurns = ({ approach }: ScenarioDescription) => approach.some(({ turn }) => turn)
