import { css, keyframes, Keyframes } from '@emotion/react'

/** When a die leaves and stops, as parts of the roll, and how it flies, in em and degrees */
type RollMotion = { start: number; end: number; motion: Keyframes }

const fly = (x: number, height: number, angle: number) => keyframes`
  0% {
    transform: none;
    animation-timing-function: ease-out;
  }
  30% {
    transform: translate(${x}em, ${-height}em) rotate(${angle}deg);
    animation-timing-function: ease-in;
  }
  62% {
    transform: translate(${x * 0.6}em, 0) rotate(${angle * 0.5}deg);
    animation-timing-function: ease-out;
  }
  78% {
    transform: translate(${x * 0.25}em, ${-height * 0.25}em) rotate(${angle * 0.15}deg);
    animation-timing-function: ease-in;
  }
  100% {
    transform: none;
  }
`

/** Dice thrown together never leave, fly nor stop the same way */
const handMotions: RollMotion[] = [
  { start: 0.06, end: 0.9, motion: fly(0.3, 0.75, -28) },
  { start: 0, end: 0.76, motion: fly(-0.25, 0.95, 20) },
  { start: 0.14, end: 1, motion: fly(0.2, 0.6, 34) },
  { start: 0.03, end: 0.84, motion: fly(-0.35, 0.85, -18) }
]

const aloneMotion: RollMotion = { start: 0, end: 1, motion: fly(0.2, 0.6, -20) }

export const getRollMotion = (order: number | undefined) => (order === undefined ? aloneMotion : handMotions[order % handMotions.length])

export const getRollMotionCss = ({ start, end, motion }: RollMotion, duration: number) => css`
  animation: ${motion} ${(end - start) * duration}s ${start * duration}s both;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`
