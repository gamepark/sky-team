import { TableDimensions } from '@gamepark/react-game'
import { useMemo } from 'react'
import { portraitWidth } from './PortraitLayout'
import { usePortraitLayout } from './usePortraitLayout'

/** Under the header */
const margin = { top: 7, left: 0, right: 0, bottom: 0 }

const maxZoom = 2.5

/**
 * How much larger than it is first seen the table is drawn. Safari and Firefox only stretch this drawing when the table is zoomed: it would be
 * blurred. But it takes the memory of the larger size all the time, which a phone does not have
 */
const drawnScale = window.matchMedia('(pointer: coarse)').matches ? 1.5 : maxZoom

export const usePortraitTable = (): Partial<TableDimensions> | undefined => {
  const height = usePortraitLayout()?.height
  return useMemo(
    () =>
      height === undefined
        ? undefined
        : { xMin: 0, xMax: portraitWidth, yMin: 0, yMax: height, margin, tableFontSize: (drawnScale * (100 - margin.top)) / height, zoom: true, maxZoom },
    [height]
  )
}
