import { css } from '@emotion/react'
import { MaterialLogProps } from '@gamepark/react-game'
import { MoveItem, RollItem } from '@gamepark/rules-api'
import { Ability } from '@gamepark/sky-team/material/Ability'
import { Alarm, Alarms } from '@gamepark/sky-team/material/Alarm'
import { emptyTank, trafficDie, windModifiers } from '@gamepark/sky-team/material/constants'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { Module } from '@gamepark/sky-team/material/Module'
import { RuleId } from '@gamepark/sky-team/rules/RuleId'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FC, ReactNode } from 'react'
import { Trans } from 'react-i18next'
import { abilityTexts } from '../material/abilityTexts'
import { alarmImages } from '../material/ModulePieces'
import { LogDie } from './LogDie'
import { actionNames, flightBefore } from './logHelpers'
import { LogPlayer } from './LogPlayer'
import { LogRow } from './LogRow'

const TrafficRow: FC<{ value: number; children?: ReactNode }> = ({ value, children }) => (
  <LogRow piece={<LogDie id={trafficDie} value={value} />}>{children}</LogRow>
)

/** The traffic die adds an airplane at the start of a round, or is given to the copilot by Synchronization */
export const TrafficLog: FC<MaterialLogProps<RollItem>> = ({ move, context }) => {
  const flight = flightBefore(context.game)
  const value = move.location.rotation as number
  const { penguins } = flight.scenario
  if (context.game.rule?.id !== RuleId.RoundStart) {
    return (
      <TrafficRow value={value}>
        <Trans i18nKey="log.traffic-die" defaults="<player/> rolls the traffic die" components={{ player: <LogPlayer player={PlayerRole.Copilot} /> }} />
      </TrafficRow>
    )
  }
  return (
    <TrafficRow value={value}>
      {flight.isPlaneAvailable ? (
        penguins ? (
          <Trans i18nKey="log.traffic.penguins" defaults="Traffic: a penguin appears at distance {value}" values={{ value }} />
        ) : (
          <Trans i18nKey="log.traffic" defaults="Traffic: an airplane appears at distance {value}" values={{ value }} />
        )
      ) : penguins ? (
        <Trans i18nKey="log.traffic.full.penguins" defaults="Traffic: no more penguins" />
      ) : (
        <Trans i18nKey="log.traffic.full" defaults="Traffic: no more airplanes" />
      )}
    </TrafficRow>
  )
}

export const KeroseneLog: FC<MaterialLogProps<MoveItem>> = ({ move }) =>
  move.location.x === emptyTank ? (
    <Trans i18nKey="log.kerosene.empty" defaults="Out of kerosene" />
  ) : (
    <Trans i18nKey="log.kerosene" defaults="Kerosene left: {left}" values={{ left: move.location.x }} />
  )

export const WindLog: FC<MaterialLogProps<MoveItem>> = ({ move, context }) => {
  const count = windModifiers.length
  const modifier = windModifiers[((move.location.x! % count) + count) % count]
  const wind = flightBefore(context.game).hasModule(Module.Headwind) ? 0 - modifier : modifier
  return <Trans i18nKey="log.wind" defaults="The wind turns: {wind}" values={{ wind: wind > 0 ? `+${wind}` : `${wind}`.replace('-', '−') }} />
}

export const IceBrakesLog: FC<MaterialLogProps<MoveItem>> = ({ context }) => {
  const count = flightBefore(context.game).brakesDeployed + 1
  return <Trans i18nKey="log.icebrakes" defaults="Ice brakes: step {count} of 4" count={count} values={{ count }} />
}

export const AlarmLog: FC<MaterialLogProps<MoveItem>> = ({ move, context }) => {
  // The token is face down before the move, which reveals it
  const revealed = (move.reveal as { id?: Alarm } | undefined)?.id
  const alarm = revealed ?? flightBefore(context.game).material(MaterialType.AlarmToken).getItem<Alarm>(move.itemIndex).id
  if (alarm === undefined) return null
  // In Russian, the case is not the one of a die that is placed: it has texts of its own
  const { action } = Alarms[alarm]
  return (
    <LogRow piece={<img src={alarmImages[alarm]} alt="" css={alarmCss} />}>
      <Trans i18nKey="log.alarm.on" defaults="An alarm goes off <space/>" components={{ space: <Trans i18nKey={[`action.${action}.alarm`, `action.${action}`]} defaults={actionNames[action]} /> }} />
    </LogRow>
  )
}

export const AlarmOffLog: FC<MaterialLogProps> = ({ context }) => {
  const count = flightBefore(context.game).activeAlarms.length - 1
  return <Trans i18nKey="log.alarm.off" defaults="Alarm reset. Left: {count}" count={count} values={{ count }} />
}

export const MasteryLog: FC = () => (
  <Trans
    i18nKey="log.reroll.mastery"
    defaults="<ability/>: 1 reroll token gained"
    components={{ ability: <Trans i18nKey={`ability.${Ability.Mastery}`} defaults={abilityTexts[Ability.Mastery].name} /> }}
  />
)

export const TimeUpLog: FC = () => (
  <LogRow>
    <Trans i18nKey="log.time-up" defaults="The time is over" />
  </LogRow>
)

const alarmCss = css`
  && {
    height: 1.3em;
  }
`
