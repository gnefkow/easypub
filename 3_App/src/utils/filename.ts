const EPUB_SUFFIX = '.epub'

/** Display name for home list Filename column (ticket 124). */
export function formatBookFilename(slug: string): string {
  return `${slug}${EPUB_SUFFIX}`
}

/** Middle ellipsis while keeping `.epub` suffix visible. `maxLength` is total displayed length. */
export function truncateMiddleFilename(full: string, maxLength: number): string {
  if (maxLength < 4 || full.length <= maxLength) {
    return full
  }

  if (!full.toLowerCase().endsWith(EPUB_SUFFIX)) {
    const keep = maxLength - 3
    const start = Math.ceil(keep / 2)
    const end = Math.floor(keep / 2)
    return `${full.slice(0, start)}...${full.slice(full.length - end)}`
  }

  const basename = full.slice(0, -EPUB_SUFFIX.length)
  const budget = maxLength - EPUB_SUFFIX.length - 3
  if (budget < 2) {
    return `${full.slice(0, Math.max(1, maxLength - 3))}...`
  }

  const start = Math.ceil(budget / 2)
  const end = Math.floor(budget / 2)
  return `${basename.slice(0, start)}...${basename.slice(basename.length - end)}${EPUB_SUFFIX}`
}

export function sanitizeExportBasename(name: string): string {
  const cleaned = name.replace(/[/\\?%*:|"<>]/g, '-').trim()
  return cleaned || 'book'
}

export function suggestedExportFilename(slug: string, title?: string): string {
  const base = title?.trim() ? sanitizeExportBasename(title) : slug
  return `${base}${EPUB_SUFFIX}`
}