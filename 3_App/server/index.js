import express from 'express'
import { ensureDirs, easyPubDataDir, libraryDir } from './lib/paths.js'
import { migrateLegacyWorkingFiles } from './lib/migrate-working-files.js'
import workingFilesRouter from './routes/working-files.js'
import queueRouter from './routes/queue.js'
import spellcheckRouter from './routes/spellcheck.js'

await ensureDirs()
const migration = await migrateLegacyWorkingFiles()
if (migration.skipped) {
  console.log('[server] Legacy workingFiles migration already completed.')
} else if (migration.migrated > 0) {
  console.log(
    `[server] Migrated ${migration.migrated} epub(s) from 3_App/workingFiles → Library`
  )
} else {
  console.log('[server] No epubs to migrate from 3_App/workingFiles.')
}

const app = express()
const port = process.env.WORKING_FILES_PORT || 48693

app.use('/api', (req, _res, next) => {
  if (req.method !== 'GET' || !req.path.endsWith('/working-files')) {
    console.log(`[api] ${req.method} ${req.originalUrl}`)
  }
  next()
})

app.use(express.json({ limit: '1mb' }))

app.use('/api/working-files', workingFilesRouter)
app.use('/api/working-files', queueRouter)
app.use('/api/working-files', spellcheckRouter)

const server = app.listen(port)

server.on('listening', () => {
  console.log(`[server] EasyPub API running on http://localhost:${port}`)
  console.log(`[server] Data root: ${easyPubDataDir}`)
  console.log(`[server] Library: ${libraryDir}`)
  console.log('[server] Section loads log as [section] load: ... in this terminal')
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[server] ERROR: Port ${port} is already in use.`)
    console.error(`[server] Kill the old process: lsof -ti :${port} | xargs kill`)
    console.error('[server] Then restart with: npm run dev')
  } else {
    console.error('[server] Failed to start:', err.message)
  }
  process.exit(1)
})