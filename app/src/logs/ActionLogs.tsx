import { css } from '@emotion/react'
import { Avatar, MaterialLogProps } from '@gamepark/react-game'
import { CustomMove, EndPlayerTurn, isCustomMoveType, MoveItem } from '@gamepark/rules-api'
import { Ability } from '@gamepark/sky-team/material/Ability'
import { trafficDie } from '@gamepark/sky-team/material/constants'
import { DiceSpace, DiceSpaces, PanelAction } from '@gamepark/sky-team/material/DiceSpace'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { CustomMoveType } from '@gamepark/sky-team/rules/CustomMoveType'
import { FC, ReactNode } from 'react'
import { Trans } from 'react-i18next'
import { TopicLink } from '../help/HelpText'
import { abilityTopic } from '../help/HelpTopic'
import RerollToken from '../images/tokens/RerollToken.jpg'
import { abilityTexts } from '../material/abilityTexts'
import { internTokenImages } from '../material/ModulePieces'
import { EffectLines } from './EffectLines'
import { actionNames, flightBefore } from './logHelpers'
import { LogDie } from './LogDie'
import { LogRow } from './LogRow'
import { lineCss, roundTokenCss } from './logs.css'
import { SpacePicture } from './SpacePicture'

/** A die placed, where it goes and what it changes. The second die of the engines tells the speed. */
export const DieLog: FC<MaterialLogProps<MoveItem>> = ({ move, context }) => {
  const flight = flightBefore(context.game)
  const space = move.location.id as DiceSpace
  const value = move.location.rotation!
  const die = flight.material(MaterialType.Die).getItem<number>(move.itemIndex).id
  const player = (die === trafficDie ? context.action.playerId : die) as PlayerRole
  return (
    <LogRow piece={<LogDie id={die} value={value} />} place={<SpacePicture space={space} />}>
      <PlacedSentence player={player} action={DiceSpaces[space].action} value={value} />
      <PlacedEffects space={space} value={value} move={move} context={context} />
    </LogRow>
  )
}

/** What the player does, as a sentence. What it changes comes below. */
const PlacedSentence: FC<{ player: PlayerRole; action: PanelAction; value: number; isToken?: boolean }> = ({ player, action, value, isToken }) => {
  const components = { space: <Trans i18nKey={`action.${action}`} defaults={actionNames[action]} /> }
  const defaults = isToken ? tokenSentences[player] : dieSentences[player]
  return (
    <div>
      <Trans i18nKey={`log.${isToken ? 'token' : 'die'}.${player}`} defaults={defaults} values={{ value }} components={components} />
    </div>
  )
}

const dieSentences: Record<PlayerRole, string> = {
  [PlayerRole.Pilot]: 'The pilot places a {value} <space/>',
  [PlayerRole.Copilot]: 'The copilot places a {value} <space/>'
}

const tokenSentences: Record<PlayerRole, string> = {
  [PlayerRole.Pilot]: 'The pilot places the intern token {value} <space/>',
  [PlayerRole.Copilot]: 'The copilot places the intern token {value} <space/>'
}

/** What a die or an intern token does: the speed with the second one on the engines, then each change */
const PlacedEffects: FC<{ space: DiceSpace; value: number } & MaterialLogProps<MoveItem>> = ({ space, value, move, context }) => {
  const flight = flightBefore(context.game)
  const { action } = DiceSpaces[space]
  const other = action === PanelAction.Engines ? flight.getActionValues(PanelAction.Engines)[0] : undefined
  if (other === undefined || flight.isAlarmed(space)) {
    return <EffectLines move={move} context={context} />
  }
  return (
    <>
      <div css={lineCss}>
        <Trans i18nKey="log.speed" defaults="Speed: {speed}" values={{ speed: value + other + flight.wind }} />
      </div>
      <EffectLines move={move} context={context} />
    </>
  )
}

export const InternTokenLog: FC<MaterialLogProps<MoveItem>> = ({ move, context }) => {
  const space = move.location.id as DiceSpace
  const player = context.action.playerId as PlayerRole
  const value = flightBefore(context.game).material(MaterialType.InternToken).getItem<number>(move.itemIndex).id
  return (
    <LogRow
      piece={<img src={internTokenImages[value]} alt={`${value}`} />}
      place={<SpacePicture space={space} />}
    >
      <PlacedSentence player={player} action={DiceSpaces[space].action} value={value} isToken />
      <PlacedEffects space={space} value={value} move={move} context={context} />
    </LogRow>
  )
}

