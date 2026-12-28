import { trafficDie } from '@gamepark/sky-team/material/constants'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'

/**
 * The pictures of the 3D dice, rendered with Blender by docs/essai-de-3d/render.py then pack.py:
 * the browser of the players has no 3D to compute.
 */
const files = import.meta.glob<string>('../images/dice/renders/*.webp', { eager: true, import: 'default' })

const colors: Record<number, string> = { [PlayerRole.Pilot]: 'Blue', [PlayerRole.Copilot]: 'Orange', [trafficDie]: 'Black' }

const getRender = (id: number, name: string) => files[`../images/dice/renders/${colors[id]}-${name}.webp`]

export const dieRenders = Object.values(files)

/** A die at rest. Without a value, its faces are blank. */
export const getStillRender = (id: number, value = 0) => getRender(id, `still${value}`)

/** A roll goes from any value to any other: all the starts end where all the ends start */
export const getRollStartRender = (id: number, value = 0) => getRender(id, `start${value}`)
export const getRollEndRender = (id: number, value = 0) => getRender(id, `end${value}`)

/** A die that turns from a value to the next one */
export const getFlipRender = (id: number, value: number) => getRender(id, `flip${value}`)

/** How many images are side by side in each sequence */
export const rollStartFrames = 6
export const rollEndFrames = 12
export const flipFrames = 8
