import { Ability } from '../material/Ability'
import { emptyTank, keroseneWithoutDie, maxCoffee, spinTilt, windModifiers } from '../material/constants'
import { DiceSpace, DiceSpaces, getActionSpaces, PanelAction } from '../material/DiceSpace'
import { Module } from '../material/Module'
import { ApproachSpaceDescription } from '../material/Scenario'
import { PlayerRole } from '../PlayerRole'
import { FlightHelper } from '../rules/helpers/FlightHelper'

/** A die the bot holds, and where it could go */
export type Placement = { die: number; space: DiceSpace; value: number; coffee: number }
export type Plan = { score: number; placements: Placement[] }

const values = [1, 2, 3, 4, 5, 6]
/** How many actions are studied for each die, besides the axis and the engines */
const MAX_OPTIONS = 7

/**
 * What each thing is worth, in points. They were tuned by letting two bots fly thousands of games:
 * change one only with such a comparison, a few games prove nothing.
 */
export const weights = {
  /** The flight ends there */
  lost: 400,
  /** Each round of delay on the way to the airport, and each round waiting there */
  late: 26,
  early: 2.5,
  /** The airplanes in the way: under the plane, on the next space, further, on top of another, and how much a crowded track adds */
  here: 26,
  next: 25,
  far: 13,
  stack: 3,
  crowd: 5.5,
  /** An action required to land, then what is added when few rounds are left for the others */
  duty: 9,
  gear: 7,
  flaps: 9,
  brakes: 11,
  iceBrakes: 14,
  /** How much more the die that completes a step of the ice brakes is worth */
  iceStep: 2,
  intern: 4.5,
  alarm: 20,
  /** One coffee, how much more the last one is worth, and more again when the plane has to turn soon */
  coffee: 3.1,
  lastCoffee: 3,
  turnCoffee: 2,
  /** The landing needs exact dice: the coffee kept until then */
  landingCoffee: 2,
  /** A tilted plane, when no turn is coming */
  tilt: 1.2,
  /** Each notch between the tilt and the next turn */
  turn: 9,
  /** The wind from behind, more and more dangerous near the landing, and the one from the front that delays the plane */
  tailwind: 4,
  headwind: 3,
  /** What the exchange of a die must bring */
  swap: 3,
  /** What turning a die over must bring, once per game */
  adaptation: 25,
  /** What a new roll must bring to spend a token, when the round goes wrong */
  reroll: 30
}

type Option = Placement & { score: number; action: PanelAction; plane?: number; previous?: DiceSpace }
type MandatoryAction = PanelAction.Axis | PanelAction.Engines

/** The values on the axis and the engines, for the bot and for the other player: placed, planned, or not known yet */
type Controls = { axis?: number; partnerAxis?: number; engine?: number; partnerEngine?: number }
/** What the plan leaves: airplanes on the current space and on the next one, steps of the brakes, landing gear and flaps deployed by the plan, coffee for the other player, dice to discover */
type Leftover = { here: number; next: number; brakes: number; gear: number; flaps: number; coffees: number; unseen: number }

/**
 * Finds what to do with the dice of one player until the end of the round.
 * It only reads what this player sees: the dice of the other one are guessed from the odds.
 */
export class RoundPlanner {
  private readonly partner: PlayerRole
  private readonly tilt: number
  private readonly position: number
  private readonly airport: number
  private readonly isLastRound: boolean
  /** Rounds in which the plane can still move forward after this one */
  private readonly nextAdvances: number
  private readonly approach: ApproachSpaceDescription[]
  private readonly planes: number[]
  private readonly speeds: number[]
  private readonly coffees: number
  private readonly partnerDice: number
  private readonly controls: Controls
  private readonly mandatory: MandatoryAction[]
  private readonly alarmed: Set<DiceSpace>
  private readonly kerosene?: number
  private readonly keroseneLeak: boolean
  private readonly gliding: boolean
  private readonly hasControl: boolean
  private readonly hasMastery: boolean
  /** Radio spaces the other player can still use */
  private readonly partnerRadios: number
  private readonly brakesDeployed: number
  /** The highest speed for a landing, with each step of the brakes */
  private readonly brakePositions: number[]
  /** The place of the wind plane, when there is wind */
  private readonly windNotch?: number
  private readonly isHeadwind: boolean
  /** The switches that slow the plane once on: the landing gear and the flaps, unless they are on already or out of order */
  private readonly slowing: Set<DiceSpace>
  private readonly roundCosts = new Map<number, number>()
  private readonly enginesCosts = new Map<number, number>()
  private readonly actionScores = new Map<number, number>()

