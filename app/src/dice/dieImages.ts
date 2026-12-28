import { trafficDie } from '@gamepark/sky-team/material/constants'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import Black1 from '../images/dice/Black1.jpg'
import Black2 from '../images/dice/Black2.jpg'
import Black3 from '../images/dice/Black3.jpg'
import Black4 from '../images/dice/Black4.jpg'
import Black5 from '../images/dice/Black5.jpg'
import Black6 from '../images/dice/Black6.jpg'
import BlackBlank from '../images/dice/BlackBlank.jpg'
import Blue1 from '../images/dice/Blue1.jpg'
import Blue2 from '../images/dice/Blue2.jpg'
import Blue3 from '../images/dice/Blue3.jpg'
import Blue4 from '../images/dice/Blue4.jpg'
import Blue5 from '../images/dice/Blue5.jpg'
import Blue6 from '../images/dice/Blue6.jpg'
import BlueBlank from '../images/dice/BlueBlank.jpg'
import Orange1 from '../images/dice/Orange1.jpg'
import Orange2 from '../images/dice/Orange2.jpg'
import Orange3 from '../images/dice/Orange3.jpg'
import Orange4 from '../images/dice/Orange4.jpg'
import Orange5 from '../images/dice/Orange5.jpg'
import Orange6 from '../images/dice/Orange6.jpg'
import OrangeBlank from '../images/dice/OrangeBlank.jpg'

/** The faces of the dice, from 1 to 6 */
export const dieImages: Record<number, string[]> = {
  [PlayerRole.Pilot]: [Blue1, Blue2, Blue3, Blue4, Blue5, Blue6],
  [PlayerRole.Copilot]: [Orange1, Orange2, Orange3, Orange4, Orange5, Orange6],
  [trafficDie]: [Black1, Black2, Black3, Black4, Black5, Black6]
}

/** A die nobody has rolled yet, or whose value is hidden */
export const blankDieImages: Record<number, string> = {
  [PlayerRole.Pilot]: BlueBlank,
  [PlayerRole.Copilot]: OrangeBlank,
  [trafficDie]: BlackBlank
}
