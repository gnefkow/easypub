import { BookA, ListTodo, StickyNote } from 'lucide-react'
import Tooltip from '../Tooltip'
import SelectButton from './SelectButton'
import type { RightSidebarPanel } from './types'

type RightNavBarProps = {
  activePanel: RightSidebarPanel | null
  queueCount: number
  onSelect: (panel: RightSidebarPanel) => void
}

const PANELS: { id: RightSidebarPanel; label: string; icon: typeof ListTodo }[] = [
  { id: 'queue', label: 'Queue', icon: ListTodo },
  { id: 'endnotes', label: 'Endnotes', icon: StickyNote },
  { id: 'dictionary', label: 'Spellcheck & Dictionary', icon: BookA },
]

export default function RightNavBar({
  activePanel,
  queueCount,
  onSelect,
}: RightNavBarProps) {
  return (
    <nav
      className={[
        'flex h-full w-11 shrink-0 flex-col items-center gap-1 bg-bg-primary py-3',
        activePanel ? 'border-l-2 border-border-card' : '',
      ].join(' ')}
      data-component="RightNavBar"
      aria-label="Right sidebar"
    >
      {PANELS.map(({ id, label, icon: Icon }) => (
        <Tooltip key={id} label={label} placement="left">
          <SelectButton
            size="lg"
            selected={activePanel === id}
            aria-label={label}
            onClick={() => onSelect(id)}
          >
            <Icon size={18} strokeWidth={1.75} />
            {id === 'queue' && queueCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-semibold leading-none text-white">
                {queueCount > 99 ? '99+' : queueCount}
              </span>
            )}
          </SelectButton>
        </Tooltip>
      ))}
    </nav>
  )
}