import type { BookEntry } from './types'

type ListItemProps = {
  book: BookEntry
  lastUpdatedLabel: string
  onSelect: () => void
}

export default function ListItem({
  book,
  lastUpdatedLabel,
  onSelect,
}: ListItemProps) {
  return (
    <button
      type="button"
      className="book-list-item"
      data-component="BookListItem"
      onClick={onSelect}
    >
      <span className="book-list-item__cell book-list-item__cell--title">
        {book.title || book.filename}
      </span>
      <span className="book-list-item__cell">{book.author || '—'}</span>
      <span className="book-list-item__cell book-list-item__cell--filename">
        {book.filename}
      </span>
      <span className="book-list-item__cell book-list-item__cell--date">
        {lastUpdatedLabel}
      </span>
    </button>
  )
}