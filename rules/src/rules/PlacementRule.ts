import { CustomMove, isCustomMoveType, isMoveItemType, ItemMove, MaterialMove, PlayerTurnRule } from '@gamepark/rules-api'
import { Ability } from '../material/Ability'
import { trafficDie } from '../material/constants'
import { DiceSpace, DiceSpaces, PanelAction } from '../material/DiceSpace'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { PlayerRole } from '../PlayerRole'
import { CustomMoveType } from './CustomMoveType'
import { ActionResolver } from './helpers/ActionResolver'
import { FlightHelper } from './helpers/FlightHelper'
import { getTimeUpMoves } from './helpers/realTime'
import { Memory } from './Memory'
import { RuleId } from './RuleId'

const dieValues = [1, 2, 3, 4, 5, 6]

/** A player places something on a die space: one of their dice, an intern token or the traffic die */
export abstract class PlacementRule extends PlayerTurnRule<PlayerRole, MaterialType, LocationType> {
  flight = new FlightHelper(this.game)
  resolver = new ActionResolver(this.game)

  getLegalMoves(player: PlayerRole): MaterialMove[] {
    return [...super.getLegalMoves(player), ...getTimeUpMoves(this.game)]
  }

  onCustomMove(move: CustomMove): MaterialMove[] {
    return isCustomMoveType(CustomMoveType.TimeUp)(move) ? [this.startRule(RuleId.RoundEnd)] : []
  }

  /** The spaces where something can be placed. The traffic die ignores their color. */
  getFreeSpaces(player?: PlayerRole): DiceSpace[] {
    return this.flight.spaces.filter((space) => {
      const { action, player: owner, previous, values } = DiceSpaces[space]
      if (player !== undefined && owner !== undefined && owner !== player) return false
      if (previous !== undefined && !this.flight.isDeployed(previous)) return false
      if (action === PanelAction.IceBrakes && !this.flight.currentIceBrakes.includes(space)) return false
      if (action === PanelAction.Alarm && !this.flight.getActiveAlarm(values![0]).length) return false
      return !this.flight.isOccupied(space)
    })
  }

  /** Dice of the player, with the coffee that can change their value */
  getDicePlacements(player: PlayerRole, dice = this.flight.getPlayerDice(player), spaces = this.getFreeSpaces(player)): MaterialMove[] {
    const coffees = this.flight.coffees.getQuantity()
    return spaces.flatMap((space) =>
      dieValues
        .filter((value) => this.isValueAllowed(space, value, player))
        .flatMap((value) =>
          dice.filter((die) => Math.abs(die.location.rotation! - value) <= coffees).moveItems({ type: LocationType.DiceSpace, id: space, rotation: value })
        )
    )
  }

  isValueAllowed(space: DiceSpace, value: number, player: PlayerRole) {
    if (DiceSpaces[space].action === PanelAction.Intern) {
      const token = this.flight.getInternToken(space).getItem<number>()
      return token !== undefined && token.id !== value && this.getInternSpaces(player, token.id).length > 0
    }
    return DiceSpaces[space].values?.includes(value) ?? true
  }

  /** Where the player can use an intern token */
  getInternSpaces(player: PlayerRole, value: number) {
    const excluded = [PanelAction.Concentration, PanelAction.Intern, PanelAction.Alarm]
    return this.getFreeSpaces(player).filter((space) => {
      const { action, values } = DiceSpaces[space]
      return !excluded.includes(action) && (values?.includes(value) ?? true)
    })
  }

  beforeItemMove(move: ItemMove): MaterialMove[] {
    if (!isMoveItemType(MaterialType.Die)(move) || move.location.type !== LocationType.DiceSpace) return []
    const rolled = this.material(MaterialType.Die).getItem(move.itemIndex).location.rotation
    // The other player's client does not know what was rolled: the server sends it the coffee spent
    if (rolled === undefined) return []
    const cost = Math.abs(rolled - move.location.rotation!)
    return cost ? [this.flight.coffees.deleteItem(cost)] : []
  }

  afterItemMove(move: ItemMove): MaterialMove[] {
    const isDie = isMoveItemType(MaterialType.Die)(move)
    if (!isDie && !isMoveItemType(MaterialType.InternToken)(move)) return []
    if (move.location.type !== LocationType.DiceSpace) return []
    const space = move.location.id as DiceSpace
    const item = this.material(move.itemType as MaterialType).getItem<number>(move.itemIndex)
    const moves = this.resolver.resolve(space, isDie ? item.location.rotation! : item.id)
    if (this.resolver.events.hasEnded) return moves
    if (isDie && item.id !== trafficDie) {
      this.memorize(Memory.LastPlayer, this.player)
      moves.push(...this.refreshHand())
    }
    if (DiceSpaces[space].action === PanelAction.Intern) {
      this.memorize(Memory.InternSpace, space)
      return [...moves, this.startRule(RuleId.PlaceInternToken)]
    }
    return [...moves, ...this.continueRound()]
  }

  /** Turbulence and bad visibility change the dice behind the screen once one is placed */
  refreshHand(): MaterialMove[] {
    const { turbulence } = this.flight.altitudeSpace
    const hand = { type: LocationType.PlayerDice, player: this.player }
    return [...(turbulence ? this.flight.getPlayerDice(this.player).rollItems() : []), ...this.flight.getAsideDice(this.player).limit(1).rollItems(hand)]
  }

  continueRound(): MaterialMove[] {
    if (this.isSynchronized) {
      this.memorize<Ability[]>(Memory.UsedAbilities, (used = []) => [...used, Ability.Synchronization])
      return [this.flight.trafficDie.rollItem(), this.startPlayerTurn(RuleId.PlaceTrafficDie, PlayerRole.Copilot)]
    }
    const last = this.remind<PlayerRole>(Memory.LastPlayer)
    const other = this.game.players.find((player) => player !== last)!
    const next = [other, last].find((player) => this.flight.getDiceToPlay(player) > 0)
    return [next === undefined ? this.startRule(RuleId.RoundEnd) : this.startPlayerTurn(RuleId.PlaceDice, next)]
  }

  get isSynchronized() {
    return (
      this.flight.hasAbility(Ability.Synchronization) &&
      !this.flight.isUsed(Ability.Synchronization) &&
      [PanelAction.LandingGear, PanelAction.Flaps].every((action) => this.flight.getActionValues(action).length > 0)
    )
  }
}
