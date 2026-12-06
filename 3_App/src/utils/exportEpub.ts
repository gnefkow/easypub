import { suggestedExportFilename } from './filename'

export type ExportEpubResult = 'saved' | 'cancelled' | 'error'

async function fetchEpubBytes(slug: string): Promise<ArrayBuffer> {
  const response = await fetch(
    `/api/working-files/${encodeURIComponent(slug)}`
  )
  if (!response.ok) {
    throw new Error('Could not load book file for export.')
  }
  return response.arrayBuffer()
}

async function saveWithFilePicker(
  bytes: ArrayBuffer,
  suggestedName: string
): Promise<ExportEpubResult> {
  const picker = (
    window as Window & {
      showSaveFilePicker?: (options: {
        suggestedName: string
        types: {
          description: string
          accept: Record<string, string[]>
        }[]
      }) => Promise<FileSystemFileHandle>
    }
  ).showSaveFilePicker

  if (!picker) {
    return 'error'
  }

  try {
    const handle = await picker({
      suggestedName,
      types: [
        {
          description: 'EPUB',
          accept: { 'application/epub+zip': ['.epub'] },
        },
      ],
    })
    const writable = await handle.createWritable()
    await writable.write(bytes)
    await writable.close()
    return 'saved'
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return 'cancelled'
    }
    throw err
  }
}

function saveWithDownloadFallback(bytes: ArrayBuffer, suggestedName: string) {
  const blob = new Blob([bytes], { type: 'application/epub+zip' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = suggestedName
  anchor.rel = 'noopener'
  anchor.click()
  URL.revokeObjectURL(url)
}

/** Copy library `work.epub` to a user-chosen path (ticket 124). */
export async function exportEpubFromLibrary(
  slug: string,
  suggestedName?: string
): Promise<ExportEpubResult> {
  const name = suggestedName ?? suggestedExportFilename(slug)
  try {
    const bytes = await fetchEpubBytes(slug)
    const pickerResult = await saveWithFilePicker(bytes, name)
    if (pickerResult === 'saved' || pickerResult === 'cancelled') {
      return pickerResult
    }
    saveWithDownloadFallback(bytes, name)
    return 'saved'
  } catch (err) {
    console.error('[export]', err)
    return 'error'
  }
}