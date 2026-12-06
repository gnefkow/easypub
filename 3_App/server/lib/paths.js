import path from 'path'
import os from 'os'
import { fileURLToPath } from 'url'
import { promises as fs } from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export const rootDir = path.resolve(__dirname, '../..')
export const legacyWorkingFilesDir = path.join(rootDir, 'workingFiles')

export const MIGRATION_MARKER_NAME = '.migration-workingFiles-v1'

export function resolveEasyPubDataDir() {
  const env = process.env.EASYPUB_DATA_DIR?.trim()
  if (env) {
    return path.resolve(env)
  }
  const home = os.homedir()
  switch (process.platform) {
    case 'darwin':
      return path.join(home, 'Library', 'Application Support', 'EasyPub')
    case 'win32':
      return path.join(
        process.env.APPDATA || path.join(home, 'AppData', 'Roaming'),
        'EasyPub'
      )
    default:
      return path.join(home, '.local', 'share', 'EasyPub')
  }
}

export const easyPubDataDir = resolveEasyPubDataDir()
export const libraryDir = path.join(easyPubDataDir, 'Library')

export const WORK_EPUB_NAME = 'work.epub'
export const DICTIONARY_NAME = 'dictionary.json'

export const ensureSafeFilename = (filename) => {
  if (!filename || filename.includes('/') || filename.includes('\\')) {
    throw new Error('Invalid filename.')
  }
  return filename
}

export function slugFromBasename(basename) {
  let name = basename.replace(/\.epub$/i, '').trim()
  name = name.replace(/\s+/g, '-')
  name = name.replace(/[<>:"|?*\x00-\x1f]/g, '')
  name = name.replace(/[/\\]/g, '-')
  name = name.replace(/-+/g, '-').replace(/^-+|-+$/g, '')
  if (!name) {
    name = 'imported-book'
  }
  return name
}

export function bookDir(slug) {
  ensureSafeFilename(slug)
  return path.join(libraryDir, slug)
}

export function epubPath(slug) {
  return path.join(bookDir(slug), WORK_EPUB_NAME)
}

export function dictionaryPath(slug) {
  return path.join(bookDir(slug), DICTIONARY_NAME)
}

export function historyRootForBook(slug) {
  return path.join(bookDir(slug), '.history')
}

export async function allocateBookSlug(baseSlug) {
  let slug = baseSlug
  let counter = 2
  while (true) {
    try {
      await fs.access(bookDir(slug))
      slug = `${baseSlug}-${counter}`
      counter += 1
    } catch {
      return slug
    }
  }
}

export async function listBookSlugs() {
  let entries
  try {
    entries = await fs.readdir(libraryDir, { withFileTypes: true })
  } catch {
    return []
  }
  const slugs = []
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) {
      continue
    }
    try {
      await fs.access(epubPath(entry.name))
      slugs.push(entry.name)
    } catch {
      // skip non-book folders
    }
  }
  return slugs.sort((a, b) => a.localeCompare(b))
}

export async function ensureDirs() {
  await fs.mkdir(easyPubDataDir, { recursive: true })
  await fs.mkdir(libraryDir, { recursive: true })
}

export async function ensureBookDir(slug) {
  ensureSafeFilename(slug)
  await ensureDirs()
  const dir = bookDir(slug)
  await fs.mkdir(dir, { recursive: true })
  await fs.mkdir(historyRootForBook(slug), { recursive: true })
  return dir
}