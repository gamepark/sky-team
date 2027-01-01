import { css } from '@emotion/react'
import { faTriangleExclamation } from '@fortawesome/free-solid-svg-icons/faTriangleExclamation'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { FC, ReactNode } from 'react'
import LightOn from '../images/theme/LightOn.webp'
import { glow, greenDeep, ledLight, ledOff, lit, litText, night, orange, red, shine, white } from '../theme/colors'
import { sheetClass } from '../theme/dialog.css'
import { blackFrameCss, screenCss } from '../theme/textures'
import { HelpText } from './HelpText'
import { sheetCss, titleCss } from './sheet.css'

/** A sheet of the control panel: the title on the metal, the instrument in its frame, and the rule on a screen */
export const HelpSheet: FC<{ title: ReactNode; mandatory?: boolean; picture?: ReactNode; children?: ReactNode }> = ({
  title,
  mandatory,
  picture,
  children
}) => (
  <div css={sheetCss} className={sheetClass}>
    <h2 css={titleCss}>
      {title}
      {mandatory && <FontAwesomeIcon icon={faTriangleExclamation} css={mandatoryCss} />}
    </h2>
    <div css={bodyCss}>
      {picture && <div css={pictureCss}>{picture}</div>}
      <div css={textCss}>{children}</div>
    </div>
  </div>
)

/** What the piece is for, before any rule */
export const Goal: FC<{ children?: ReactNode }> = ({ children }) => <p css={goalCss}>{children}</p>

/** The rules, one per line, with the lights of the control panel */
export const Rules: FC<{ children?: ReactNode }> = ({ children }) => <ul css={rulesCss}>{children}</ul>

/** What the rule means now in the game */
export const Now: FC<{ title?: ReactNode; children?: ReactNode }> = ({ title, children }) => (
  <section css={nowCss}>
    <h3>{title ?? <HelpText k="now" en="Right now" />}</h3>
    {children}
  </section>
)

export const Defeat: FC<{ children?: ReactNode }> = ({ children }) => (
  <section css={[boxCss, defeatCss]}>
    <h3>
      <HelpText k="defeat" en="Defeat" />
    </h3>
    {children}
  </section>
)

export const Victory: FC<{ children?: ReactNode }> = ({ children }) => (
  <section css={[boxCss, victoryCss]}>
    <h3>
      <HelpText k="victory" en="Needed to win" />
    </h3>
    {children}
  </section>
)

export const Attention: FC<{ children?: ReactNode }> = ({ children }) => <section css={[boxCss, attentionCss]}>{children}</section>

/** A condition of the landing, met or not yet */
export const Check: FC<{ done: boolean; children?: ReactNode }> = ({ done, children }) => (
  <li css={checkCss}>
    <span css={[lightCss, !done && offCss]} aria-hidden />
    <span>{children}</span>
  </li>
)

const bodyCss = css`
  display: flex;
  align-items: flex-start;
  gap: 0.9em;
  min-height: 0;
  padding: 0.25em;

  > div {
    box-sizing: border-box;
  }

  /* Side by side, only the screen scrolls */
  @media (min-aspect-ratio: 1/1) {
    > div:last-of-type {
      align-self: stretch;
      overflow-y: auto;
    }
  }

  @media (max-aspect-ratio: 1/1) {
    flex-direction: column;
    align-items: stretch;
    gap: 0.7em;
    overflow-y: auto;

    > div {
      flex: none;
      max-width: none;
    }
  }
`

const pictureCss = css`
  ${blackFrameCss};
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: center;
  gap: 0.6em;
  padding: 0.5em;
  border-radius: 0.6em;
`

const textCss = css`
  ${screenCss};
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 14em;
  max-width: 27em;
  padding: 0.9em 1em 0.4em;
  border-radius: 0.55em;

  p {
    margin: 0 0 0.6em;
  }
`

const goalCss = css`
  && {
    margin: 0 0 0.6em;
  }
  order: -2;
  font-size: 1.1em;
  font-weight: 700;
  line-height: 1.3;
`

const mandatoryCss = css`
  margin-left: 0.4em;
  color: ${lit};
  font-size: 0.8em;
`

const rulesCss = css`
  margin: 0 0 0.7em;
  padding: 0;
  list-style: none;

  > li {
    position: relative;
    margin-bottom: 0.4em;
    padding-left: 1em;
  }

  > li::before {
    content: '';
    position: absolute;
    top: 0.42em;
    left: 0;
    width: 0.5em;
    height: 0.5em;
    border-radius: 50%;
    background: ${glow};
    box-shadow: 0 0 0.4em ${glow};
  }
`

/** Right after the purpose of the piece: it is what the player came to read */
const nowCss = css`
  order: -1;
  margin: 0 0 0.8em;
  padding: 0.4em 0.7em 0.5em;
  border: 0.12em solid ${lit};
  border-radius: 0.35em;
  color: ${litText};

  h3 {
    margin: 0;
    font-size: 1em;
    font-weight: 700;
  }

  p {
    margin: 0;
  }
`

const boxCss = css`
  margin: 0 0 0.6em;
  padding: 0.4em 0.7em 0.5em;
  border-radius: 0.35em;

  h3 {
    margin: 0;
    font-size: 1em;
    font-weight: 700;
  }

  p {
    margin: 0;
  }

  &&& button {
    border-color: currentColor;
    color: inherit;
  }

  &&& button:hover {
    background: ${shine(0.25)};
  }
`

const defeatCss = css`
  background: ${red};
  color: ${white};
`

const victoryCss = css`
  background: ${greenDeep};
  color: ${white};
`

const attentionCss = css`
  background: ${orange};
  color: ${night};
`

const checkCss = css`
  && {
    display: flex;
    align-items: center;
    gap: 0.6em;
    padding: 0;
  }

  &&::before {
    display: none;
  }
`

/** A switch of the panel with its light: green once it is done, red until then */
const lightCss = css`
  flex: none;
  width: 2.6em;
  height: 1.46em;
  border-radius: 0.3em;
  background: url(${LightOn}) center / 100% 100%;
`

const offCss = css`
  background: radial-gradient(circle at 74% 50%, ${ledLight} 0, ${red} 0.42em, ${ledOff} 0.5em);
`
