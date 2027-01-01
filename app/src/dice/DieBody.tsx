import { css, keyframes } from '@emotion/react'
import { useAnimation, useMaterialContext } from '@gamepark/react-game'
import { isMoveItemType, isRollItemType, MaterialMove } from '@gamepark/rules-api'
import { LocationType } from '@gamepark/sky-team/material/LocationType'
import { MaterialType } from '@gamepark/sky-team/material/MaterialType'
import { PlayerRole } from '@gamepark/sky-team/PlayerRole'
import { FC, useState } from 'react'
import { getDiceTogether } from '../animations/diceTogether'
import { getDisplayedValue } from './diceSelection'
import { DiePicture } from './DiePicture'
import { DieShine } from './DieShine'
import { dieFrameCss, playedDownCss } from './diePicture.css'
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
  return (
    <>
      <div data-outline css={outlineCss} />
      {isRolling ? (
        <div css={[dieFrameCss, isPlayedDown && playedDownCss, getRollMotionCss(roll, animation!.duration)]}>
          <Sequence key="start" image={getRollStartRender(id, value)} frames={rollStartFrames} delay={rollStart} duration={rollDuration / 3} isFirst />
          <Sequence
            key="end"
            image={getRollEndRender(id, nextValue)}
            frames={rollEndFrames}
            delay={rollStart + rollDuration / 3}
            duration={(rollDuration * 2) / 3}
            isLast
          />
        </div>
      ) : shownValue !== undefined && value !== undefined && shownValue !== value ? (
        <div css={[dieFrameCss, isPlayedDown && playedDownCss]}>
          <Sequence
            key={`${shownValue}-${value > shownValue}`}
            image={getFlipRender(id, Math.min(shownValue, shownValue + Math.sign(value - shownValue)))}
            frames={flipFrames}
            duration={0.24}
            isReversed={value < shownValue}
            isLast
            onEnd={() => finishFlip(shownValue + Math.sign(value - shownValue))}
          />
        </div>
      ) : (
        <>
          <DiePicture id={id} value={value} isPlayedDown={isPlayedDown} />
          {isHighlighted && <DieShine image={getStillRender(id, value)} />}
        </>
      )}
    </>
  )
}

/** When the player modifies the value of a die, it turns from one value to the next one, until the one they want */
const useShownValue = (value: number | undefined, rolledValue: number | undefined, isMoving: boolean) => {
  const [shown, setShown] = useState({ value, rolledValue })
  const mustReset = isMoving || shown.rolledValue !== rolledValue || shown.value === undefined || value === undefined
  if (mustReset && (shown.value !== value || shown.rolledValue !== rolledValue)) setShown({ value, rolledValue })
  return [mustReset ? value : shown.value, (value: number) => setShown({ value, rolledValue })] as const
}

type SequenceProps = { image: string; frames: number; duration: number; delay?: number; isFirst?: boolean; isLast?: boolean; isReversed?: boolean; onEnd?: () => void }

/** Images side by side, shown one after the other. The first sequence shows its first image until it starts. The last sequence stays on its last image, the others make room for the next one. */
const Sequence: FC<SequenceProps> = ({ image, frames, duration, delay = 0, isFirst, isLast, isReversed, onEnd }) => (
  <img
    src={image}
    alt=""
    decoding="sync"
    draggable={false}
    onAnimationEnd={onEnd}
    css={[
      sequenceCss,
      css`
        animation: ${isLast ? slideToLast(frames) : slideOut} ${duration}s steps(${frames}, ${isLast ? 'jump-none' : 'end'}) ${delay}s
          ${isReversed ? 'reverse' : 'normal'} ${isFirst ? 'both' : 'forwards'};
      `
    ]}
  />
)

const slideOut = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(-100%); }
`

const slideToLast = (frames: number) => keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(${(100 / frames - 100).toFixed(4)}%); }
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
