import { createContext } from 'react'

/** The choice of the abilities opens from the header and from the middle of the table */
export const AbilitiesDialogContext = createContext<{ isOpen: boolean; setIsOpen: (isOpen: boolean) => void }>({ isOpen: false, setIsOpen: () => undefined })
