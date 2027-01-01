import { useSyncExternalStore } from 'react'

/** A phone held horizontally: the height is what the control panel lacks */
const query = window.matchMedia('(orientation: landscape) and (max-height: 500px)')

export const isShortScreen = () => query.matches

const listen = (onChange: () => void) => {
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/** The component renders again when the screen becomes short, or no longer is */
export const useShortScreen = () => useSyncExternalStore(listen, isShortScreen)
