import { css } from '@emotion/react'
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons/faArrowLeft'
import { faXmark } from '@fortawesome/free-solid-svg-icons/faXmark'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { keyRimCss } from './buttons'
import { blueKeyCss, orangeKeyCss } from './textures'
import { lit, white } from './colors'

type DialogKeyProps = { onClick: () => void }

export const DialogCloseButton: FC<DialogKeyProps> = ({ onClick }) => {
  const { t } = useTranslation('common')
  return (
    <button aria-label={t('Close')} css={[keyCss, orangeKeyCss, closeCss]} onClick={onClick}>
      <FontAwesomeIcon icon={faXmark} />
    </button>
  )
}

export const DialogBackButton: FC<DialogKeyProps> = ({ onClick }) => {
  const { t } = useTranslation('common')
  return (
    <button aria-label={t('Back')} css={[keyCss, blueKeyCss, backCss]} onClick={onClick}>
      <FontAwesomeIcon icon={faArrowLeft} />
    </button>
  )
}

const keyCss = css`
  ${keyRimCss};
  position: absolute;
  z-index: 100;
  top: calc(var(--screw-gap) + var(--key) * 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--key);
  height: var(--key);
  padding: 0;
  border-radius: calc(var(--key) * 0.2);
  color: ${white};
  cursor: pointer;

  /* A finger needs 44px */
  &::before {
    content: '';
    position: absolute;
    inset: min(0px, (var(--key) - 44px) / 2);
  }

  > svg {
    font-size: calc(var(--key) * 0.5);
  }

  &:focus-visible {
    outline: 0.3em solid ${lit};
    outline-offset: 0.4em;
  }
`

const beside = 'calc(var(--screw-gap) + var(--screw) + var(--key) * 0.18)'

const closeCss = css`
  right: ${beside};
`

const backCss = css`
  left: ${beside};
`
