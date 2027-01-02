import { css, keyframes } from '@emotion/react'
import { useAnimation, useMaterialContext } from '@gamepark/react-game'
import { isMoveItemType, isRollItemType, MaterialMove } from '@gamepark/rules-api'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FC, useState } from 'react'
import { getDiceTogether } from '../animations/diceTogether'
import { getDisplayedValue } from './diceSelection'
import { DieShine } from './DieShine'
import { dieFrameCss, playedDownCss, stillCss } from './diePicture.css'
import { getRollMotion, getRollMotionCss } from './rollMotion'
import { flipFrames, getFlipRender, getRollEndRender, getRollStartRender, getStillRender, rollEndFrames, rollStartFrames } from './dieRenders'

/** A die of the table: it rolls, and turns when its value is modified */
export const DieBody: FC<{ id: PlayerRole; index: number; isHighlighted?: boolean; isPlayedDown?: boolean }> = ({ id, index, isHighlighted, isPlayedDown }) => {
  const { rules } = useMaterialContext<PlayerRole, MaterialType, LocationType>()
  const item = rules.material(MaterialType.Die).getItem<PlayerRole>(index)
  const animation = useAnimation<MaterialMove<PlayerRole, MaterialType, LocationType>>(
    ({ move, action }) =>
      ((isRollItemType(MaterialType.Die)(move) || isMoveItemType(MaterialType.Die)(move)) && move.itemIndex === index) ||
      getDiceTogether(move, action).some(({ itemIndex }) => itemIndex === index)
  )
  const move = animation && (getDiceTogether(animation.move, animation.action).find(({ itemIndex }) => itemIndex === index) ?? animation.move)
  const isPlaced = move !== undefined && isMoveItemType(MaterialType.Die)(move) && move.location.type === LocationType.DiceSpace
  // A die of my teammate shows its value as soon as it leaves for its space
  const value = isPlaced ? move.location.rotation : getDisplayedValue(item, index, rules.game)
  const nextValue = move && (isRollItemType(MaterialType.Die)(move) || isMoveItemType(MaterialType.Die)(move)) ? move.location.rotation : undefined
  const isRolling = move !== undefined && !isPlaced && (isRollItemType(MaterialType.Die)(move) || (nextValue !== undefined && nextValue !== value))
  const [shownValue, finishFlip] = useShownValue(value, item.location.rotation, isRolling || isPlaced)
  const roll = getRollMotion(item.location.type === LocationType.PlayerDice ? index : undefined)
  const rollStart = roll.start * (animation?.duration ?? 0)
  const rollDuration = (roll.end - roll.start) * (animation?.duration ?? 0)
  const rollEndDuration = (rollDuration * 2) / 3
  const flipStep = !isRolling && shownValue !== undefined && value !== undefined ? Math.sign(value - shownValue) : 0
  const isStill = !isRolling && !flipStep
  const canBeModified = item.location.type === LocationType.PlayerDice
  const sequences: SequenceProps[] = isRolling
    ? [
        { image: getRollStartRender(id, value), motion: { frames: rollStartFrames, delay: rollStart, duration: rollDuration / 3, isFirst: true } },
        { image: getRollEndRender(id, nextValue), motion: { frames: rollEndFrames, delay: rollStart + rollDuration / 3, duration: rollEndDuration, isBeforeStill: true } }
      ]
    : getNextRenders(id, value, canBeModified).map((image) => ({ image }))
  if (flipStep) {
    const image = getFlipRender(id, Math.min(shownValue!, shownValue! + flipStep))
    const motion = { frames: flipFrames, duration: 0.24, isReversed: flipStep < 0, isLast: true, onEnd: () => finishFlip(shownValue! + flipStep) }
    sequences.splice(0, sequences.length, ...sequences.filter((sequence) => sequence.image !== image), { image, motion })
  }
  const restValue = isRolling ? nextValue : value
  return (
    <>
      <div data-outline css={outlineCss} />
      <div css={[dieFrameCss, isPlayedDown && playedDownCss, isRolling && getRollMotionCss(roll, animation!.duration)]}>
        {sequences.map((sequence) => (
          <Sequence key={sequence.image} {...sequence} />
        ))}
        {/* Always the same element, already drawn when the die stops: a new one would leave the die without any picture for an instant */}
        <img
          src={getStillRender(id, restValue)}
          alt=""
          decoding="sync"
          draggable={false}
          css={[
            stillCss,
            isRolling && hiddenUntilCss(rollStart + rollDuration / 3 + (rollEndDuration * (rollEndFrames - 1)) / rollEndFrames),
            !!flipStep && hiddenCss
          ]}
        />
      </div>
      {isStill && isHighlighted && <DieShine image={getStillRender(id, value)} />}
    </>
  )
}

