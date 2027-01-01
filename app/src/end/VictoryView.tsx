import { css, keyframes } from '@emotion/react'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import Runway from '../images/table/Runway.jpg'
import { condensed, litText, nightShade, runwayGlow, runwayGlowHalo, tableShade, white } from '../theme/colors'

/** What is behind the control panel: the plane lands at sunset. The table leaves and comes back in front of it. */
export const VictoryView: FC<{ isShown: boolean }> = ({ isShown }) => {
  const { t } = useTranslation()
  return (
    <div css={[viewCss, isShown && shownCss]} aria-hidden={!isShown}>
      {isShown && (
        <>
          <div css={pictureCss} />
          <div css={flashCss} />
          <div css={shadeCss} />
          <p css={textCss} role="status">
            <strong>{t('end.victory', 'Safe landing!')}</strong>
            <span>{t('end.victory.detail', 'The plane has landed safely')}</span>
          </p>
        </>
      )}
    </div>
  )
}

const land = keyframes`
  from {
    transform: scale(1.22);
  }
`

const flash = keyframes`
  30% {
    opacity: 1;
  }
`

const rise = keyframes`
  from {
    opacity: 0;
    translate: 0 2em;
  }
`

const viewCss = css`
  position: absolute;
  inset: 0;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;

  @media (prefers-reduced-motion: reduce) {
    * {
      animation: none !important;
    }
  }
`

const shownCss = css`
  opacity: 1;
`

/** The plane is a little on the left of the picture: it stays in the middle of a phone */
const pictureCss = css`
  position: absolute;
  inset: 0;
  background: url(${Runway}) 46% 50% / cover;
  transform-origin: 50% 40%;
  animation: ${land} 3.4s cubic-bezier(0.15, 0.7, 0.3, 1);
`

const flashCss = css`
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 46% 36%, ${runwayGlow}, ${runwayGlowHalo(0.55)} 35%, ${runwayGlowHalo(0)} 70%);
  opacity: 0;
  animation: ${flash} 1.1s 0.5s;
`

const shadeCss = css`
  position: absolute;
  inset: 50% 0 0;
  background: linear-gradient(${tableShade(0)}, ${tableShade(0.92)} 55%);
`

const textCss = css`
  position: absolute;
  inset: auto 0 9%;
  display: flex;
  flex-direction: column;
  gap: 0.35em;
  margin: 0;
  color: ${white};
  font-family: ${condensed};
  font-size: min(5vh, 4.4vw);
  font-weight: 700;
  text-align: center;
  animation: ${rise} 0.5s 0.8s cubic-bezier(0.2, 1.4, 0.4, 1) backwards;

  > strong {
    color: ${litText};
    font-size: 2.9em;
    line-height: 1;
    text-shadow:
      0 0.05em 0 ${nightShade(1)},
      0 0 0.4em ${runwayGlowHalo(0.9)};
    text-wrap: balance;
  }
`
