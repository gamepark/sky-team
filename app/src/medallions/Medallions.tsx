import { FC, PropsWithChildren } from 'react'
import { copilotLight, lit, medallion, numerals, pilotLight, white } from '../theme/colors'

const Medallion: FC<PropsWithChildren> = ({ children }) => (
  <svg viewBox="0 0 100 100" aria-hidden>
    {children}
  </svg>
)

type ArrowHeadProps = { x: number; y: number; angle: number; color: string }

const ArrowHead: FC<ArrowHeadProps> = ({ x, y, angle, color }) => (
  <path transform={`translate(${x} ${y}) rotate(${angle})`} d="M-11 -10L11 0L-11 10Z" fill={color} />
)

type FlatDieProps = { x: number; y: number; size: number; color?: string; angle?: number; value?: number | string }

const FlatDie: FC<FlatDieProps> = ({ x, y, size, color = white, angle = 0, value }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <rect x={-size / 2} y={-size / 2} width={size} height={size} rx={size * 0.2} fill={color} />
    {value !== undefined && (
      <text y={size * 0.27} textAnchor="middle" fontFamily={numerals} fontSize={size * 0.74} fill={medallion}>
        {value}
      </text>
    )}
  </g>
)

/** The two arrows of the reroll token, one for each player */
const Loop = () => (
  <>
    <path d="M44 12A38 38 0 0 0 23 77" fill="none" stroke={pilotLight} strokeWidth={8} />
    <path d="M56 88A38 38 0 0 0 77 23" fill="none" stroke={copilotLight} strokeWidth={8} />
    <ArrowHead x={25} y={79} angle={45} color={pilotLight} />
    <ArrowHead x={75} y={21} angle={225} color={copilotLight} />
  </>
)

/** Both players can reroll their dice */
export const RerollMedallion = () => (
  <Medallion>
    <Loop />
    <FlatDie x={37} y={43} size={25} color={pilotLight} angle={-12} value={5} />
    <FlatDie x={62} y={57} size={25} color={copilotLight} angle={12} value={2} />
  </Medallion>
)

export const RerollDieMedallion = () => (
  <Medallion>
    <Loop />
    <FlatDie x={50} y={50} size={37} value="?" />
  </Medallion>
)

export const TurnDieMedallion: FC<{ value?: number }> = ({ value }) => (
  <Medallion>
    <path d="M17 26V66" stroke={pilotLight} strokeWidth={8} />
    <ArrowHead x={17} y={72} angle={90} color={pilotLight} />
    <path d="M83 74V34" stroke={copilotLight} strokeWidth={8} />
    <ArrowHead x={83} y={28} angle={-90} color={copilotLight} />
    <FlatDie x={50} y={50} size={42} value={value} />
  </Medallion>
)

export const SwapDiceMedallion = () => (
  <Medallion>
    <path d="M24 22H67" stroke={pilotLight} strokeWidth={7} />
    <ArrowHead x={73} y={22} angle={0} color={pilotLight} />
    <path d="M76 78H33" stroke={copilotLight} strokeWidth={7} />
    <ArrowHead x={27} y={78} angle={180} color={copilotLight} />
    <FlatDie x={32} y={50} size={29} color={pilotLight} />
    <FlatDie x={68} y={50} size={29} color={copilotLight} />
  </Medallion>
)

/** What one coffee changes on a die */
export const CoffeeMedallion: FC<{ change: 1 | -1 }> = ({ change }) => (
  <Medallion>
    <text x={48} y={67} textAnchor="middle" fontFamily={numerals} fontSize={46} fill={white}>
      {change > 0 ? '+1' : '−1'}
    </text>
  </Medallion>
)

/** There is more to see */
export const ZoomMedallion = () => (
  <Medallion>
    <path d="M57 57L77 77" stroke={white} strokeWidth={11} strokeLinecap="round" />
    <circle cx={43} cy={43} r={20} fill="none" stroke={white} strokeWidth={8} />
    <path d="M43 34V52M34 43H52" stroke={lit} strokeWidth={6} strokeLinecap="round" />
  </Medallion>
)
