import { DevToolEntry } from '@gamepark/react-game'
import { FC } from 'react'

/** Development only: loads a state of app/public/test-states, in place of the local game. In the DevToolsHub of GameDisplay */
const states = [
  { file: 's1-2-r1', label: 'Briefing, YUL', player: 1 },
  { file: 's18-1-r1', label: 'Abilities, 1 to choose', player: 1 },
  { file: 's112-1-r1', label: 'Abilities, extension', player: 1 },
  { file: 's1-4-r2', label: 'Dice, YUL, round 2', player: 1 },
  { file: 's15-4-r3', label: 'Dice, base modules, round 3', player: 1 },
  { file: 's112-4-r3', label: 'Dice, extension, round 3', player: 1 },
  { file: 's120-4-r2', label: 'Dice, alarms, round 2', player: 1 },
  { file: 's1-end', label: 'End of the flight', player: 1 }
]

/** The one given to GameProvider */
const gameKey = 'sky-team'

const loadState = async ({ file, player }: (typeof states)[number]) => {
  const saved = await (await fetch(`/test-states/${file}.json`)).json()
  localStorage.setItem(gameKey, JSON.stringify({ ...saved, setup: saved.state, actions: [], monkeyOpponents: false, playerId: player }))
  window.location.href = `?player=${player}`
}

export const TestStates: FC = () => (
  <>
    {states.map((state) => (
      <DevToolEntry key={state.file} icon="▶" label={state.label} desc={state.file} onClick={() => loadState(state)} />
    ))}
  </>
)
