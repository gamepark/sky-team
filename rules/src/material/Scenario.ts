import { AltitudeTrack } from './AltitudeTrack'
import { Airport } from './Airport'
import { Module } from './Module'

/** The box a scenario comes from */
export enum Box {
  Base = 1,
  Turbulence,
  Promo
}

export enum Difficulty {
  Green = 1,
  Yellow,
  Red,
  Black
}

/**
 * From the easiest to the hardest, in each box.
 * Names rather than numbers: the platform shows these values as they are where the options are set up.
 */
export enum Scenario {
  YulGreen = 'yul-green',
  LhrGreen = 'lhr-green',
  HndGreen = 'hnd-green',
  OslGreen = 'osl-green',
  AtlGreen = 'atl-green',
  PrgGreen = 'prg-green',
  LhrYellow = 'lhr-yellow',
  TguYellow = 'tgu-yellow',
  GigYellow = 'gig-yellow',
  KefYellow = 'kef-yellow',
  PrgYellow = 'prg-yellow',
  KulYellow = 'kul-yellow',
  AtlYellow = 'atl-yellow',
  GigRed = 'gig-red',
  HndRed = 'hnd-red',
  PbhRed = 'pbh-red',
  OslRed = 'osl-red',
  TguRed = 'tgu-red',
  KefBlack = 'kef-black',
  KulBlack = 'kul-black',
  PbhBlack = 'pbh-black',
  TurbulenceCptGreen = 'turbulence-cpt-green',
  TurbulenceSydGreen = 'turbulence-syd-green',
  TurbulencePekGreen = 'turbulence-pek-green',
  TurbulenceKbpYellow = 'turbulence-kbp-yellow',
  TurbulenceTerYellow = 'turbulence-ter-yellow',
  TurbulenceSxmYellow = 'turbulence-sxm-yellow',
  TurbulenceDusYellow = 'turbulence-dus-yellow',
  TurbulenceMadYellow = 'turbulence-mad-yellow',
  TurbulenceWawYellow = 'turbulence-waw-yellow',
  TurbulenceSxmRed = 'turbulence-sxm-red',
  TurbulenceSydRed = 'turbulence-syd-red',
  TurbulenceWawRed = 'turbulence-waw-red',
  TurbulenceDusRed = 'turbulence-dus-red',
  TurbulenceNzirRed = 'turbulence-nzir-red',
  TurbulencePekRed = 'turbulence-pek-red',
  TurbulenceCptBlack = 'turbulence-cpt-black',
  TurbulenceMadBlack = 'turbulence-mad-black',
  TurbulenceTerBlack = 'turbulence-ter-black',
  TurbulenceKbpBlack = 'turbulence-kbp-black',
  TurbulenceNzirBlack = 'turbulence-nzir-black',
  PromoBlqGreen = 'promo-blq-green',
  PromoLgaYellow = 'promo-lga-yellow',
  PromoCdgYellow = 'promo-cdg-yellow',
  PromoDusYellow = 'promo-dus-yellow',
  PromoBudYellow = 'promo-bud-yellow',
  PromoKbpYellow = 'promo-kbp-yellow',
  PromoPekYellow = 'promo-pek-yellow',
  PromoMadYellow = 'promo-mad-yellow',
  PromoWawYellow = 'promo-waw-yellow',
  PromoCdgRed = 'promo-cdg-red',
  PromoBlqRed = 'promo-blq-red',
  PromoBudRed = 'promo-bud-red',
  PromoNzirRed = 'promo-nzir-red',
  PromoWawRed = 'promo-waw-red',
  PromoLgaBlack = 'promo-lga-black',
  PromoDusBlack = 'promo-dus-black',
  PromoNzirBlack = 'promo-nzir-black',
  PromoKbpBlack = 'promo-kbp-black',
  PromoPekBlack = 'promo-pek-black',
  PromoMadBlack = 'promo-mad-black'
}

export type ApproachSpaceDescription = {
  /** Airplane tokens at the start of the game */
  planes: number
  /** Traffic dice rolled at the start of each round spent there */
  traffic?: number
  /** The tilts allowed to leave the space */
  turn?: number[]
  /** Alarms that go off at the start of each round spent there */
  alarms?: number
  /** No briefing after a round that ends there */
  silence?: boolean
}

export type ScenarioDescription = {
  box: Box
  airport: Airport
  difficulty: Difficulty
  modules: Module[]
  /** Number of abilities chosen before the flight */
  abilities: number
  altitude: AltitudeTrack
  /** Penguin tokens instead of the airplanes */
  penguins?: boolean
  /** Spaces of the approach track, from the start of the flight to the airport */
  approach: ApproachSpaceDescription[]
}

