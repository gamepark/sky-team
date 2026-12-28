export enum CustomMoveType {
  /** The 60 seconds of a real time round are over */
  TimeUp = 1,
  /** Anticipation: the data is the index of the die to roll again */
  Anticipate,
  /** Before the flight: the data is the ability */
  ChooseAbility,
  RemoveAbility
}