  constructor(
    private readonly flight: FlightHelper,
    private readonly player: PlayerRole
  ) {
    this.partner = player === PlayerRole.Pilot ? PlayerRole.Copilot : PlayerRole.Pilot
    this.tilt = flight.tilt
    this.position = flight.position
    this.airport = flight.airport
    this.isLastRound = flight.isLastRound
    this.nextAdvances = Math.max(0, flight.altitudes.length - 2 - flight.altitude)
    this.approach = flight.scenario.approach
    this.planes = this.approach.map((_, x) => flight.getPlanes(x).getQuantity())
    this.speeds = [PlayerRole.Pilot, PlayerRole.Copilot].map((role) => flight.getAerodynamicsMarker(role).getItem()!.location.x!)
    this.coffees = flight.coffees.getQuantity()
    this.partnerDice = Math.max(0, flight.getDiceToPlay(this.partner))
    this.gliding = flight.hasModule(Module.Gliding)
    this.controls = {
      axis: flight.getValue(this.getMandatorySpace(PanelAction.Axis, player)),
      partnerAxis: flight.getValue(this.getMandatorySpace(PanelAction.Axis, this.partner)),
      engine: flight.getValue(this.getMandatorySpace(PanelAction.Engines, player)),
      partnerEngine: flight.getValue(this.getMandatorySpace(PanelAction.Engines, this.partner))
    }
    this.mandatory = []
    if (this.controls.axis === undefined) this.mandatory.push(PanelAction.Axis)
    if (this.controls.engine === undefined && !this.gliding) this.mandatory.push(PanelAction.Engines)
    this.alarmed = new Set(flight.spaces.filter((space) => flight.isAlarmed(space)))
    this.kerosene = flight.hasKerosene ? flight.kerosene : undefined
    this.keroseneLeak = flight.hasModule(Module.KeroseneLeak)
    this.hasControl = flight.hasAbility(Ability.Control) && this.coffees < maxCoffee
    this.hasMastery = flight.hasAbility(Ability.Mastery) && flight.isRerollTokenAvailable
    this.partnerRadios = getActionSpaces(PanelAction.Radio).filter(
      (space) => DiceSpaces[space].player === this.partner && !this.alarmed.has(space) && !flight.isOccupied(space)
    ).length
    this.brakesDeployed = flight.brakesDeployed
    this.brakePositions = flight.brakePositions
    this.windNotch = flight.hasWind ? flight.windPlane.getItem()!.location.x! : undefined
    this.isHeadwind = flight.hasModule(Module.Headwind)
    const slowing = flight.hasModule(Module.StuckGear) ? [PanelAction.Flaps] : [PanelAction.LandingGear, PanelAction.Flaps]
    this.slowing = new Set(slowing.flatMap(getActionSpaces).filter((space) => !this.alarmed.has(space) && !flight.isDeployed(space)))
  }