export const Scenarios: Record<Scenario, ScenarioDescription> = {
  [Scenario.YulGreen]: {
    box: Box.Base,
    airport: Airport.YUL,
    difficulty: Difficulty.Green,
    modules: [],
    abilities: 0,
    altitude: AltitudeTrack.GreenYellow,
    approach: [{ planes: 0 }, { planes: 0 }, { planes: 1 }, { planes: 2 }, { planes: 1 }, { planes: 3 }, { planes: 2 }]
  },
  [Scenario.LhrGreen]: {
    box: Box.Base,
    airport: Airport.LHR,
    difficulty: Difficulty.Green,
    modules: [],
    abilities: 0,
    altitude: AltitudeTrack.GreenYellow,
    approach: [{ planes: 0, traffic: 1 }, { planes: 1 }, { planes: 1, traffic: 1 }, { planes: 2 }, { planes: 2, traffic: 1 }, { planes: 2 }]
  },
  [Scenario.HndGreen]: {
    box: Box.Base,
    airport: Airport.HND,
    difficulty: Difficulty.Green,
    modules: [],
    abilities: 0,
    altitude: AltitudeTrack.GreenYellow,
    approach: [
      { planes: 0, traffic: 2 },
      { planes: 1 },
      { planes: 1, turn: [-1, 0] },
      { planes: 2 },
      { planes: 1, turn: [-2, -1] },
      { planes: 0, turn: [-2, -1, 0] },
      { planes: 2 },
      { planes: 1 }
    ]
  },
  [Scenario.OslGreen]: {
    box: Box.Base,
    airport: Airport.OSL,
    difficulty: Difficulty.Green,
    modules: [Module.Kerosene],
    abilities: 0,
    altitude: AltitudeTrack.GreenYellow,
    approach: [{ planes: 0, traffic: 2 }, { planes: 0 }, { planes: 1 }, { planes: 0, traffic: 1 }, { planes: 1 }, { planes: 1 }, { planes: 1 }, { planes: 0 }]
  },
  [Scenario.AtlGreen]: {
    box: Box.Base,
    airport: Airport.ATL,
    difficulty: Difficulty.Green,
    modules: [Module.Intern],
    abilities: 0,
    altitude: AltitudeTrack.GreenYellow,
    approach: [
      { planes: 0, traffic: 4 },
      { planes: 0 },
      { planes: 0, traffic: 1 },
      { planes: 0 },
      { planes: 1, traffic: 1 },
      { planes: 2, traffic: 1 },
      { planes: 1 },
      { planes: 2 }
    ]
  },
  [Scenario.PrgGreen]: {
    box: Box.Base,
    airport: Airport.PRG,
    difficulty: Difficulty.Green,
    modules: [Module.Kerosene],
    abilities: 2,
    altitude: AltitudeTrack.GreenYellow,
    approach: [
      { planes: 0, traffic: 1 },
      { planes: 0, turn: [-1, 0] },
      { planes: 1, traffic: 1 },
      { planes: 1, turn: [1, 2] },
      { planes: 0 },
      { planes: 1, traffic: 1 },
      { planes: 1 },
      { planes: 1 }
    ]
  },
  [Scenario.LhrYellow]: {
    box: Box.Base,
    airport: Airport.LHR,
    difficulty: Difficulty.Yellow,
    modules: [Module.Intern],
    abilities: 0,
    altitude: AltitudeTrack.GreenYellow,
    approach: [{ planes: 1, traffic: 2 }, { planes: 1 }, { planes: 1, traffic: 1 }, { planes: 2, traffic: 1 }, { planes: 1, traffic: 1 }, { planes: 2 }]
  },
  [Scenario.TguYellow]: {
    box: Box.Base,
    airport: Airport.TGU,
    difficulty: Difficulty.Yellow,
    modules: [Module.Kerosene],
    abilities: 2,
    altitude: AltitudeTrack.GreenYellow,
    approach: [{ planes: 0, traffic: 3 }, { planes: 1, turn: [-2, -1] }, { planes: 1, turn: [-1, 0] }, { planes: 1, turn: [-2, -1] }, { planes: 1 }]
  },
  [Scenario.GigYellow]: {
    box: Box.Base,
    airport: Airport.GIG,
    difficulty: Difficulty.Yellow,
    modules: [Module.Wind],
    abilities: 1,
    altitude: AltitudeTrack.GreenYellow,
    approach: [{ planes: 0, traffic: 2 }, { planes: 0 }, { planes: 2 }, { planes: 1, traffic: 1 }, { planes: 2, traffic: 1 }, { planes: 3 }, { planes: 1 }]
  },
  [Scenario.KefYellow]: {
    box: Box.Base,
    airport: Airport.KEF,
    difficulty: Difficulty.Yellow,
    modules: [Module.IceBrakes],
    abilities: 1,
    altitude: AltitudeTrack.GreenYellow,
    approach: [{ planes: 0, traffic: 2 }, { planes: 0 }, { planes: 1, traffic: 1 }, { planes: 1 }, { planes: 1, traffic: 1 }, { planes: 0 }]
  },
  [Scenario.PrgYellow]: {
    box: Box.Base,
    airport: Airport.PRG,
    difficulty: Difficulty.Yellow,
    modules: [Module.KeroseneLeak],
    abilities: 2,
    altitude: AltitudeTrack.GreenYellow,
    approach: [{ planes: 0 }, { planes: 0 }, { planes: 1 }, { planes: 3, traffic: 1 }, { planes: 0 }, { planes: 3, traffic: 1 }, { planes: 2 }, { planes: 3 }]
  },
  [Scenario.KulYellow]: {
    box: Box.Base,
    airport: Airport.KUL,
    difficulty: Difficulty.Yellow,
    modules: [Module.Kerosene],
    abilities: 1,
    altitude: AltitudeTrack.GreenYellow,
    approach: [
      { planes: 0, traffic: 2 },
      { planes: 0, turn: [1, 2] },
      { planes: 1 },
      { planes: 1, traffic: 1, turn: [0, 1] },
      { planes: 0, turn: [1, 2] },
      { planes: 1 },
      { planes: 1, turn: [1, 2] },
      { planes: 1 }
    ]
  },
  [Scenario.AtlYellow]: {
    box: Box.Base,
    airport: Airport.ATL,
    difficulty: Difficulty.Yellow,
    modules: [Module.KeroseneLeak],
    abilities: 1,
    altitude: AltitudeTrack.GreenYellow,
    approach: [
      { planes: 0, traffic: 1 },
      { planes: 1, traffic: 1 },
      { planes: 0, turn: [-1, 0, 1] },
      { planes: 2, traffic: 2 },
      { planes: 2, traffic: 1 },
      { planes: 1 },
      { planes: 3, turn: [1, 2] },
      { planes: 1 }
    ]
  },
  [Scenario.GigRed]: {
    box: Box.Base,
    airport: Airport.GIG,
    difficulty: Difficulty.Red,
    modules: [Module.Wind, Module.KeroseneLeak],
    abilities: 2,
    altitude: AltitudeTrack.RedBlack,
    approach: [{ planes: 0, traffic: 3 }, { planes: 1 }, { planes: 2, traffic: 1 }, { planes: 2 }, { planes: 1, traffic: 1 }, { planes: 1 }, { planes: 2 }]
  },
  [Scenario.HndRed]: {
    box: Box.Base,
    airport: Airport.HND,
    difficulty: Difficulty.Red,
    modules: [Module.Kerosene, Module.Intern],
    abilities: 1,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 1, traffic: 3 },
      { planes: 0, turn: [-1, 0] },
      { planes: 1 },
      { planes: 1, traffic: 1, turn: [-2, -1] },
      { planes: 1, traffic: 1, turn: [-1, 0] },
      { planes: 2, traffic: 1 },
      { planes: 1, turn: [-2, -1] },
      { planes: 1 }
    ]
  },
  [Scenario.PbhRed]: {
    box: Box.Base,
    airport: Airport.PBH,
    difficulty: Difficulty.Red,
    modules: [Module.Kerosene, Module.RealTime],
    abilities: 2,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 0, traffic: 3 },
      { planes: 1 },
      { planes: 1, turn: [-2, -1] },
      { planes: 1, traffic: 1, turn: [-2, -1, 0] },
      { planes: 1, turn: [1, 2] },
      { planes: 1 }
    ]
  },
  [Scenario.OslRed]: {
    box: Box.Base,
    airport: Airport.OSL,
    difficulty: Difficulty.Red,
    modules: [Module.KeroseneLeak, Module.IceBrakes],
    abilities: 2,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 1, traffic: 3 },
      { planes: 0 },
      { planes: 1, traffic: 1 },
      { planes: 0 },
      { planes: 0, traffic: 1 },
      { planes: 1 },
      { planes: 0, traffic: 1 },
      { planes: 0 }
    ]
  },
  [Scenario.TguRed]: {
    box: Box.Base,
    airport: Airport.TGU,
    difficulty: Difficulty.Red,
    modules: [Module.Kerosene, Module.Wind],
    abilities: 2,
    altitude: AltitudeTrack.RedBlack,
    approach: [{ planes: 0, traffic: 3 }, { planes: 1, turn: [-2, -1] }, { planes: 1, traffic: 2, turn: [-1, 0] }, { planes: 1, turn: [-2, -1] }, { planes: 2 }]
  },
  [Scenario.KefBlack]: {
    box: Box.Base,
    airport: Airport.KEF,
    difficulty: Difficulty.Black,
    modules: [Module.Wind, Module.IceBrakes],
    abilities: 2,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 0, traffic: 2 },
      { planes: 0, turn: [-2, -1, 0] },
      { planes: 2, traffic: 1 },
      { planes: 1, turn: [0, 1, 2] },
      { planes: 1, turn: [-1, 0, 1] },
      { planes: 0 }
    ]
  },
  [Scenario.KulBlack]: {
    box: Box.Base,
    airport: Airport.KUL,
    difficulty: Difficulty.Black,
    modules: [Module.Kerosene, Module.RealTime],
    abilities: 2,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 0, traffic: 3 },
      { planes: 0, turn: [0, 1] },
      { planes: 1, traffic: 1 },
      { planes: 0, turn: [-2] },
      { planes: 1, turn: [-1, 0] },
      { planes: 1, traffic: 1, turn: [0, 1] },
      { planes: 1, turn: [1, 2] },
      { planes: 1 }
    ]
  },
  [Scenario.PbhBlack]: {
    box: Box.Base,
    airport: Airport.PBH,
    difficulty: Difficulty.Black,
    modules: [Module.Kerosene, Module.RealTime],
    abilities: 2,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 1, traffic: 3 },
      { planes: 0 },
      { planes: 1, traffic: 1, turn: [-2, -1] },
      { planes: 1, traffic: 1, turn: [-2, -1] },
      { planes: 1, traffic: 1, turn: [2] },
      { planes: 1 }
    ]
  },
  [Scenario.TurbulenceCptGreen]: {
    box: Box.Turbulence,
    airport: Airport.CPT,
    difficulty: Difficulty.Green,
    modules: [Module.Kerosene],
    abilities: 1,
    altitude: AltitudeTrack.TrackB,
    approach: [
      { planes: 0, traffic: 2 },
      { planes: 1 },
      { planes: 1, turn: [-2, -1, 0] },
      { planes: 1 },
      { planes: 0, turn: [-2, -1, 0] },
      { planes: 1 },
      { planes: 1 }
    ]
  },
  [Scenario.TurbulenceSydGreen]: {
    box: Box.Turbulence,
    airport: Airport.SYD,
    difficulty: Difficulty.Green,
    modules: [Module.Alarms],
    abilities: 1,
    altitude: AltitudeTrack.GreenYellow,
    approach: [
      { planes: 0, traffic: 3, alarms: 1 },
      { planes: 0, alarms: 1 },
      { planes: 0, turn: [1, 2], alarms: 1 },
      { planes: 1 },
      { planes: 1, alarms: 1 },
      { planes: 0, turn: [1, 2], alarms: 1 },
      { planes: 1, alarms: 1 },
      { planes: 1 }
    ]
  },
  [Scenario.TurbulencePekGreen]: {
    box: Box.Turbulence,
    airport: Airport.PEK,
    difficulty: Difficulty.Green,
    modules: [],
    abilities: 1,
    altitude: AltitudeTrack.TrackA,
    approach: [{ planes: 0, traffic: 3 }, { planes: 1, turn: [-2, -1, 0] }, { planes: 1 }, { planes: 2, turn: [0, 1, 2] }, { planes: 2 }, { planes: 2 }]
  },
  [Scenario.TurbulenceKbpYellow]: {
    box: Box.Turbulence,
    airport: Airport.KBP,
    difficulty: Difficulty.Yellow,
    modules: [],
    abilities: 2,
    altitude: AltitudeTrack.GreenYellow,
    approach: [
      { planes: 0, traffic: 3 },
      { planes: 1 },
      { planes: 0, traffic: 1 },
      { planes: 2, traffic: 1, turn: [0, 1] },
      { planes: 1 },
      { planes: 1, traffic: 1, turn: [-1, 0], silence: true },
      { planes: 1, silence: true },
      { planes: 1, silence: true }
    ]
  },
  [Scenario.TurbulenceTerYellow]: {
    box: Box.Turbulence,
    airport: Airport.TER,
    difficulty: Difficulty.Yellow,
    modules: [Module.Gliding, Module.IceBrakes],
    abilities: 2,
    altitude: AltitudeTrack.GreenYellow,
    approach: [
      { planes: 0, traffic: 3, turn: [-2, -1] },
      { planes: 0, turn: [0, 1, 2] },
      { planes: 0, turn: [-2, -1] },
      { planes: 0, turn: [1, 2] },
      { planes: 1, turn: [-2, -1, 0] },
      { planes: 1, turn: [1, 2] },
      { planes: 1 }
    ]
  },
  [Scenario.TurbulenceSxmYellow]: {
    box: Box.Turbulence,
    airport: Airport.SXM,
    difficulty: Difficulty.Yellow,
    modules: [Module.Start5000, Module.Intern],
    abilities: 0,
    altitude: AltitudeTrack.TrackB,
    approach: [{ planes: 0, traffic: 3, turn: [-2, -1] }, { planes: 1 }, { planes: 1, traffic: 1, turn: [-2, -1] }, { planes: 2, traffic: 1 }, { planes: 2 }]
  },
  [Scenario.TurbulenceDusYellow]: {
    box: Box.Turbulence,
    airport: Airport.DUS,
    difficulty: Difficulty.Yellow,
    modules: [Module.KeroseneLeak],
    abilities: 2,
    altitude: AltitudeTrack.TrackA,
    approach: [
      { planes: 0, traffic: 3 },
      { planes: 1 },
      { planes: 1 },
      { planes: 2, turn: [-1, 0, 1] },
      { planes: 1 },
      { planes: 2, traffic: 2, turn: [-1, 0, 1] },
      { planes: 1 },
      { planes: 1 }
    ]
  },
  [Scenario.TurbulenceMadYellow]: {
    box: Box.Turbulence,
    airport: Airport.MAD,
    difficulty: Difficulty.Yellow,
    modules: [Module.Start5000, Module.Intern],
    abilities: 1,
    altitude: AltitudeTrack.GreenYellow,
    approach: [
      { planes: 0, traffic: 4 },
      { planes: 1, turn: [0, 1] },
      { planes: 0, traffic: 1, turn: [-1, 0] },
      { planes: 1 },
      { planes: 1, traffic: 1, turn: [-2, -1] },
      { planes: 1 },
      { planes: 2 }
    ]
  },
  [Scenario.TurbulenceWawYellow]: {
    box: Box.Turbulence,
    airport: Airport.WAW,
    difficulty: Difficulty.Yellow,
    modules: [Module.BellyLanding, Module.Alarms, Module.Kerosene],
    abilities: 1,
    altitude: AltitudeTrack.GreenYellow,
    approach: [
      { planes: 0, traffic: 2, turn: [1, 2] },
      { planes: 0, turn: [-2, -1, 0], alarms: 1 },
      { planes: 0, traffic: 1, turn: [0, 1, 2], alarms: 1 },
      { planes: 1, alarms: 1 },
      { planes: 2 }
    ]
  },
  [Scenario.TurbulenceSxmRed]: {
    box: Box.Turbulence,
    airport: Airport.SXM,
    difficulty: Difficulty.Red,
    modules: [Module.Start5000, Module.Kerosene, Module.Intern],
    abilities: 0,
    altitude: AltitudeTrack.TrackD,
    approach: [{ planes: 0, traffic: 3, turn: [-2, -1] }, { planes: 0 }, { planes: 1, turn: [-2] }, { planes: 1 }, { planes: 2 }]
  },
  [Scenario.TurbulenceSydRed]: {
    box: Box.Turbulence,
    airport: Airport.SYD,
    difficulty: Difficulty.Red,
    modules: [Module.Alarms],
    abilities: 2,
    altitude: AltitudeTrack.TrackC,
    approach: [
      { planes: 0, traffic: 4, alarms: 2 },
      { planes: 0, turn: [1, 2], alarms: 1 },
      { planes: 0, alarms: 1 },
      { planes: 1, turn: [1, 2] },
      { planes: 1, alarms: 1 },
      { planes: 1, turn: [1, 2], alarms: 1 },
      { planes: 1, alarms: 1 },
      { planes: 1 }
    ]
  },
  [Scenario.TurbulenceWawRed]: {
    box: Box.Turbulence,
    airport: Airport.WAW,
    difficulty: Difficulty.Red,
    modules: [Module.BellyLanding, Module.Alarms, Module.Kerosene, Module.Wind],
    abilities: 1,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 0, traffic: 3, turn: [1, 2] },
      { planes: 1, turn: [-2, -1], alarms: 1 },
      { planes: 1, turn: [1], alarms: 1 },
      { planes: 1, alarms: 1 },
      { planes: 1 }
    ]
  },
  [Scenario.TurbulenceDusRed]: {
    box: Box.Turbulence,
    airport: Airport.DUS,
    difficulty: Difficulty.Red,
    modules: [Module.KeroseneLeak, Module.RealTime],
    abilities: 1,
    altitude: AltitudeTrack.TrackC,
    approach: [
      { planes: 1, traffic: 2 },
      { planes: 0, turn: [1] },
      { planes: 0, traffic: 1 },
      { planes: 1, traffic: 2, turn: [-2, -1] },
      { planes: 2 },
      { planes: 1, traffic: 1, turn: [1, 2] },
      { planes: 3 },
      { planes: 2 }
    ]
  },
  [Scenario.TurbulenceNzirRed]: {
    box: Box.Turbulence,
    airport: Airport.NZIR,
    difficulty: Difficulty.Red,
    modules: [Module.Headwind, Module.IceBrakes],
    abilities: 1,
    altitude: AltitudeTrack.RedBlack,
    penguins: true,
    approach: [
      { planes: 0, traffic: 3 },
      { planes: 0, turn: [-2, -1] },
      { planes: 0 },
      { planes: 1 },
      { planes: 0, turn: [0, 1] },
      { planes: 0 },
      { planes: 1 },
      { planes: 1 }
    ]
  },
  [Scenario.TurbulencePekRed]: {
    box: Box.Turbulence,
    airport: Airport.PEK,
    difficulty: Difficulty.Red,
    modules: [Module.Wind],
    abilities: 1,
    altitude: AltitudeTrack.TrackC,
    approach: [
      { planes: 1, traffic: 3 },
      { planes: 1, turn: [-2, -1] },
      { planes: 1, traffic: 1, turn: [0, 1] },
      { planes: 1, traffic: 1, turn: [1, 2] },
      { planes: 2 },
      { planes: 2 }
    ]
  },
  [Scenario.TurbulenceCptBlack]: {
    box: Box.Turbulence,
    airport: Airport.CPT,
    difficulty: Difficulty.Black,
    modules: [Module.Alarms, Module.Wind, Module.Intern],
    abilities: 0,
    altitude: AltitudeTrack.TrackD,
    approach: [
      { planes: 0, traffic: 3, turn: [2], alarms: 1 },
      { planes: 0, alarms: 2 },
      { planes: 1, turn: [-2, -1], alarms: 1 },
      { planes: 1, alarms: 1 },
      { planes: 1, turn: [-2], alarms: 1 },
      { planes: 1, alarms: 1 },
      { planes: 1 }
    ]
  },
  [Scenario.TurbulenceMadBlack]: {
    box: Box.Turbulence,
    airport: Airport.MAD,
    difficulty: Difficulty.Black,
    modules: [Module.Start5000, Module.Kerosene, Module.RealTime],
    abilities: 1,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 0, traffic: 3, turn: [1, 2] },
      { planes: 0 },
      { planes: 0, traffic: 1, turn: [-1] },
      { planes: 1 },
      { planes: 1, turn: [-2, -1] },
      { planes: 1, traffic: 1 },
      { planes: 1 }
    ]
  },
  [Scenario.TurbulenceTerBlack]: {
    box: Box.Turbulence,
    airport: Airport.TER,
    difficulty: Difficulty.Black,
    modules: [Module.Gliding, Module.IceBrakes],
    abilities: 1,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 0, traffic: 4, turn: [-2, -1] },
      { planes: 0, turn: [1, 2] },
      { planes: 0, turn: [-2, -1] },
      { planes: 1, turn: [1, 2] },
      { planes: 1, turn: [-2, -1] },
      { planes: 1, turn: [1, 2] },
      { planes: 1 }
    ]
  },
  [Scenario.TurbulenceKbpBlack]: {
    box: Box.Turbulence,
    airport: Airport.KBP,
    difficulty: Difficulty.Black,
    modules: [Module.Alarms],
    abilities: 2,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 0, traffic: 2, alarms: 2 },
      { planes: 1, traffic: 1, turn: [-2, -1] },
      { planes: 1, alarms: 1 },
      { planes: 1, traffic: 1, turn: [-2, -1], alarms: 1, silence: true },
      { planes: 1, turn: [-1], alarms: 1, silence: true },
      { planes: 1, traffic: 1, silence: true },
      { planes: 1, alarms: 1, silence: true },
      { planes: 1, silence: true }
    ]
  },
  [Scenario.TurbulenceNzirBlack]: {
    box: Box.Turbulence,
    airport: Airport.NZIR,
    difficulty: Difficulty.Black,
    modules: [Module.Kerosene, Module.Headwind, Module.IceBrakes, Module.Intern],
    abilities: 0,
    altitude: AltitudeTrack.RedBlack,
    penguins: true,
    approach: [
      { planes: 0, traffic: 2 },
      { planes: 0 },
      { planes: 0, turn: [-1, 0] },
      { planes: 0 },
      { planes: 0, turn: [1, 2] },
      { planes: 0 },
      { planes: 1, turn: [-1, 0] },
      { planes: 1 }
    ]
  },
  [Scenario.PromoBlqGreen]: {
    box: Box.Promo,
    airport: Airport.BLQ,
    difficulty: Difficulty.Green,
    modules: [Module.KeroseneLeak],
    abilities: 0,
    altitude: AltitudeTrack.GreenYellow,
    approach: [{ planes: 1, traffic: 3 }, { planes: 1, turn: [-1, 0] }, { planes: 1, traffic: 1 }, { planes: 1, turn: [0, 1] }, { planes: 2 }, { planes: 2 }]
  },
  [Scenario.PromoLgaYellow]: {
    box: Box.Promo,
    airport: Airport.LGA,
    difficulty: Difficulty.Yellow,
    modules: [Module.IceBrakes],
    abilities: 2,
    altitude: AltitudeTrack.GreenYellow,
    approach: [
      { planes: 0, traffic: 1 },
      { planes: 0, turn: [0, 1, 2] },
      { planes: 0, traffic: 1 },
      { planes: 1, turn: [-2, -1, 0] },
      { planes: 2, traffic: 1 },
      { planes: 1 },
      { planes: 1 }
    ]
  },
  [Scenario.PromoCdgYellow]: {
    box: Box.Promo,
    airport: Airport.CDG,
    difficulty: Difficulty.Yellow,
    modules: [Module.Wind, Module.Intern],
    abilities: 0,
    altitude: AltitudeTrack.GreenYellow,
    approach: [
      { planes: 0, traffic: 3 },
      { planes: 1 },
      { planes: 0 },
      { planes: 0, traffic: 1 },
      { planes: 2, traffic: 1 },
      { planes: 2, traffic: 1 },
      { planes: 1 },
      { planes: 2 }
    ]
  },
  [Scenario.PromoDusYellow]: {
    box: Box.Promo,
    airport: Airport.DUS,
    difficulty: Difficulty.Yellow,
    modules: [Module.KeroseneLeak],
    abilities: 2,
    altitude: AltitudeTrack.GreenYellow,
    approach: [
      { planes: 0, traffic: 3 },
      { planes: 1 },
      { planes: 1 },
      { planes: 2, turn: [-1, 0, 1] },
      { planes: 1 },
      { planes: 2, traffic: 2, turn: [-1, 0, 1] },
      { planes: 1 },
      { planes: 1 }
    ]
  },
  [Scenario.PromoBudYellow]: {
    box: Box.Promo,
    airport: Airport.BUD,
    difficulty: Difficulty.Yellow,
    modules: [Module.Wind],
    abilities: 0,
    altitude: AltitudeTrack.GreenYellow,
    approach: [{ planes: 0, traffic: 3 }, { planes: 1 }, { planes: 1, turn: [0, 1] }, { planes: 2, traffic: 1 }, { planes: 1, turn: [-2, -1] }, { planes: 2 }]
  },
  [Scenario.PromoKbpYellow]: {
    box: Box.Promo,
    airport: Airport.KBP,
    difficulty: Difficulty.Yellow,
    modules: [Module.KeroseneLeak, Module.TotalTrust],
    abilities: 2,
    altitude: AltitudeTrack.GreenYellow,
    approach: [
      { planes: 0, traffic: 3 },
      { planes: 2 },
      { planes: 0, traffic: 1 },
      { planes: 2, traffic: 1, turn: [0, 1] },
      { planes: 1 },
      { planes: 1, traffic: 1, turn: [-1, 0] },
      { planes: 1 },
      { planes: 1 }
    ]
  },
  [Scenario.PromoPekYellow]: {
    box: Box.Promo,
    airport: Airport.PEK,
    difficulty: Difficulty.Yellow,
    modules: [Module.Wind],
    abilities: 1,
    altitude: AltitudeTrack.GreenYellow,
    approach: [
      { planes: 0, traffic: 3 },
      { planes: 1, turn: [-2, -1, 0] },
      { planes: 2 },
      { planes: 2, traffic: 1, turn: [0, 1, 2] },
      { planes: 1 },
      { planes: 2 }
    ]
  },
  [Scenario.PromoMadYellow]: {
    box: Box.Promo,
    airport: Airport.MAD,
    difficulty: Difficulty.Yellow,
    modules: [Module.Start5000, Module.Intern],
    abilities: 0,
    altitude: AltitudeTrack.GreenYellow,
    approach: [
      { planes: 0, traffic: 4 },
      { planes: 1, turn: [0, 1] },
      { planes: 0, traffic: 1, turn: [-1, 0] },
      { planes: 1 },
      { planes: 1, traffic: 1, turn: [-2, -1] },
      { planes: 1 },
      { planes: 2 }
    ]
  },
  [Scenario.PromoWawYellow]: {
    box: Box.Promo,
    airport: Airport.WAW,
    difficulty: Difficulty.Yellow,
    modules: [Module.StuckGear, Module.Kerosene],
    abilities: 1,
    altitude: AltitudeTrack.GreenYellow,
    approach: [
      { planes: 0, traffic: 2, turn: [1, 2] },
      { planes: 1, turn: [-2, -1, 0] },
      { planes: 1, traffic: 1, turn: [0, 1, 2] },
      { planes: 1 },
      { planes: 2 }
    ]
  },
  [Scenario.PromoCdgRed]: {
    box: Box.Promo,
    airport: Airport.CDG,
    difficulty: Difficulty.Red,
    modules: [Module.Kerosene, Module.Wind, Module.Intern],
    abilities: 0,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 1, traffic: 2 },
      { planes: 0 },
      { planes: 0 },
      { planes: 0, traffic: 1, turn: [-2, -1] },
      { planes: 1 },
      { planes: 1, traffic: 1, turn: [1, 2] },
      { planes: 2 },
      { planes: 1 }
    ]
  },
  [Scenario.PromoBlqRed]: {
    box: Box.Promo,
    airport: Airport.BLQ,
    difficulty: Difficulty.Red,
    modules: [Module.Kerosene],
    abilities: 1,
    altitude: AltitudeTrack.RedBlack,
    approach: [{ planes: 1, traffic: 3 }, { planes: 1, turn: [0] }, { planes: 2 }, { planes: 1, turn: [0] }, { planes: 1 }, { planes: 2 }]
  },
  [Scenario.PromoBudRed]: {
    box: Box.Promo,
    airport: Airport.BUD,
    difficulty: Difficulty.Red,
    modules: [Module.Wind, Module.Start5000],
    abilities: 2,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 1, traffic: 4 },
      { planes: 1 },
      { planes: 1, traffic: 1, turn: [0, 1] },
      { planes: 1, traffic: 1, turn: [1, 2] },
      { planes: 1, turn: [-2, -1] },
      { planes: 1 }
    ]
  },
  [Scenario.PromoNzirRed]: {
    box: Box.Promo,
    airport: Airport.NZIR,
    difficulty: Difficulty.Red,
    modules: [Module.Headwind, Module.IceBrakes],
    abilities: 1,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 0, traffic: 3 },
      { planes: 0, turn: [-2, -1] },
      { planes: 0 },
      { planes: 1 },
      { planes: 1, turn: [0, 1] },
      { planes: 1 },
      { planes: 0 },
      { planes: 0 }
    ]
  },
  [Scenario.PromoWawRed]: {
    box: Box.Promo,
    airport: Airport.WAW,
    difficulty: Difficulty.Red,
    modules: [Module.StuckGear, Module.Wind],
    abilities: 1,
    altitude: AltitudeTrack.RedBlack,
    approach: [{ planes: 0, traffic: 3, turn: [1, 2] }, { planes: 1, turn: [-2, -1, 0] }, { planes: 2, turn: [1] }, { planes: 2 }, { planes: 2 }]
  },
  [Scenario.PromoLgaBlack]: {
    box: Box.Promo,
    airport: Airport.LGA,
    difficulty: Difficulty.Black,
    modules: [Module.Kerosene, Module.IceBrakes],
    abilities: 1,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 0, turn: [0, 1, 2] },
      { planes: 0 },
      { planes: 0, traffic: 1, turn: [1, 2] },
      { planes: 0 },
      { planes: 1, traffic: 1, turn: [-2, -1] },
      { planes: 1 },
      { planes: 0 }
    ]
  },
  [Scenario.PromoDusBlack]: {
    box: Box.Promo,
    airport: Airport.DUS,
    difficulty: Difficulty.Black,
    modules: [Module.RealTime, Module.KeroseneLeak],
    abilities: 1,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 1, traffic: 2 },
      { planes: 0, turn: [0] },
      { planes: 0, traffic: 1 },
      { planes: 1, traffic: 2, turn: [-2, -1] },
      { planes: 2 },
      { planes: 1, traffic: 1, turn: [1, 2] },
      { planes: 3 },
      { planes: 2 }
    ]
  },
  [Scenario.PromoNzirBlack]: {
    box: Box.Promo,
    airport: Airport.NZIR,
    difficulty: Difficulty.Black,
    modules: [Module.Headwind, Module.IceBrakes, Module.Kerosene, Module.Intern],
    abilities: 0,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 0, traffic: 2 },
      { planes: 1 },
      { planes: 0, turn: [-1, 0] },
      { planes: 0 },
      { planes: 0, turn: [1, 2] },
      { planes: 0 },
      { planes: 0, turn: [-1, 0] },
      { planes: 0 }
    ]
  },
  [Scenario.PromoKbpBlack]: {
    box: Box.Promo,
    airport: Airport.KBP,
    difficulty: Difficulty.Black,
    modules: [Module.TotalTrust, Module.IceBrakes],
    abilities: 2,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 0, traffic: 2 },
      { planes: 1, traffic: 1, turn: [-1, 0] },
      { planes: 1 },
      { planes: 1, traffic: 1, turn: [-2, -1] },
      { planes: 1, turn: [-1] },
      { planes: 1, traffic: 1 },
      { planes: 1 },
      { planes: 1 }
    ]
  },
  [Scenario.PromoPekBlack]: {
    box: Box.Promo,
    airport: Airport.PEK,
    difficulty: Difficulty.Black,
    modules: [Module.Wind, Module.Kerosene],
    abilities: 1,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 1, traffic: 4 },
      { planes: 1, turn: [-2, -1] },
      { planes: 1, traffic: 1, turn: [0, 1] },
      { planes: 1, traffic: 1, turn: [1, 2] },
      { planes: 1 },
      { planes: 1 }
    ]
  },
  [Scenario.PromoMadBlack]: {
    box: Box.Promo,
    airport: Airport.MAD,
    difficulty: Difficulty.Black,
    modules: [Module.Start5000, Module.Kerosene, Module.RealTime],
    abilities: 1,
    altitude: AltitudeTrack.RedBlack,
    approach: [
      { planes: 0, traffic: 3, turn: [1, 2] },
      { planes: 0 },
      { planes: 0, traffic: 1, turn: [-1] },
      { planes: 1 },
      { planes: 1, turn: [-2, -1] },
      { planes: 1, traffic: 1 },
      { planes: 1 }
    ]
  }
}
