import path from 'path'
import { promises as fs } from 'fs'
import {
  epubPath,
  ensureSafeFilename,
  ensureBookDir,
  historyRootForBook,
} from './paths.js'

export const historyDirFor = async (slug) => {
  const safe = ensureSafeFilename(slug)
  await ensureBookDir(safe)
  return historyRootForBook(safe)
}

export const historyLogPathFor = async (slug) => {
  const dir = await historyDirFor(slug)
  return path.join(dir, 'history.json')
}

export const readHistory = async (slug) => {
  try {
    const logPath = await historyLogPathFor(slug)
    const raw = await fs.readFile(logPath, 'utf-8')
    return JSON.parse(raw)
  } catch {
    return []
  }
}

export const writeHistory = async (slug, history) => {
  const logPath = await historyLogPathFor(slug)
  await fs.writeFile(logPath, JSON.stringify(history, null, 2), 'utf-8')
}

export const appendHistory = async (slug, entry) => {
  const history = await readHistory(slug)
  history.push(entry)
  await writeHistory(slug, history)
  return history
}

export const createBackup = async (slug) => {
  const safe = ensureSafeFilename(slug)
  await ensureBookDir(safe)
  const source = epubPath(safe)
  const historyDir = await historyDirFor(safe)
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const backupName = `${stamp}.epub`
  const backupPath = path.join(historyDir, backupName)
  await fs.copyFile(source, backupPath)
  return backupName
}