  /**
   * The best use of these dice.
   * @param dice the values the player can see
   * @param toPlay how many dice they will still place in the round, with the ones whose values are not known yet
   * @param canPlace what the rules allow
   */
  getPlan(dice: number[], toPlay: number, canPlace: (space: DiceSpace, value: number) => boolean, spaces: DiceSpace[], isQuick = false): Plan {
    const hand = dice.map((value, die) => ({ value, die })).sort((a, b) => a.value - b.value)
    const options = hand.map(({ value, die }) => this.getOptions(value, die, canPlace, spaces, isQuick))
    // Without engines, everyone keeps one die at the end of the round
    const spare = Math.max(0, dice.length - toPlay)
    const prices = [0, 1, 2, 3].map((coffee) => this.getCoffeePrice(coffee))
    const best: Plan = { score: -Infinity, placements: [] }
    const chosen: Option[] = []
    // Two equal dice are interchangeable: the second one only tries what comes after the choice of the first one
    const search = (index: number, first: number, score: number, coffee: number, skipped: number) => {
      if (index === hand.length) {
        if (chosen.length > toPlay || chosen.some(({ previous }) => previous !== undefined && !chosen.some(({ space }) => space === previous))) return
        const total = score - prices[coffee] + this.evaluate(chosen, coffee, toPlay - chosen.length - Math.max(0, skipped - spare))
        if (total > best.score) {
          best.score = total
          best.placements = [...chosen]
        }
        return
      }
      const start = index && hand[index].value === hand[index - 1].value ? first : 0
      search(index + 1, Infinity, score, coffee, skipped + 1)
      for (let i = start; i < options[index].length; i++) {
        const option = options[index][i]
        if (coffee + option.coffee > this.coffees) continue
        if (chosen.some(({ space }) => space === option.space)) continue
        if (option.plane !== undefined && chosen.filter(({ plane }) => plane === option.plane).length >= this.planes[option.plane]) continue
        chosen.push(option)
        search(index + 1, i + 1, score + option.score, coffee + option.coffee, skipped)
        chosen.pop()
      }
    }
    search(0, 0, 0, 0, 0)
    return best
  }

  /** The switches are deployed in order: the one before has to be part of the plan when it is not on yet */
  private getMissingSwitch(space: DiceSpace) {
    const { previous } = DiceSpaces[space]
    return previous === undefined || this.flight.isDeployed(previous) ? undefined : previous
  }

  /** From the first to place to the last: the ones the partner waits for, then what clears the way of the engines */
  getPriority({ space }: Placement) {
    switch (DiceSpaces[space].action) {
      case PanelAction.Axis:
        return 0
      case PanelAction.Engines:
        // The way is cleared first: both players know whether the plane can move when they choose their engine die
        return this.controls.partnerEngine === undefined ? 2.5 : 9
      case PanelAction.IceBrakes:
        return 1.5
      case PanelAction.Alarm:
      case PanelAction.Radio:
        return 2
      case PanelAction.Brakes:
        // They must be on before the last engine die of the landing
        return 2.2 + space / 100
      default:
        // The spaces of an action are in the order of its switches
        return 3 + space / 100
    }
  }

  /** The value of an action by itself, for a token or a die that can only be placed now */
  getActionScore(space: DiceSpace, value: number): number {
    const key = space * 10 + value
    const known = this.actionScores.get(key) ?? this.computeActionScore(space, value)
    this.actionScores.set(key, known)
    return known
  }

  private computeActionScore(space: DiceSpace, value: number): number {
    const { action, player } = DiceSpaces[space]
    if (action === PanelAction.Axis || action === PanelAction.Engines) {
      const isOwn = player === this.player
      const change: Controls =
        action === PanelAction.Axis ? (isOwn ? { axis: value } : { partnerAxis: value }) : isOwn ? { engine: value } : { partnerEngine: value }
      const leftover = {
        here: this.planes[this.position],
        next: this.planes[this.position + 1] ?? 0,
        brakes: this.brakesDeployed,
        gear: 0,
        flaps: 0,
        coffees: this.coffees,
        unseen: 2
      }
      return 6 + this.getRoundCost(this.controls, leftover) - this.getRoundCost({ ...this.controls, ...change }, leftover)
    }
    if (this.alarmed.has(space)) return -1
    switch (action) {
      case PanelAction.Radio:
        return this.getPlaneScore(this.position + value - 1)
      case PanelAction.LandingGear:
        return this.getSwitchScore(space, weights.gear)
      case PanelAction.Flaps:
        return this.getSwitchScore(space, weights.flaps)
      case PanelAction.Brakes:
        return this.getSwitchScore(space, weights.brakes)
      case PanelAction.IceBrakes:
        return this.getIceBrakesScore(space, value)
      case PanelAction.Intern:
        return this.getInternScore(space)
      case PanelAction.Concentration:
        return this.isLastRound ? 0 : this.getCoffeeValue(this.coffees + 1) - this.getCoffeeValue(this.coffees)
      case PanelAction.Alarm:
        return weights.alarm
      case PanelAction.Kerosene:
        return this.getKeroseneCost(keroseneWithoutDie) - this.getKeroseneCost(value)
    }
  }

