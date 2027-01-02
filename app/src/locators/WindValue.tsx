import { css } from '@emotion/react'
import { useFlight } from '../help/useFlight'
import { formatWind } from '../help/formatWind'
import { lit, night, numerals, shadow, white } from '../theme/colors'
import { useShortScreen } from '../views/shortScreen'

/** On a phone the printed numbers of the wind cannot be read: the one the plane points at, in large */
export const WindValue = () => {
  const wind = formatWind(useFlight().wind)
  // The board is larger when the phone is horizontal
  return <div css={[valueCss, useShortScreen() && smallerCss]}>{wind}</div>
}

const valueCss = css`
  position: absolute;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.95em;
  height: 1.48em;
  border: 0.1em solid ${lit};
  border-radius: 0.38em;
  background: ${night};
  box-shadow: 0 0.1em 0.3em ${shadow(0.6)};
  color: ${white};
  font-family: ${numerals};
  font-size: 2.15em;
  line-height: 1;
`

const smallerCss = css`
  font-size: 1.6em;
`
