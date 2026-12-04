import { useState, type ReactNode, type RefObject, type UIEvent } from 'react'

const SCROLL_SHADOW_THRESHOLD_PX = 3

type RightSidebarPanelProps = {
  title: string
  count: number
  dataComponent: string
  scrollContainerRef?: RefObject<HTMLDivElement | null>
  children: ReactNode
}

export default function RightSidebarPanel({
  title,
  count,
  dataComponent,
  scrollContainerRef,
  children,
}: RightSidebarPanelProps) {
  const [headerScrolled, setHeaderScrolled] = useState(false)

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    setHeaderScrolled(event.currentTarget.scrollTop > SCROLL_SHADOW_THRESHOLD_PX)
  }

  return (
    <div
      className="box-border flex h-full min-h-0 min-w-0 w-full flex-col overflow-hidden border-0 bg-bg-primary font-uiTypeface"
      data-component={dataComponent}
    >
      <div
        className={[
          'right-sidebar-panel-header z-10 flex shrink-0 items-center justify-between bg-bg-primary px-[24px] pb-4 pt-4',
          headerScrolled ? 'right-sidebar-panel-header--scrolled' : '',
        ].join(' ')}
      >
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          {title}
        </h2>
        <span className="text-xs text-slate-400">{count}</span>
      </div>
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="right-sidebar-panel__body min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-[24px] pb-4"
      >
        {children}
      </div>
    </div>
  )
}