  private getMandatorySpace(action: MandatoryAction, player: PlayerRole) {
    return getActionSpaces(action).find((space) => DiceSpaces[space].player === player)!
  }

  private getOptions(die: number, index: number, canPlace: (space: DiceSpace, value: number) => boolean, spaces: DiceSpace[], isQuick: boolean): Option[] {
    const mandatory: Option[] = []
    const others: Option[] = []
    for (const space of spaces) {
      const { action } = DiceSpaces[space]
      for (const value of values) {
        const coffee = Math.abs(value - die)
        if (coffee > (isQuick ? 0 : this.coffees) || !canPlace(space, value)) continue
        const option = { die: index, space, value, coffee, action, previous: this.getMissingSwitch(space) }
        if (action === PanelAction.Axis || action === PanelAction.Engines) {
          mandatory.push({ ...option, score: 0 })
        } else {
          const plane = action === PanelAction.Radio && !this.alarmed.has(space) ? this.position + value - 1 : undefined
          others.push({ ...option, score: this.getActionScore(space, value), plane })
        }
      }
    }
    const getGain = ({ score, coffee }: Option) => score - this.getCoffeePrice(coffee)
    const useful = others.filter((option) => getGain(option) > 0).sort((a, b) => getGain(b) - getGain(a))
    return [...mandatory, ...useful.slice(0, isQuick ? 4 : MAX_OPTIONS)]
  }

  /** The axis and the engines depend on the other dice of the plan, and on the other player */
  private evaluate(plan: Option[], spentCoffee: number, unseen: number): number {
    const controls = { ...this.controls }
    let here = this.planes[this.position]
    let next = this.planes[this.position + 1] ?? 0
    let brakes = this.brakesDeployed
    let missing = this.mandatory.length
    let iceBrakes = 0
    let gear = 0
    let flaps = 0
    let coffees = this.coffees - spentCoffee
    for (const { action, space, value, plane } of plan) {
      if (action === PanelAction.Axis) {
        controls.axis = value
        missing--
      } else if (action === PanelAction.Engines) {
        controls.engine = value
        missing--
      } else if (action === PanelAction.Brakes) brakes++
      else if (action === PanelAction.LandingGear) gear += this.slowing.has(space) ? 1 : 0
      else if (action === PanelAction.Flaps) flaps += this.slowing.has(space) ? 1 : 0
      else if (action === PanelAction.IceBrakes) iceBrakes++
      else if (action === PanelAction.Concentration) coffees++
      else if (plane === this.position) here--
      else if (plane === this.position + 1) next--
    }
    if (missing > unseen) return -weights.lost * 10 * (missing - unseen)
    // Both dice of the step: it does not depend on the other player
    const bonus = iceBrakes === 2 ? this.getDutyScore(8 - 2 * this.brakesDeployed, weights.iceBrakes) : 0
    return bonus - missing - this.getRoundCost(controls, { here, next, brakes, gear, flaps, coffees: Math.min(coffees, maxCoffee), unseen })
  }

  /** What is expected at the end of the round, once the axis and the engines are played */
  private getRoundCost(controls: Controls, leftover: Leftover): number {
    const { axis = 0, partnerAxis = 0 } = controls
    const key = this.getKey(controls, leftover) * 49 + axis * 7 + partnerAxis
    let cost = this.roundCosts.get(key)
    if (cost === undefined) {
      cost = this.getAxisCost(controls, leftover)
      this.roundCosts.set(key, cost)
    }
    return cost
  }

  /** What the engines depend on, besides the tilt: many plans lead to the same end of the round */
  private getKey({ engine = 0, partnerEngine = 0 }: Controls, { here, next, brakes, gear, flaps, coffees, unseen }: Leftover) {
    return [partnerEngine, here, next, brakes, gear, flaps, coffees, unseen].reduce((key, value) => key * 13 + value, engine)
  }

