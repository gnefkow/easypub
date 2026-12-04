import ContentSurface, { type ContentSurfaceProps } from './ContentSurface'
import RightNavBar from './RightNavBar'
import type { RightSidebarPanel } from './types'

type RightSidebarProps = Omit<ContentSurfaceProps, 'panel'> & {
  panel: RightSidebarPanel | null
  queueCount: number
  onSelectPanel: (panel: RightSidebarPanel) => void
}

export default function RightSidebar({
  panel,
  queueCount,
  onSelectPanel,
  ...contentProps
}: RightSidebarProps) {
  return (
    <div className="flex h-full min-h-0 w-max max-w-full shrink-0 flex-col">
      <div className="reader-card-elevated flex min-h-0 min-w-0 flex-1 flex-col">
        <div
          className="reader-card-shell flex min-h-0 flex-1 flex-col"
          data-component="RightSidebar"
        >
          <div className="flex min-h-0 min-w-0 flex-1 items-stretch overflow-hidden">
            {panel && <ContentSurface panel={panel} {...contentProps} />}
            <RightNavBar
              activePanel={panel}
              queueCount={queueCount}
              onSelect={onSelectPanel}
            />
          </div>
        </div>
      </div>
    </div>
  )
}