import { css } from '@emotion/react'
import { PlayMoveButton } from '@gamepark/react-game'
import { FC, ReactNode } from 'react'
import { Trans } from 'react-i18next'
import { getTrackHeight, trackSize } from '../locators/TableLayout'
import { usePortraitLayout } from '../portrait/usePortraitLayout'
import { black, lit, numerals, screen, shine, white } from '../theme/colors'
import { fullScreenClass } from '../theme/dialog.css'
import { blackFrameCss } from '../theme/textures'
import { FlightAltitude, FlightApproach } from './FlightTracks'
import { HelpText } from './HelpText'
import { HelpTopic, linkedTopicHelp } from './HelpTopic'
import { sheetCss, titleCss } from './sheet.css'
import { AltitudeRules, ApproachRules } from './TrackHelps'
import { useFlight } from './useFlight'

/** A vertical screen only shows one space of each track: this window shows both, side by side, as large as the screen allows */
const TracksSheet: FC = () => {
  const flight = useFlight()
  const height = Math.max(getTrackHeight(flight.airport + 1), getTrackHeight(flight.altitudes.length))
  const fontSize = `min(${84 / (2 * trackSize.width + 1.6)}dvw, calc((100dvh - 20.5em) / ${height}))`
  return (
    <div css={[sheetCss, sheetSpaceCss]} className={fullScreenClass}>
      <h2 css={titleCss}>
        <HelpText k="tracks.title" en="Position of the plane" />
      </h2>
      <div css={tracksCss}>
        <Track rules={HelpTopic.ApproachRules} name={<HelpText k="tracks.approach" en="Approach: rules" />}>
          <div style={{ fontSize }}>
            <FlightApproach flight={flight} scale={1} />
          </div>
        </Track>
        <Track rules={HelpTopic.AltitudeRules} name={<HelpText k="tracks.altitude" en="Altitude: rules" />}>
          <div style={{ fontSize }}>
            <FlightAltitude flight={flight} scale={1} />
          </div>
        </Track>
      </div>
      <div css={factsCss}>
        <Fact value={flight.airport - flight.position}>
          <HelpText k="tracks.spaces" en="{count, plural, one {space to the airport} other {spaces to the airport}}" values={{ count: flight.airport - flight.position }} />
        </Fact>
        <Fact value={flight.rounds - flight.round}>
          <HelpText k="tracks.rounds" en="{count, plural, one {round after this one} other {rounds after this one}}" values={{ count: flight.rounds - flight.round }} />
        </Fact>
        <Fact value={flight.planes.getQuantity()}>
          {flight.scenario.penguins ? (
            <HelpText k="tracks.penguins" en="{count, plural, one {penguin on the track} other {penguins on the track}}" values={{ count: flight.planes.getQuantity() }} />
          ) : (
            <HelpText k="tracks.planes" en="{count, plural, one {airplane on the track} other {airplanes on the track}}" values={{ count: flight.planes.getQuantity() }} />
          )}
        </Fact>
      </div>
      <PlayMoveButton move={linkedTopicHelp(HelpTopic.Scenario)} transient css={[keyCss, scenarioKeyCss]}>
        <Trans i18nKey="scenario.show" defaults="Scenario" />
      </PlayMoveButton>
    </div>
  )
}

const Track: FC<{ rules: HelpTopic; name: ReactNode; children: ReactNode }> = ({ rules, name, children }) => (
  <div css={trackCss}>
    <div css={frameCss}>{children}</div>
    <PlayMoveButton move={linkedTopicHelp(rules)} transient css={keyCss}>
      {name}
    </PlayMoveButton>
  </div>
)

const Fact: FC<{ value: number; children: ReactNode }> = ({ value, children }) => (
  <div>
    <strong>{value}</strong>
    <span>{children}</span>
  </div>
)

const useIsPortraitTable = () => usePortraitLayout() !== undefined

export const ApproachHelp: FC = () => (useIsPortraitTable() ? <TracksSheet /> : <ApproachRules />)

export const AltitudeHelp: FC = () => (useIsPortraitTable() ? <TracksSheet /> : <AltitudeRules />)

const sheetSpaceCss = css`
  justify-content: space-between;
`

/** Both tracks start at the bottom: the plane is late when its frame is higher on the altitude than on the approach */
const tracksCss = css`
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: end;
  align-self: center;
  gap: 0.8em;
`

const trackCss = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.55em;
`

const frameCss = css`
  ${blackFrameCss};
  padding: 0.35em;
  border-radius: 0.6em;
`

const keyCss = css`
  && {
    align-self: stretch;
    margin: 0 0.16em;
    padding: 0.5em 0.4em;
  }
`

const scenarioKeyCss = css`
  && {
    margin: 0.7em 0.3em 0.3em;
  }
`

const factsCss = css`
  display: flex;
  margin: 0.7em 0.2em 0;
  padding: 0.35em 0.3em 0.45em;
  border-radius: 0.5em;
  background: ${screen};
  box-shadow:
    inset 0 0 0.6em ${black},
    0 1px 0 ${shine(0.5)};
  color: ${white};

  > div {
    flex: 1;
    text-align: center;
  }

  strong {
    display: block;
    color: ${lit};
    font-family: ${numerals};
    font-size: 1.5em;
    font-weight: 400;
    line-height: 1.15;
  }

  span {
    display: block;
    font-size: 0.9em;
    line-height: 1.15;
  }
`