  private getAxisCost(controls: Controls, leftover: Leftover): number {
    // The dial has already turned
    if (this.controls.axis !== undefined && this.controls.partnerAxis !== undefined) return this.getEnginesCost(controls, leftover, this.tilt, false)
    const cost = (own: number, partner: number) => {
      const tilt = this.tilt + (this.player === PlayerRole.Pilot ? partner - own : own - partner)
      if (Math.abs(tilt) >= spinTilt) return weights.lost * 1.5
      return this.getEnginesCost(controls, leftover, tilt, true) - (own === partner && this.hasControl ? weights.coffee : 0)
    }
    return this.getPairCost(
      cost,
      controls.axis,
      controls.partnerAxis,
      leftover,
      !this.gliding && controls.engine === undefined,
      controls.partnerEngine === undefined
    )
  }

  private getEnginesCost(controls: Controls, leftover: Leftover, tilt: number, isTurning: boolean): number {
    const key = (this.getKey(controls, leftover) * 8 + tilt + spinTilt) * 2 + (controls.partnerAxis === undefined ? 1 : 0)
    let cost = this.enginesCosts.get(key)
    if (cost === undefined) {
      cost = this.computeEnginesCost(controls, leftover, tilt, isTurning)
      this.enginesCosts.set(key, cost)
    }
    return cost
  }

  private computeEnginesCost(controls: Controls, leftover: Leftover, tilt: number, isTurning: boolean): number {
    const { here, next } = leftover
    const wind = this.getWind(isTurning ? tilt : 0)
    const isDone = this.controls.engine !== undefined && this.controls.partnerEngine !== undefined
    // The other player can still clear the way, and will know it when they choose their engine die
    const helpers = this.partnerDice - (controls.partnerAxis === undefined ? 1 : 0) - (this.gliding || controls.partnerEngine !== undefined ? 0 : 1)
    const hereOdds = isDone && !this.isLastRound ? 1 : this.getClearOdds(here, helpers, leftover)
    const nextOdds = isDone ? 1 : this.getClearOdds(next, helpers - here, leftover)
    const cost = (isHereClear: boolean, isNextClear: boolean) => {
      if (isDone) return this.getOutcome(tilt, wind, 0, true, true) + (this.isLastRound && !isHereClear ? weights.lost : 0)
      if (this.gliding) return this.getOutcome(tilt, wind, this.isLastRound ? 0 : 1, isHereClear, true)
      return this.getPairCost(
        (own, partner) => this.getSpeedCost(own, partner, tilt, wind, isHereClear, isNextClear, leftover),
        controls.engine,
        controls.partnerEngine,
        leftover,
        false,
        false
      )
    }
    let total = 0
    for (const [isHereClear, hereChance] of [
      [true, hereOdds],
      [false, 1 - hereOdds]
    ] as const) {
      for (const [isNextClear, nextChance] of [
        [true, nextOdds],
        [false, 1 - nextOdds]
      ] as const) {
        const chance = hereChance * nextChance
        if (chance) total += chance * cost(isHereClear, isNextClear)
      }
    }
    return total
  }

  /** The cost of the two dice of an action, when some are not known: each player keeps the best of their dice for it */
  private getPairCost(
    cost: (own: number, partner: number) => number,
    own: number | undefined,
    partner: number | undefined,
    { coffees, unseen }: Leftover,
    ownKeepsOne: boolean,
    partnerKeepsOne: boolean
  ): number {
    const partnerDraws = Math.max(1, this.partnerDice - (partnerKeepsOne && !this.gliding ? 1 : 0))
    const withOwn = (own: number) => (partner === undefined ? this.getExpectedCost((other) => cost(own, other), partnerDraws, coffees) : cost(own, partner))
    return own === undefined ? this.getExpectedCost(withOwn, Math.max(1, unseen - (ownKeepsOne ? 1 : 0))) : withOwn(own)
  }

