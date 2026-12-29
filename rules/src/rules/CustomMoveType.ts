export enum CustomMoveType {
  /** Anticipation: the data is the index of the die to roll again */
  Anticipate = 1,
  /** Before the flight: the data is the ability */
  ChooseAbility,
  RemoveAbility
}
