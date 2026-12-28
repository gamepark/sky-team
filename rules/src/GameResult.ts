/** How the game ended: the players win or lose together */
export enum GameResult {
  Landed = 1,
  Spin,
  Collision,
  Overshoot,
  MissingMandatoryDice,
  CrashBeforeAirport,
  TooFast,
  LandingFailed,
  MissedTurn,
  OutOfKerosene,
  InternNotTrained,
  BrakesNotDeployed
}