  private getSpeedCost(
    own: number,
    partner: number,
    tilt: number,
    wind: number,
    isHereClear: boolean,
    isNextClear: boolean,
    { brakes, gear, flaps }: Leftover
  ): number {
    const speed = own + partner + wind
    if (this.isLastRound) {
      const limits = this.brakePositions
      const canPartnerBrake = this.partner === PlayerRole.Pilot && this.partnerDice > 1
      const tooFast = speed <= limits[brakes] ? 0 : canPartnerBrake && speed <= (limits[brakes + 1] ?? 0) ? 0.7 : 1
      return weights.lost * tooFast + speed / 10 + this.getOutcome(tilt, wind, 0, isHereClear, true)
    }
    // The plan deploys them before the engines: the plane slows down in this round already
    const low = this.speeds[0] + gear
    const high = this.speeds[1] + flaps
    let cost = this.getOutcome(tilt, wind, speed <= low ? 0 : speed <= high ? 1 : 2, isHereClear, isNextClear)
    if (this.keroseneLeak) cost += this.getKeroseneCost(Math.abs(own - partner) + 1)
    if (own === partner && this.hasMastery) cost -= 5
    return cost
  }

  /** Where the plane is after the round, and how it is tilted */
  private getOutcome(tilt: number, wind: number, steps: number, isHereClear: boolean, isNextClear: boolean): number {
    if (this.isLastRound) return (tilt ? weights.lost : 0) + (isHereClear ? 0 : weights.lost)
    if (steps > this.airport - this.position || (steps > 0 && !isHereClear) || (steps > 1 && !isNextClear)) return weights.lost
    for (let x = this.position; x < this.position + steps; x++) {
      const { turn } = this.approach[x]
      if (turn && !turn.includes(tilt)) return weights.lost
    }
    const position = this.position + steps
    return this.getPaceCost(this.airport - position) + this.getTiltCost(tilt, position) + this.getWindCost(wind, this.airport - position)
  }

  private getTiltCost(tilt: number, position: number): number {
    const size = Math.abs(tilt)
    const { turn } = this.approach[position]
    if (turn && position < this.airport) {
      const gap = Math.min(...turn.map((allowed) => Math.abs(allowed - tilt)))
      // Without engines, the plane cannot wait for the right tilt
      return weights.turn * (this.gliding ? gap ** 2 : gap) + size
    }
    // One round is not enough to come back from far for the landing
    return weights.tilt * [0, 5, 17][size] * (this.nextAdvances === 0 ? 1.6 : 1)
  }

  /** The wind of the next round, if the plane keeps this one */
  private getWindCost(wind: number, distance: number): number {
    if (this.windNotch === undefined) return 0
    if (wind > 0) return (weights.tailwind * wind * 3) / (this.nextAdvances + 2)
    return distance >= this.nextAdvances ? -weights.headwind * wind : 0
  }

  /** The wind blows on the engines once the axis has turned the plane */
  private getWind(turned: number): number {
    if (this.windNotch === undefined) return 0
    const count = windModifiers.length
    const notch = this.windNotch + turned
    const modifier = windModifiers[((notch % count) + count) % count]
    return this.isHeadwind && modifier ? -modifier : modifier
  }

  /** The odds that the dice still hidden remove these airplanes */
  private getClearOdds(planes: number, helpers: number, { coffees, unseen }: Leftover): number {
    if (planes <= 0) return 1
    const dice = Math.max(0, Math.min(helpers, 3)) + unseen
    if (planes > Math.min(dice, this.partnerRadios + (unseen ? 1 : 0))) return 0
    const chance = coffees ? 0.25 : 1 / 6
    let missed = 0
    let combinations = 1
    for (let hits = 0; hits < planes; hits++) {
      missed += combinations * chance ** hits * (1 - chance) ** (dice - hits)
      combinations = (combinations * (dice - hits)) / (hits + 1)
    }
    return 1 - missed
  }

  /** The plane must be at the airport for the last round: neither late, nor stopped there for too long */
  private getPaceCost(distance: number): number {
    const late = distance - this.nextAdvances
    if (distance > 2 * this.nextAdvances) return weights.lost
    return late > 0 ? weights.late * late * (1 + late / (this.nextAdvances + 1)) : -weights.early * late
  }

  private getPlaneScore(x: number): number {
    if (!this.planes[x]) return 0
    if (this.isLastRound) return 10
    const total = this.planes.reduce((sum, quantity) => sum + quantity, 0)
    const pressure = Math.min(8, (weights.crowd * total) / (this.nextAdvances + 2)) + weights.stack * (this.planes[x] - 1)
    return pressure + (x === this.position ? weights.here : x === this.position + 1 ? weights.next : weights.far)
  }

