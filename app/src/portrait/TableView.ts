import { GameViews, getGameView, getScreen } from '@gamepark/react-game'
import { RuleId } from '@gamepark/sky-team/rules/RuleId'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'

/** On a vertical screen, the whole tracks do not fit beside a control panel large enough for the fingers. Below 10: game.view also tells the selected die */
export enum TableView {
  /** The control panel takes the whole width. Its windows show the current space of the tracks, and open them. */
  Dice = 1,
  /** The whole tracks, to prepare the round */
  Briefing
}

const briefingRules = [RuleId.ChooseAbilities, RuleId.Briefing]

const getView = ({ game }: SkyTeamRules) => (game.rule && briefingRules.includes(game.rule.id) ? TableView.Briefing : TableView.Dice)

class TableViews extends GameViews<TableView, SkyTeamRules> {
  hold = 400

  getView(rules: SkyTeamRules) {
    return getView(rules)
  }

  /** The horizontal table always shows everything: nothing moves, so nothing waits */
  getHold() {
    return isLandscape() ? 0 : this.hold
  }

  getTransition() {
    return isLandscape() ? 0 : this.transition
  }
}

const isLandscape = () => getScreen().orientation === 'landscape'

export const tableViews = new TableViews()

/** A game that is just loaded has no view until its first move */
export const getTableView = (rules: SkyTeamRules): TableView => getGameView<TableView>(rules) ?? getView(rules)
