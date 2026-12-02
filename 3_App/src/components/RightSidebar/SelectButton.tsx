import type { ButtonHTMLAttributes, ReactNode } from 'react'

type SelectButtonProps = {
  selected: boolean
  children: ReactNode
} & Pick<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'aria-label' | 'type'>

export default function SelectButton({
  selected,
  children,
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
      className={[
        'relative flex h-9 w-9 items-center justify-center rounded-md transition-colors',
        selected
          ? 'bg-bg-tertiary text-fg-primary'
          : 'bg-transparent text-text-tertiary hover:bg-bg-secondary hover:text-text-secondary',
      ].join(' ')}
    >
      {children}
    </button>
  )
}