import { css } from '@emotion/react'
import BlackMetal from '../images/theme/BlackMetal.webp'
import BlueKey from '../images/theme/BlueKey.webp'
import Metal from '../images/theme/Metal.webp'
import OrangeKey from '../images/theme/OrangeKey.webp'
import Screw from '../images/theme/Screw.webp'

/** The materials of the printed control panel */
const metalColor = '#a5b9ba'
export const rim = '#26282b'

/** A sheet of metal with a screw in each corner. --screw is the size of a screw, --screw-gap its distance to the edges. */
export const screwedMetalCss = css`
  background:
    url(${Screw}) left var(--screw-gap) top var(--screw-gap) / var(--screw) var(--screw) no-repeat,
    url(${Screw}) right var(--screw-gap) top var(--screw-gap) / var(--screw) var(--screw) no-repeat,
    url(${Screw}) left var(--screw-gap) bottom var(--screw-gap) / var(--screw) var(--screw) no-repeat,
    url(${Screw}) right var(--screw-gap) bottom var(--screw-gap) / var(--screw) var(--screw) no-repeat,
    url(${Metal}) center / 260px,
    ${metalColor};
`

export const metalEdge = 'inset 0 2px 1px rgba(255, 255, 255, 0.6), inset 0 -3px 3px rgba(0, 0, 0, 0.4), inset 0 0 0 1px #46585a'

/** The worn black metal around the instruments */
export const blackFrameCss = css`
  background: url(${BlackMetal}) center / 120px #17181a;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.5),
    inset 0 0 0 1px #000000;
`

/** A dark screen set in the metal */
export const screenCss = css`
  background: radial-gradient(circle, #1b2360, #0a0d26);
  box-shadow:
    inset 0 0 1em #000000,
    0 0 0 0.2em ${rim},
    0 0.3em 0 rgba(255, 255, 255, 0.4);
  color: #ffffff;
`

const key = (image: string, shade: string, hover: string, color: string) => css`
  background: linear-gradient(${shade}, ${shade}), url(${image}) center / 110px, ${color};

  &:hover {
    background: linear-gradient(${hover}, ${hover}), url(${image}) center / 110px, ${color};
  }

  &:active {
    background: ${color};
  }
`

/** The lit keys of the panel, dark enough for white letters */
export const blueKeyCss = key(BlueKey, 'rgba(15, 20, 80, 0.72)', 'rgba(25, 34, 120, 0.4)', '#171c58')
export const orangeKeyCss = key(OrangeKey, 'rgba(90, 32, 0, 0.6)', 'rgba(110, 40, 0, 0.25)', '#7a3208')
