export enum Memory {
  /** The player whose turn was interrupted by a reroll or an exchange of dice */
  InterruptedPlayer = 1,
  Result,
  /** The last player who placed one of their dice */
  LastPlayer,
  /** The intern space where a die was just placed */
  InternSpace,
  /** The abilities used during this round, when they are limited to one use per round */
  UsedAbilities,
  /** Per player: true once they used Adaptation */
  Adapted,
  /** The abilities the players are choosing before the flight. Their cards come on the table once both players agree. */
  ChosenAbilities
}
