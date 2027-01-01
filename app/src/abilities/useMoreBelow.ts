import { useCallback, useEffect, useState } from 'react'

/** Whether a list still has something to show below, and how to go there */
export const useMoreBelow = () => {
  const [list, ref] = useState<HTMLElement | null>(null)
  const [hasMore, setHasMore] = useState(false)
  useEffect(() => {
    if (!list) return
    const update = () => setHasMore(list.scrollHeight - list.clientHeight - list.scrollTop > 20)
    const observer = new ResizeObserver(update)
    observer.observe(list)
    list.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      list.removeEventListener('scroll', update)
    }
  }, [list])
  const showMore = useCallback(() => list?.scrollBy({ top: list.clientHeight * 0.8, behavior: 'smooth' }), [list])
  return { ref, hasMore, showMore }
}
