import { PlayerRole } from '../PlayerRole'

export const dicePerPlayer = 4
export const maxCoffee = 3

/** The plane goes into a spin when the axis reaches this tilt */
export const spinTilt = 3

/** Start of each aerodynamics marker: the last speed on its left */
export const aerodynamicsStart: Record<PlayerRole, number> = { [PlayerRole.Pilot]: 4, [PlayerRole.Copilot]: 8 }

/** Positions of the brake marker (the last speed on its left): the start, then one position per brake deployed */
export const brakePositions = [1, 2, 4, 6]

/** The brake marker on the ice brakes: the start, then one position per step */
export const iceBrakePositions = [1, 2, 3, 4, 5]

/** The id of the traffic die. The other dice have the role of their player. */
export const trafficDie = 3

/** Tokens in the box: nothing more comes into play when they are all used */
export const maxPlanes = 12
export const maxRerollTokens = 2

export const keroseneStart = 20
/** Kerosene used by a round without any die on the kerosene space */
export const keroseneWithoutDie = 6
/** The marker is on the cross */
export const emptyTank = -1

export const internTokens = [1, 2, 3, 4, 5, 6]

/** Printed around the wind board, clockwise from the top */
export const windModifiers = [3, 3, 2, 2, 1, 0, -1, -2, -2, -3, -3, -3, -2, -2, -1, 0, 1, 2, 2, 3]

/** Duration of a round in real time, in seconds */
export const realTime = 60

/**
 * The time runs as soon as the dice are rolled, but the players only see them once they stop on their screen: these seconds are added
 * to the round, once for the dice of the players and once per roll of the traffic die. See the durations in GameAnimations.
 */
export const diceRollTime = 2
