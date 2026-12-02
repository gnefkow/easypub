import { createPortal } from 'react-dom'
import { type MouseEvent, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from 'counterfoil-starter-kit'

type ModalProps = {
  open: boolean
  title?: string
  onClose?: () => void
  onOverlayClick?: () => void
  children: ReactNode
  widthClassName?: string
  stickyFooter?: boolean
  /** When sticky, let the body grow to fill space so long content scrolls (ProgressBox). */
  bodyFillsSpace?: boolean
  footer?: ReactNode
}

export default function Modal({
  open,
  title,
  onClose,
  onOverlayClick,
  children,
  widthClassName = 'max-w-md',
  stickyFooter = false,
  bodyFillsSpace = false,
  footer,
}: ModalProps) {
  if (!open || typeof document === 'undefined') {
    return null
  }

  let modalRoot = document.getElementById('modal-root')
  if (!modalRoot) {
    modalRoot = document.createElement('div')
    modalRoot.id = 'modal-root'
    document.body.appendChild(modalRoot)
  }

  const cardClassName = [
    'modal-card',
    widthClassName,
    stickyFooter ? 'modal-card--sticky-footer' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const closeControl = onClose ? (
    <div className="modal-card__close">
      <Button
        variant="tertiary"
        size="md"
        onClick={onClose}
        icon={<X size={16} />}
        aria-label="Close modal"
      />
    </div>
  ) : null

  const titleRow = title ? (
    <div
      className={[
        'modal-card__header',
        onClose ? 'modal-card__header--with-close' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <h3 className="font-uiTypeface text-h-3 font-heavy text-text-primary">
        {title}
      </h3>
    </div>
  ) : null

  const bodyClassName = [
    'modal-card__body font-uiTypeface text-body-1 text-text-secondary',
    stickyFooter && bodyFillsSpace ? 'modal-card__body--fill' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const handleOverlayClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) {
      return
    }
    onOverlayClick?.()
  }

  return createPortal(
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Modal'}
      onClick={onOverlayClick ? handleOverlayClick : undefined}
    >
      <div className={cardClassName}>
        {closeControl}
        {titleRow}
        {stickyFooter ? (
          <>
            <div className={bodyClassName}>{children}</div>
            {footer ? <div className="modal-card__footer">{footer}</div> : null}
          </>
        ) : (
          <div className={bodyClassName}>{children}</div>
        )}
      </div>
    </div>,
    modalRoot
  )
}
