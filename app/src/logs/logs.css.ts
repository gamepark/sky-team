import { css } from '@emotion/react'
import { glowHalo, greenDeep, lit, night, red, white } from '../theme/colors'

/** A line of the journal, on the screen of the journal. The live log changes these variables: see LiveLog. */
export const rowCss = css`
  padding: var(--log-padding, 0.15em 0.2em);
  border-bottom: var(--log-line, 0.06em solid ${glowHalo(0.28)});
  border-radius: var(--log-radius, 0);
  background: var(--log-background, none);

  > div {
    flex: 1;
    min-width: 0;
  }
`

const barCss = css`
  margin-top: var(--log-bar-margin, 0.5em);
  padding: 0.35em 0.7em;
  border-radius: var(--log-radius, 0);
  color: ${white};
  font-weight: 700;

  > div {
    flex: 1;
  }
`

/** A new round: a yellow bar across the journal, as the markings of the control panel */
export const roundCss = css`
  ${barCss};
  background: ${lit};
  color: ${night};
`

export const victoryCss = css`
  ${barCss};
  background: ${greenDeep};
`

export const defeatCss = css`
  ${barCss};
  background: ${red};
`

export const iconCss = css`
  && {
    width: auto;
    height: 1.15em;
    margin-right: 0.35em;
    filter: drop-shadow(0 0 0.1em ${night});
  }
`

export const roundTokenCss = css`
  && {
    border-radius: 50%;
  }
`

/** What follows from the action is lighter than the action */
export const lineCss = css`
  display: flex;
  align-items: center;
  font-weight: 500;
`
