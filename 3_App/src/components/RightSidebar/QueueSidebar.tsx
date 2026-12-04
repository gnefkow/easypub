import type { QueueItem } from '../../types/reader'
import RightSidebarPanel from './RightSidebarPanel'
import RightSidebarPanelEmpty from './RightSidebarPanelEmpty'
import QueueItemBlock from './QueueItemBlock'

type QueueSidebarProps = {
  items: QueueItem[]
  onRemove: (id: string) => void
}

export default function QueueSidebar({ items, onRemove }: QueueSidebarProps) {
  return (
    <RightSidebarPanel title="Queue" count={items.length} dataComponent="QueueSidebar">
      {items.length > 0 ? (
        <div className="space-y-1">
          {items.map((item) => (
            <QueueItemBlock key={item.id} item={item} onRemove={onRemove} />
          ))}
        </div>
      ) : (
        <RightSidebarPanelEmpty
          title="Nothing queued"
          description="Edits in the viewer appear here until you update the epub or undo them."
        />
      )}
    </RightSidebarPanel>
  )
}