import type { ReactNode } from 'react'

type TooltipProps = {
  label: string
  children: ReactNode
  placement?: 'bottom' | 'left'
}

export default function Tooltip({ label, children, placement = 'bottom' }: TooltipProps) {
  const positionClass =
    placement === 'left'
      ? 'right-full top-1/2 mr-2 -translate-y-1/2'
      : '-bottom-8 left-1/2 -translate-x-1/2'

  return (
    <div className="group/tooltip relative inline-flex">
      {children}
      <span
        className={`pointer-events-none absolute z-50 whitespace-nowrap rounded bg-slate-800 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover/tooltip:opacity-100 ${positionClass}`}
      >
        {label}
      </span>
    </div>
  )
}
