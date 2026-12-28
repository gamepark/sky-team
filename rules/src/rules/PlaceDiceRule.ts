import { CustomMove, isCustomMoveType, isDeleteItemType, isMoveItemType, ItemMove, MaterialMove } from '@gamepark/rules-api'
import { Ability } from '../material/Ability'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { PlayerRole } from '../PlayerRole'
import { CustomMoveType } from './CustomMoveType'
import { Memory } from './Memory'
import { PlacementRule } from './PlacementRule'
import { RuleId } from './RuleId'

export class PlaceDiceRule extends PlacementRule {
  /** A player who has no space left for their dice is skipped */
  onRuleStart(): MaterialMove[] {
    // The dice of the other player are hidden: only the server and this player know
    if (
      this.flight
        .getPlayerDice(this.player)
        .getItems()
        .some((die) => die.location.rotation === undefined)
    )
      return []
    if (this.canPlace(this.player)) return []
    if (this.flight.getDiceToPlay(this.nextPlayer) > 0 && this.canPlace(this.nextPlayer)) return [this.startPlayerTurn(RuleId.PlaceDice, this.nextPlayer)]
    return [this.startRule(RuleId.RoundEnd)]
  }

  canPlace(player: PlayerRole) {
    return this.getDicePlacements(player).length > 0
  }

  /** Any player can spend a reroll token or use an ability at any time during the round, even when it is not their turn */
  getLegalMoves(player: PlayerRole): MaterialMove[] {
    return [...super.getLegalMoves(player), ...this.flight.rerollTokens.deleteItems(1), ...this.getAdaptationMoves(player), ...this.getSwapMoves(player)]
  }

  getPlayerMoves(): MaterialMove[] {
    return [...this.getDicePlacements(this.player), ...this.anticipationMoves]
  }

  get anticipationMoves(): MaterialMove[] {
    const isFirstDie = this.player === this.flight.firstPlayer && this.remind(Memory.LastPlayer) === undefined
    if (!isFirstDie || !this.flight.hasAbility(Ability.Anticipation) || this.flight.isUsed(Ability.Anticipation)) return []
    return this.flight
      .getPlayerDice(this.player)
      .getIndexes()
      .map((index) => this.customMove(CustomMoveType.Anticipate, index))
  }

  getAdaptationMoves(player: PlayerRole): MaterialMove[] {
    if (!this.flight.hasAbility(Ability.Adaptation) || this.flight.hasAdapted(player)) return []
    return this.flight.getPlayerDice(player).moveItems(({ location }) => ({ ...location, rotation: 7 - location.rotation! }))
  }

  /** The other player must be able to exchange a die too */
  getSwapMoves(player: PlayerRole): MaterialMove[] {
    if (!this.flight.hasAbility(Ability.WorkingTogether) || this.flight.isUsed(Ability.WorkingTogether)) return []
    if (this.game.players.some((player) => !this.flight.getPlayerDice(player).length)) return []
    return this.flight.getPlayerDice(player).moveItems(({ location }) => ({ type: LocationType.SwapSpace, player, rotation: location.rotation }))
  }

  onCustomMove(move: CustomMove): MaterialMove[] {
    if (!isCustomMoveType(CustomMoveType.Anticipate)(move)) return super.onCustomMove(move)
    this.use(Ability.Anticipation)
    return [
      this.material(MaterialType.Die)
        .index(move.data as number)
        .rollItem()
    ]
  }

  use(ability: Ability) {
    this.memorize<Ability[]>(Memory.UsedAbilities, (used = []) => [...used, ability])
  }

  afterItemMove(move: ItemMove): MaterialMove[] {
    if (isDeleteItemType(MaterialType.RerollToken)(move)) {
      this.memorize(Memory.InterruptedPlayer, this.player)
      return [
        this.startSimultaneousRule(
          RuleId.Reroll,
          this.game.players.filter((player) => this.flight.getPlayerDice(player).length > 0)
        )
      ]
    }
    if (isMoveItemType(MaterialType.Die)(move)) {
      const player = move.location.player as PlayerRole
      if (move.location.type === LocationType.PlayerDice) {
        this.memorize(Memory.Adapted, true, player)
      } else if (move.location.type === LocationType.SwapSpace) {
        this.use(Ability.WorkingTogether)
        this.memorize(Memory.InterruptedPlayer, this.player)
        return [
          this.startPlayerTurn(
            RuleId.SwapDice,
            this.game.players.find((other) => other !== player)!
          )
        ]
      }
    }
    return super.afterItemMove(move)
  }
}
