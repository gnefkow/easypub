import { Button } from 'counterfoil-starter-kit'
import type { QueueItem } from '../../types/reader'

type QueueItemBlockProps = {
  item: QueueItem
  onRemove: (id: string) => void
}

export function queueActionTitle(action: QueueItem['action']): string {
  switch (action) {
    case 'merge':
      return 'Content break removal'
    case 'change-tag':
      return 'Tag change'
    case 'append-block':
      return 'Append block'
    case 'add-block':
      return 'Add text block'
    case 'add-space-break':
      return 'Add space break'
    case 'delete-block':
      return 'Delete block'
    case 'split-section':
      return 'Split section'
    case 'rename-section':
      return 'Rename section'
    case 'change-justify':
      return 'Alignment change'
    case 'edit-text':
    case 'edit-html':
      return 'Edit text'
    default:
      return action
  }
}

export default function QueueItemBlock({ item, onRemove }: QueueItemBlockProps) {
  const isTextEdit = item.action === 'edit-text' || item.action === 'edit-html'
  const charCount = item.html?.length ?? item.text?.length ?? 0

  return (
    <div className="queue-item-block group" data-component="QueueItemBlock" data-queue-id={item.id}>
      <div className="queue-item-block__meta">
        <span className="queue-item-block__title font-uiTypeface text-sm font-heavy text-text-primary">
          {queueActionTitle(item.action)}
        </span>
        <span onClick={(e) => e.stopPropagation()} role="presentation">
          <Button variant="secondary" size="sm" onClick={() => onRemove(item.id)}>
            Undo
          </Button>
        </span>
      </div>
      <p className="queue-item-block__body text-xs text-slate-700 font-contentTypeface">{item.label}</p>
      {isTextEdit && (
        <p className="queue-item-block__detail text-xs text-slate-400">
          {item.fromHref} · {charCount} chars
        </p>
      )}
    </div>
  )
}