import { TableDimensions } from '@gamepark/react-game'
import { useMemo } from 'react'
import { portraitWidth } from './PortraitLayout'
import { usePortraitLayout } from './usePortraitLayout'

/** Under the header */
const margin = { top: 7, left: 0, right: 0, bottom: 0 }

export const usePortraitTable = (): Partial<TableDimensions> | undefined => {
  const height = usePortraitLayout()?.height
  return useMemo(
    () =>
      height === undefined
        ? undefined
        : // Drawn at the size it is first seen: larger, it would take too much memory on a phone
          { xMin: 0, xMax: portraitWidth, yMin: 0, yMax: height, margin, tableFontSize: (100 - margin.top) / height, zoom: true, maxZoom: 2.5 },
    [height]
  )
}
