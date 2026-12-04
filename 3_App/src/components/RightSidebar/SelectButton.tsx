import type { ButtonHTMLAttributes, ReactNode } from 'react'

/** Matches Counterfoil `Button` `size` (icon-only padding tokens). */
export type SelectButtonSize = 'sm' | 'md' | 'lg' | '2xl'

const ICON_ONLY_PADDING_CLASS: Record<SelectButtonSize, string> = {
  sm: 'p-[var(--button-icon-only-padding-sm)]',
  md: 'p-[var(--button-icon-only-padding-md)]',
  lg: 'p-[var(--button-icon-only-padding-lg)]',
  '2xl': 'p-[var(--button-icon-only-padding-2xl)]',
}

type SelectButtonProps = {
  selected: boolean
  children: ReactNode
  /** Counterfoil-aligned icon-only hit target; default `md`. */
  size?: SelectButtonSize
} & Pick<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'aria-label' | 'type'>

export default function SelectButton({
  selected,
  children,
  size = 'md',
  onClick,
  'aria-label': ariaLabel,
  type = 'button',
}: SelectButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={selected}
      data-component="SelectButton"
      data-size={size}
      className={[
        'relative inline-flex aspect-square items-center justify-center rounded-[var(--button-border-radius)] border-0 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        ICON_ONLY_PADDING_CLASS[size],
        selected
          ? 'bg-bg-tertiary text-fg-primary focus-visible:ring-button-tertiary'
          : 'bg-[var(--button-tertiary-bg)] text-[var(--button-tertiary-text)] hover:bg-[var(--button-tertiary-bg-hover)] active:bg-[var(--button-tertiary-bg-active)] focus-visible:ring-button-tertiary',
      ].join(' ')}
    >
      {children}
    </button>
  )
}