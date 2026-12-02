import { useEffect, useRef, useState, type ReactNode } from 'react'
import { isValidElement, cloneElement, type ReactElement } from 'react'
import { ChevronRight } from 'lucide-react'
import { Button } from 'counterfoil-starter-kit'

type DropdownVariant = 'button' | 'text'
type DropdownSize = 'sm' | 'md' | 'lg'

export type DropdownSubmenuItem = {
  id: string
  label: string
  onSelect: () => void
}

export type DropdownItem = {
  id: string
  label: string
  onSelect?: () => void
  disabled?: boolean
  submenu?: DropdownSubmenuItem[]
  /** Highlights the matching submenu row (e.g. current language code). */
  selectedSubmenuId?: string
}

type DropdownButtonVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'quaternary'
  | 'link'

type DropdownProps = {
  label?: string
  items: DropdownItem[]
  variant?: DropdownVariant
  size?: DropdownSize
  showText?: boolean
  showIconLeft?: boolean
  showIconRight?: boolean
  iconLeft?: ReactNode
  iconRight?: ReactNode
  triggerAriaLabel?: string
  /** Counterfoil `Button` variant when `variant="button"` (default primary). */
  buttonVariant?: DropdownButtonVariant
}

const sizeClasses: Record<DropdownSize, string> = {
  sm: 'p-2 text-xs',
  md: 'p-3 text-sm',
  lg: 'p-4 text-base',
}

const iconSizes: Record<DropdownSize, number> = {
  sm: 12,
  md: 16,
  lg: 24,
}

const menuPanelClassName =
  'rounded-md border border-slate-200 bg-white shadow-lg z-50'

export default function Dropdown({
  label = '',
  items,
  variant = 'button',
  size = 'md',
  showText = true,
  showIconLeft,
  showIconRight,
  iconLeft,
  iconRight,
  triggerAriaLabel,
  buttonVariant = 'primary',
}: DropdownProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [openSubmenuId, setOpenSubmenuId] = useState<string | null>(null)
  const iconSize = iconSizes[size]
  const displayIconLeft = showIconLeft ?? Boolean(iconLeft)
  const displayIconRight = showIconRight ?? Boolean(iconRight)

  const closeAll = () => {
    setOpen(false)
    setOpenSubmenuId(null)
  }

  useEffect(() => {
    if (!open) {
      return
    }

    const handlePointerDown = (event: PointerEvent) => {
      const root = rootRef.current
      if (!root || root.contains(event.target as Node)) {
        return
      }
      closeAll()
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeAll()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const renderIcon = (icon: ReactNode) => {
    if (!icon) return null
    if (isValidElement(icon)) {
      return cloneElement(icon as ReactElement<{ size?: number }>, {
        size: iconSize,
      })
    }
    return icon
  }

  const getIconProps = () => {
    if (displayIconRight && iconRight) {
      return {
        icon: renderIcon(iconRight),
        iconPosition: 'right' as const,
      }
    }
    if (displayIconLeft && iconLeft) {
      return {
        icon: renderIcon(iconLeft),
        iconPosition: 'left' as const,
      }
    }
    return {}
  }

  const itemRowClassName =
    'flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-black hover:bg-slate-50 disabled:opacity-50 disabled:pointer-events-none'

  return (
    <div ref={rootRef} className="relative" data-component="Dropdown">
      {variant === 'button' ? (
        <Button
          variant={buttonVariant}
          size={size}
          onClick={() => {
            setOpen((prev) => !prev)
            if (open) {
              setOpenSubmenuId(null)
            }
          }}
          aria-label={triggerAriaLabel}
          {...getIconProps()}
        >
          {showText ? label : null}
        </Button>
      ) : (
        <button
          type="button"
          onClick={() => {
            setOpen((prev) => !prev)
            if (open) {
              setOpenSubmenuId(null)
            }
          }}
          aria-label={triggerAriaLabel}
          className={`inline-flex items-center gap-2 rounded-md text-black hover:bg-slate-100 ${sizeClasses[size]}`}
        >
          {displayIconLeft && (
            <span className="inline-flex items-center text-black">
              {renderIcon(iconLeft)}
            </span>
          )}
          {showText && label}
          {displayIconRight && (
            <span className="inline-flex items-center text-black">
              {renderIcon(iconRight)}
            </span>
          )}
        </button>
      )}

      {open && (
        <div
          className={`absolute right-0 mt-2 w-56 ${menuPanelClassName}`}
          role="menu"
        >
          {items.map((item) => {
            const hasSubmenu = Boolean(item.submenu?.length)

            if (hasSubmenu) {
              const submenuOpen = openSubmenuId === item.id
              return (
                <div key={item.id} className="relative">
                  <button
                    type="button"
                    role="menuitem"
                    aria-haspopup="menu"
                    aria-expanded={submenuOpen}
                    disabled={item.disabled}
                    onClick={() =>
                      setOpenSubmenuId((prev) =>
                        prev === item.id ? null : item.id,
                      )
                    }
                    className={itemRowClassName}
                  >
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    <ChevronRight
                      size={14}
                      className="shrink-0 text-slate-500"
                      aria-hidden
                    />
                  </button>
                  {submenuOpen && (
                    <div
                      className={`absolute right-full top-0 z-10 mr-1 max-h-80 w-56 overflow-y-auto ${menuPanelClassName}`}
                      role="menu"
                      aria-label={item.label}
                    >
                      {item.submenu!.map((subItem) => {
                        const selected =
                          item.selectedSubmenuId === subItem.id
                        return (
                          <button
                            key={subItem.id}
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              subItem.onSelect()
                              closeAll()
                            }}
                            className={`${itemRowClassName} ${
                              selected ? 'bg-slate-100 font-semibold' : ''
                            }`}
                          >
                            {subItem.label}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            }

            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  closeAll()
                  item.onSelect?.()
                }}
                disabled={item.disabled}
                className={itemRowClassName}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}