import { css } from '@emotion/react'
import BlackMetal from '../images/theme/BlackMetal.webp'
import BlueKey from '../images/theme/BlueKey.webp'
import Metal from '../images/theme/Metal.webp'
import OrangeKey from '../images/theme/OrangeKey.webp'
import Screw from '../images/theme/Screw.webp'
import { black, blackMetal, blueKey, blueKeyShade, blueKeyShade2, dialDark, dialLight, metal, metalRim, orangeKey, orangeKeyShade, orangeKeyShade2, rim, shadow, shine, white } from './colors'

/** The materials of the printed control panel */

/** A sheet of metal with a screw in each corner. --screw is the size of a screw, --screw-gap its distance to the edges. */
export const screwedMetalCss = css`
  background:
    url(${Screw}) left var(--screw-gap) top var(--screw-gap) / var(--screw) var(--screw) no-repeat,
    url(${Screw}) right var(--screw-gap) top var(--screw-gap) / var(--screw) var(--screw) no-repeat,
    url(${Screw}) left var(--screw-gap) bottom var(--screw-gap) / var(--screw) var(--screw) no-repeat,
    url(${Screw}) right var(--screw-gap) bottom var(--screw-gap) / var(--screw) var(--screw) no-repeat,
    url(${Metal}) center / 260px,
    ${metal};
`

export const metalEdge = `inset 0 2px 1px ${shine(0.6)}, inset 0 -3px 3px ${shadow(0.4)}, inset 0 0 0 1px ${metalRim}`

/** The worn black metal around the instruments */
export const blackFrameCss = css`
  background: url(${BlackMetal}) center / 120px ${blackMetal};
  box-shadow:
    0 1px 0 ${shine(0.5)},
    inset 0 0 0 1px ${black};
`

/** A dark screen set in the metal */
export const screenCss = css`
  background: radial-gradient(circle, ${dialLight}, ${dialDark});
  box-shadow:
    inset 0 0 1em ${black},
    0 0 0 0.2em ${rim},
    0 0.3em 0 ${shine(0.4)};
  color: ${white};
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
export const blueKeyCss = key(BlueKey, blueKeyShade(0.72), blueKeyShade2(0.4), blueKey)
export const orangeKeyCss = key(OrangeKey, orangeKeyShade(0.6), orangeKeyShade2(0.25), orangeKey)
