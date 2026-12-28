import { FC } from 'react'
import { HelpText } from './HelpText'
import { useFlight } from './useFlight'

type RunwayTextProps = { k: string; en: string; penguins: string; values?: Record<string, string | number> }

/** A text about the airplanes on the track. In Antarctica penguins stand there instead, and the text speaks of them. */
export const RunwayText: FC<RunwayTextProps> = ({ k, en, penguins, values }) =>
  useFlight().scenario.penguins ? <HelpText k={`${k}.penguins`} en={penguins} values={values} /> : <HelpText k={k} en={en} values={values} />
