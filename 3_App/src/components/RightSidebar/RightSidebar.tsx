import ViewerColumnTopSpacer from '../viewer/ViewerColumnTopSpacer'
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
    <div className="flex h-full shrink-0 flex-col gap-3">
      <ViewerColumnTopSpacer />
      <div
        className="flex min-h-0 flex-1 items-stretch overflow-hidden bg-bg-primary"
        data-component="RightSidebar"
      >
        {panel && <ContentSurface panel={panel} {...contentProps} />}
        <RightNavBar
          activePanel={panel}
          queueCount={queueCount}
          onSelect={onSelectPanel}
        />
      </div>
    </div>
  )
}