import { useCallback, useEffect, useState } from 'react'
import ListItem from './ListItem'
import type { BookEntry } from './types'
import { exportEpubFromLibrary } from '../../utils/exportEpub'
import { suggestedExportFilename } from '../../utils/filename'

type BookListProps = {
  onSelectBook: (filename: string) => void
}

export default function BookList({ onSelectBook }: BookListProps) {
  const [books, setBooks] = useState<BookEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true)
      try {
        const response = await fetch('/api/working-files/index')
        const data = await response.json()
        setBooks(data.books || [])
      } catch {
        setBooks([])
      } finally {
        setLoading(false)
      }
    }
    void fetchBooks()
  }, [])

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleString()
    } catch {
      return iso
    }
  }

  const handleExportBook = useCallback((book: BookEntry) => {
    void exportEpubFromLibrary(
      book.filename,
      suggestedExportFilename(book.filename, book.title)
    )
  }, [])

  return (
    <div
      className="book-list flex h-full min-h-0 flex-col"
      data-component="BookList"
    >
      <div className="book-list__intro">
        <h1 className="text-lg font-semibold text-slate-800">Your Books</h1>
        <p className="mt-1 text-sm text-slate-500">
          Select a book to open in the reader.
        </p>
      </div>
      <div className="book-list__scroll flex-1 overflow-auto pb-4">
        {loading ? (
          <div className="flex h-40 items-center justify-center text-sm text-slate-400">
            Loading…
          </div>
        ) : books.length === 0 ? (
          <div className="book-list__empty">
            <p className="book-list__empty-title">No books yet</p>
            <p className="book-list__empty-description">
              Import an EPUB to get started.
            </p>
          </div>
        ) : (
          <div className="book-list__rows" role="list">
            <div className="book-list-header" aria-hidden="true">
              <span className="book-list-header__cell">Book name</span>
              <span className="book-list-header__cell">Author</span>
              <span className="book-list-header__cell">Filename</span>
              <span className="book-list-header__cell">Last Updated</span>
              <span className="book-list-header__cell book-list-header__cell--actions" />
            </div>
            {books.map((book) => (
              <ListItem
                key={book.filename}
                book={book}
                lastUpdatedLabel={formatDate(book.lastUpdated)}
                onSelect={() => onSelectBook(book.filename)}
                onExport={() => handleExportBook(book)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}