  private getCoffeePrice(spent: number): number {
    return this.isLastRound ? spent * 0.5 : this.getCoffeeValue(this.coffees) - this.getCoffeeValue(this.coffees - spent)
  }

  /** The first coffee is the one that saves a round. The last round will use what is left. */
  private getCoffeeValue(quantity: number): number {
    if (quantity <= 0) return 0
    const turns = [this.position, this.position + 1].filter((x) => x < this.airport && this.approach[x].turn).length
    const landing = weights.landingCoffee / (this.nextAdvances + 1)
    return (weights.coffee + landing) * Math.min(quantity, maxCoffee) + weights.lastCoffee + weights.turnCoffee * turns * (this.gliding ? 2 : 1)
  }

  /** An action required to land: the fewer rounds are left, the more it matters */
  private getDutyScore(left: number, weight: number): number {
    if (this.isLastRound) return weights.lost * 0.7
    return weights.duty + (weight * left) / (this.nextAdvances + 2)
  }

  private getSwitchScore(space: DiceSpace, weight: number): number {
    if (this.flight.isDeployed(space)) return 0
    const { action } = DiceSpaces[space]
    const left = getActionSpaces(action).filter((other) => !this.flight.closedSpaces.includes(other) && !this.flight.isDeployed(other)).length
    return this.getDutyScore(left + 1, weight)
  }

  /** A step of the ice brakes takes two dice in the same round: alone, the first one is wasted */
  private getIceBrakesScore(space: DiceSpace, value: number): number {
    const score = this.getDutyScore(8 - 2 * this.brakesDeployed, weights.iceBrakes)
    const other = this.flight.currentIceBrakes.find((step) => step !== space)
    if (other === undefined || this.flight.isOccupied(other)) return score * weights.iceStep
    const chance = this.coffees ? 0.25 : 1 / 6
    const canPartnerFollow = (DiceSpaces[other].player ?? this.partner) === this.partner && DiceSpaces[other].values!.includes(value)
    return canPartnerFollow ? score * weights.iceStep * (1 - (1 - chance) ** Math.max(0, this.partnerDice - 1)) : score / 2
  }

  private getInternScore(space: DiceSpace): number {
    const token = this.flight.getInternToken(space).getItem<number>()?.id
    if (token === undefined) return 0
    const useful = this.flight.spaces.filter((target) => {
      const { action, player, values: allowed } = DiceSpaces[target]
      const excluded = [PanelAction.Intern, PanelAction.Concentration, PanelAction.Alarm]
      return !excluded.includes(action) && (player ?? this.player) === this.player && (allowed?.includes(token) ?? true) && !this.flight.isOccupied(target)
    })
    const bonus = Math.max(
      0,
      ...useful.filter((target) => DiceSpaces[target].action !== PanelAction.Kerosene).map((target) => this.getActionScore(target, token))
    )
    return this.getDutyScore(this.flight.internTokens.length + 1, weights.intern) + bonus / 2
  }

  private getKeroseneCost(used: number): number {
    if (this.kerosene === undefined) return 0
    const left = this.kerosene - used
    if (left <= emptyTank) return weights.lost * 1.2
    const rounds = this.nextAdvances + (this.isLastRound ? 0 : 1)
    if (!rounds) return 0
    const allowed = this.kerosene / (rounds + 1)
    return 2 * used + 8 * Math.max(0, used - allowed)
  }

  /** What is expected from someone who chooses the best of several rolls, with a coffee to correct it when there is one */
  private getExpectedCost(cost: (value: number) => number, draws: number, coffees = 0): number {
    const raw = values.map(cost)
    const price = this.isLastRound ? 0.5 : weights.coffee
    const costs = coffees
      ? raw.map((_, die) => raw.reduce((best, own, i) => (Math.abs(i - die) <= coffees ? Math.min(best, own + price * Math.abs(i - die)) : best), Infinity))
      : raw
    costs.sort((a, b) => a - b)
    return costs.reduce((sum, value, i) => sum + value * (((6 - i) / 6) ** draws - ((5 - i) / 6) ** draws), 0)
  }
}
