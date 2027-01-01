import { css } from '@emotion/react'

/** On the table and the header, which are in front of the view */
export const leavingCss = (isGone: boolean, distance: string) => css`
  transition: translate 0.6s ${isGone ? '0.1s cubic-bezier(0.5, 0, 0.9, 0.5)' : 'ease-out'};
  translate: ${isGone ? `0 ${distance}` : 'none'};

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`
