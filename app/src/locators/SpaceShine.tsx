import { css } from '@emotion/react'
import { shineEffect } from '@gamepark/react-game'

/** The shine of the framework cuts what goes beyond the space, and the area for the finger does: here, it only cuts itself */
export const SpaceShine = () => <div css={[spaceShineCss, shineEffect]} />

const spaceShineCss = css`
  position: absolute;
  inset: 0;
  display: var(--space-shine, none);
  border-radius: inherit;
  pointer-events: none;
`