const AbilityName: FC<{ ability: Ability }> = ({ ability }) => (
  <TopicLink topic={abilityTopic(ability)}>
    <Trans i18nKey={`ability.${ability}`} defaults={abilityTexts[ability].name} />
  </TopicLink>
)

const PlayerRow: FC<{ player: PlayerRole; children?: ReactNode }> = ({ player, children }) => (
  <LogRow piece={<Avatar playerId={player} css={avatarCss} />}>
    {children}
  </LogRow>
)

export const AbilityLog: FC<MaterialLogProps<CustomMove>> = ({ move, context }) => {
  const player = context.action.playerId as PlayerRole
  const components = { ability: <AbilityName ability={move.data} /> }
  return (
    <PlayerRow player={player}>
      {isCustomMoveType(CustomMoveType.ChooseAbility)(move) ? (
        <Trans i18nKey="log.ability" defaults="{player, select, 1 {The pilot} other {The copilot}} chooses <ability/>" values={{ player }} components={components} />
      ) : (
        <Trans i18nKey="log.ability.removed" defaults="{player, select, 1 {The pilot} other {The copilot}} puts back <ability/>" values={{ player }} components={components} />
      )}
    </PlayerRow>
  )
}

/** An ability used on a die: its value stays secret */
const DieAbilityRow: FC<Pick<MaterialLogProps, 'context'> & { children?: ReactNode }> = ({ context, children }) => {
  const player = context.action.playerId as PlayerRole
  return (
    <LogRow piece={<LogDie id={player} />}>
      {children}
    </LogRow>
  )
}

export const AnticipationLog: FC<MaterialLogProps> = ({ context }) => (
  <DieAbilityRow context={context}>
    <Trans
      i18nKey="log.anticipate"
      defaults="{player, select, 1 {The pilot} other {The copilot}} rerolls a die: <ability/>"
      values={{ player: context.action.playerId }}
      components={{ ability: <AbilityName ability={Ability.Anticipation} /> }}
    />
  </DieAbilityRow>
)

export const AdaptationLog: FC<MaterialLogProps> = ({ context }) => (
  <DieAbilityRow context={context}>
    <Trans
      i18nKey="log.adapt"
      defaults="{player, select, 1 {The pilot} other {The copilot}} turns a die: <ability/>"
      values={{ player: context.action.playerId }}
      components={{ ability: <AbilityName ability={Ability.Adaptation} /> }}
    />
  </DieAbilityRow>
)

export const SwapLog: FC<MaterialLogProps> = ({ context }) => (
  <DieAbilityRow context={context}>
    <Trans
      i18nKey="log.swap"
      defaults="{player, select, 1 {The pilot} other {The copilot}} exchanges a die: <ability/>"
      values={{ player: context.action.playerId }}
      components={{ ability: <AbilityName ability={Ability.WorkingTogether} /> }}
    />
  </DieAbilityRow>
)

export const RerollLog: FC<MaterialLogProps> = ({ context }) => (
  <LogRow piece={<img src={RerollToken} alt="" css={roundTokenCss} />}>
    <Trans i18nKey="log.reroll" defaults="{player, select, 1 {The pilot} other {The copilot}} spends a reroll token" values={{ player: context.action.playerId }} />
  </LogRow>
)

export const RerolledDiceLog: FC<MaterialLogProps<EndPlayerTurn>> = ({ move, context }) => {
  const player = move.player as PlayerRole
  const dice = flightBefore(context.game)
    .getPlayerDice(player)
    .filter((die) => !!die.selected).length
  return (
    <LogRow piece={<LogDie id={player} />}>
      {dice ? (
        <Trans
          i18nKey="log.rerolled"
          defaults="{player, select, 1 {The pilot} other {The copilot}} rerolls {count, plural, one {# die} other {# dice}}"
          count={dice}
          values={{ player, count: dice }}
        />
      ) : (
        <Trans i18nKey="log.rerolled.none" defaults="{player, select, 1 {The pilot} other {The copilot}} keeps all their dice" values={{ player }} />
      )}
    </LogRow>
  )
}

const avatarCss = css`
  position: relative;
  width: 2.1em;
  height: 2.1em;
  border-radius: 50%;
`
