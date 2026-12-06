import type { KeyboardEvent } from 'react'
import { Ellipsis } from 'lucide-react'
import Dropdown from '../Dropdown'
import MiddleTruncatedFilename from './MiddleTruncatedFilename'
import type { BookEntry } from './types'
import { formatBookFilename } from '../../utils/filename'

type ListItemProps = {
  book: BookEntry
  lastUpdatedLabel: string
  onSelect: () => void
  onExport: () => void
}

export default function ListItem({
  book,
  lastUpdatedLabel,
  onSelect,
  onExport,
}: ListItemProps) {
  const filename = formatBookFilename(book.filename)

  const handleRowKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect()
    }
  }

  return (
    <div
      className="book-list-item"
      data-component="BookListItem"
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={handleRowKeyDown}
    >
      <span className="book-list-item__cell book-list-item__cell--title">
        {book.title || book.filename}
      </span>
      <span className="book-list-item__cell">{book.author || '—'}</span>
      <MiddleTruncatedFilename
        fullName={filename}
        className="book-list-item__cell book-list-item__cell--filename"
      />
      <span className="book-list-item__cell book-list-item__cell--date">
        {lastUpdatedLabel}
      </span>
      <div
        className="book-list-item__actions"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <Dropdown
          variant="button"
          buttonVariant="tertiary"
          size="md"
          showText={false}
          showIconLeft
          iconLeft={<Ellipsis />}
          triggerAriaLabel={`Actions for ${book.title || book.filename}`}
          items={[
            {
              id: 'export',
              label: 'Export Epub',
              onSelect: onExport,
            },
          ]}
        />
      </div>
    </div>
  )
}