/** What the die can do next. Already in the page, out of the frame: created when it starts to move, these pictures would leave it without any for an instant. */
const getNextRenders = (id: number, value: number | undefined, canBeModified: boolean) => {
  const renders = [getRollStartRender(id, value)]
  if (!canBeModified || value === undefined) return renders
  if (value > 1) renders.push(getFlipRender(id, value - 1))
  if (value < 6) renders.push(getFlipRender(id, value))
  return renders
}

/** When the player modifies the value of a die, it turns from one value to the next one, until the one they want */
const useShownValue = (value: number | undefined, rolledValue: number | undefined, isMoving: boolean) => {
  const [shown, setShown] = useState({ value, rolledValue })
  const mustReset = isMoving || shown.rolledValue !== rolledValue || shown.value === undefined || value === undefined
  if (mustReset && (shown.value !== value || shown.rolledValue !== rolledValue)) setShown({ value, rolledValue })
  return [mustReset ? value : shown.value, (value: number) => setShown({ value, rolledValue })] as const
}

type SequenceMotion = { frames: number; duration: number; delay?: number; isFirst?: boolean; isLast?: boolean; isBeforeStill?: boolean; isReversed?: boolean; onEnd?: () => void }

type SequenceProps = { image: string; motion?: SequenceMotion }

/**
 * Images side by side, shown one after the other, or out of the frame without a motion.
 * The first sequence shows its first image until it starts. The last sequence stays on its last image, the others make room for the next one.
 * Before the picture of the die at rest, which is sharper, the last image is left out: the die must not change once it is stopped.
 */
const Sequence: FC<SequenceProps> = ({ image, motion }) => (
  <img src={image} alt="" decoding="sync" draggable={false} onAnimationEnd={motion?.onEnd} css={[sequenceCss, motion && getSequenceMotionCss(motion)]} />
)

const getSequenceMotionCss = ({ frames, duration, delay = 0, isFirst, isLast, isBeforeStill, isReversed }: SequenceMotion) =>
  isBeforeStill
    ? css`
        animation: ${slideToLast(frames)} ${(duration * (frames - 1)) / frames}s steps(${frames - 1}, end) ${delay}s;
      `
    : css`
        animation: ${isLast ? slideToLast(frames) : slideOut} ${duration}s steps(${frames}, ${isLast ? 'jump-none' : 'end'}) ${delay}s
          ${isReversed ? 'reverse' : 'normal'} ${isFirst ? 'both' : 'forwards'};
      `

const slideOut = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(-100%); }
`

const slideToLast = (frames: number) => keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(${(100 / frames - 100).toFixed(4)}%); }
`

const hidden = keyframes`
  from, to { opacity: 0; }
`

/** A few milliseconds early: the die would blink if both pictures were missing at once */
const hiddenUntilCss = (time: number) => css`
  animation: ${hidden} ${Math.max(0, time - 0.004)}s;
`

const hiddenCss = css`
  opacity: 0;
`

/** Out of the frame until its animation starts */
const sequenceCss = css`
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  max-width: none;
  transform: translateX(100%);
`

/** Empty and under the die, it only carries the line around the selected one */
const outlineCss = css`
  position: absolute;
  inset: -0.31em 0 0.08em;
  border-radius: 0.36em;
  pointer-events: none;
`
