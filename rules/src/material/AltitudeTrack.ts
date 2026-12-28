import { PlayerRole } from '../PlayerRole'

export enum AltitudeTrack {
  GreenYellow = 1,
  RedBlack,
  TrackA,
  TrackB,
  TrackC,
  TrackD
}

export type AltitudeSpaceDescription = {
  /** Printed arrow: the player who places the first die */
  firstPlayer: PlayerRole
  /** A reroll token waits there at the start of the game */
  reroll?: boolean
  /** The remaining dice are rolled again each time a player places a die */
  turbulence?: boolean
  /** The players only have two dice at a time */
  badVisibility?: boolean
}

const { Pilot, Copilot } = PlayerRole

/** From 6000 feet to the ground: the first player alternates on every track */
const track = (spaces: Omit<AltitudeSpaceDescription, 'firstPlayer'>[]): AltitudeSpaceDescription[] =>
  spaces.map((space, index) => ({ firstPlayer: index % 2 ? Copilot : Pilot, ...space }))

const reroll = true
const turbulence = true
const badVisibility = true

/** Spaces of each altitude track, from 6000 feet to the ground */
export const AltitudeTracks: Record<AltitudeTrack, AltitudeSpaceDescription[]> = {
  [AltitudeTrack.GreenYellow]: track([{ reroll }, {}, {}, {}, { reroll }, {}, {}]),
  [AltitudeTrack.RedBlack]: track([{ reroll }, {}, {}, {}, {}, {}, {}]),
  [AltitudeTrack.TrackA]: track([{ reroll }, {}, { badVisibility }, { badVisibility }, { badVisibility, reroll }, { badVisibility }, {}]),
  [AltitudeTrack.TrackB]: track([{ reroll }, { turbulence }, { turbulence }, { turbulence }, { turbulence, reroll }, {}, {}]),
  [AltitudeTrack.TrackC]: track([{ reroll }, { turbulence }, { turbulence }, { badVisibility }, { badVisibility }, { badVisibility }, {}]),
  [AltitudeTrack.TrackD]: track([
    { reroll },
    { turbulence },
    { turbulence },
    { turbulence, badVisibility },
    { turbulence, badVisibility },
    {},
    { badVisibility }
  ])
}
