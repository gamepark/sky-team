import { useRules } from '@gamepark/react-game'
import { GameResult } from '@gamepark/sky-team/GameResult'
import { SkyTeamRules } from '@gamepark/sky-team/SkyTeamRules'
import { useCallback, useEffect, useState } from 'react'

/** The time to see how the flight ends, then the window of the result opens: in milliseconds */
export const endDuration = 4000

export type FlightEnd = {
  isVictory: boolean
  isDefeat: boolean
  /** The player does not want to wait for the window */
  isSkipped: boolean
  skip: () => void
}

/** The moment that follows the last move. Nothing when the page is opened on a flight that is already over. */
export const useFlightEnd = (): FlightEnd => {
  const rules = useRules<SkyTeamRules>()
  const isOver = rules?.isOver()
  const result = rules?.result
  const [wasPlaying, setWasPlaying] = useState(false)
  const [isSkipped, setSkipped] = useState(false)
  const [isDone, setDone] = useState(false)
  // Another game starts, or this one was being played
  if (isOver === false && (!wasPlaying || isSkipped || isDone)) {
    setWasPlaying(true)
    setSkipped(false)
    setDone(false)
  }
  const isShown = isOver === true && wasPlaying && !isDone && !isSkipped && result !== undefined
  useEffect(() => {
    if (!isShown) return
    const timeout = setTimeout(() => setDone(true), endDuration)
    return () => clearTimeout(timeout)
  }, [isShown])
  const skip = useCallback(() => setSkipped(true), [])
  return { isVictory: isShown && result === GameResult.Landed, isDefeat: isShown && result !== GameResult.Landed, isSkipped, skip }
}
