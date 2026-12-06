import path from 'path'
import { promises as fs } from 'fs'
import {
  legacyWorkingFilesDir,
  libraryDir,
  MIGRATION_MARKER_NAME,
  slugFromBasename,
  allocateBookSlug,
  ensureBookDir,
  epubPath,
  dictionaryPath,
  historyRootForBook,
} from './paths.js'

async function copyDirRecursive(src, dest) {
  await fs.mkdir(dest, { recursive: true })
  const entries = await fs.readdir(src, { withFileTypes: true })
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name)
    const destPath = path.join(dest, entry.name)
    if (entry.isDirectory()) {
      await copyDirRecursive(srcPath, destPath)
    } else if (entry.isFile()) {
      await fs.copyFile(srcPath, destPath)
    }
  }
}

export async function migrateLegacyWorkingFiles() {
  const markerPath = path.join(libraryDir, MIGRATION_MARKER_NAME)
  try {
    await fs.access(markerPath)
    return { skipped: true, migrated: 0 }
  } catch {
    // continue
  }

  let legacyExists = true
  try {
    await fs.access(legacyWorkingFilesDir)
  } catch {
    legacyExists = false
  }

  let migrated = 0
  if (legacyExists) {
    const entries = await fs.readdir(legacyWorkingFilesDir, { withFileTypes: true })
    const epubs = entries.filter(
      (e) => e.isFile() && e.name.toLowerCase().endsWith('.epub')
    )

    for (const entry of epubs) {
      const baseSlug = slugFromBasename(entry.name)
      const slug = await allocateBookSlug(baseSlug)
      await ensureBookDir(slug)

      const srcEpub = path.join(legacyWorkingFilesDir, entry.name)
      await fs.copyFile(srcEpub, epubPath(slug))

      const dictSrc = path.join(legacyWorkingFilesDir, `${entry.name}.dictionary.json`)
      try {
        await fs.access(dictSrc)
        await fs.copyFile(dictSrc, dictionaryPath(slug))
      } catch {
        // no dictionary
      }

      const historySrc = path.join(legacyWorkingFilesDir, '.history', entry.name)
      try {
        await fs.access(historySrc)
        await copyDirRecursive(historySrc, historyRootForBook(slug))
      } catch {
        // no history
      }

      migrated += 1
    }
  }

  const markerBody = JSON.stringify(
    {
      migratedAt: new Date().toISOString(),
      epubCount: migrated,
      legacyPath: legacyWorkingFilesDir,
    },
    null,
    2
  )
  await fs.writeFile(markerPath, markerBody, 'utf-8')

  return { skipped: false, migrated }
}