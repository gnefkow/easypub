---
**Status**: Completed (2026-12-05)
**Commit**: `cb5e36454a6a667f0f30a598a1ef4b68ea2c831f` (`cb5e364`)
**Keywords**: file storage, library, Library, workingFiles, book slug, EASYPUB_DATA_DIR, Application Support, paths.js, ensureDirs, nested books, work.epub, dictionary.json, history, migration, import, Update Epub, V1 launch step 1, ticket 123
---

# **Overview**

EasyPub’s user library (EPUBs, undo backups, per-book spellcheck dictionaries) still lives in `3_App/workingFiles/` inside the repo—a gitignored shortcut from early development. **V1 Step 1** ([1.9 V1-Launch](../1_Overview/1.9_V1-Launch.md)) moves to a **single, OS-standard data root** used in **dev and production** (and later Electron), with a **nested per-book folder** layout so we can add HTML export, metadata, and richer save state without another storage migration.

**User-facing flows stay the same:** Top bar → More → **Import Epub**; **Update Epub** writes the canonical working EPUB in place.

**In scope:** `paths.js`, path helpers, route updates (list / import / read / write), one-time **copy** from `3_App/workingFiles/` into the new tree, `ensureDirs` on boot + on writes.

**Out of scope:** Renaming `/api/working-files`, Electron, “Show in folder”, HTML export (Step 5)—but folder layout should accommodate them.

**Explicit non-goals:** No dev-only library path; do **not** delete `3_App/workingFiles/` in this ticket (Nefko removes it manually when ready).


----------------------------------------------------------------------------------------------------


## **Locked decisions (2025-12-05)**


### **1. One path everywhere**

| Decision | Detail |
|----------|--------|
| **No repo `workingFiles` fallback** | If `EASYPUB_DATA_DIR` is unset, use the OS app-data default (same as shipped app). Optional `EASYPUB_DATA_DIR` override only for tests or special setups. |
| **Dev = prod for storage** | Different file location does not affect local performance; avoiding two library locations reduces build/release confusion. (`npm run dev` still runs Vite + Express—that is unchanged.) |

### **2. Nested per-book folders**

| Decision | Detail |
|----------|--------|
| **Tree** | `{EASYPUB_DATA_DIR}/Library/{book-slug}/` — folder name `Library` (capital **L**) under the EasyPub app data root. |
| **Canonical EPUB** | Fixed filename inside each book folder: **`work.epub`** (EasyPub always reads/writes this path). |
| **Book identity in API** | URL param stays `:filename` for minimal client churn, but the value is the **book slug** (e.g. `Pride-and-Prejudice`), not `Something.epub`. `ensureSafeFilename` continues to reject `/` and `\`. |
| **Dictionary** | `{book-slug}/dictionary.json` (no longer `{name}.epub.dictionary.json` at library root). |
| **Undo / history** | `{book-slug}/.history/` (per-book workspace; not a single `Library/.history/{epub-filename}/` tree). |
| **Future** | Same folder can hold `handoff.html`, `manifest.json`, etc., without flat-namespace clutter. |

**macOS example (full path):**

```text
~/Library/Application Support/EasyPub/
  Library/
    Pride-and-Prejudice/
      work.epub
      dictionary.json
      .history/
        history.json
        {timestamp}.epub
```

**Note:** On macOS the system path already contains `~/Library/`; our product folder is **`Application Support/EasyPub/Library/`**—document clearly in logs and docs.

### **3. Slug rules**

| Rule | Detail |
|------|--------|
| **Source** | Derived from imported file basename (strip `.epub`): e.g. `Pride and Prejudice.epub` → `Pride-and-Prejudice`. |
| **Normalization** | Trim; replace runs of whitespace with `-`; remove characters unsafe for folder names on macOS/Windows; avoid empty slug (fallback e.g. `imported-book`). |
| **Collisions** | If `Library/{slug}/` already exists, append `-2`, `-3`, … until free. |

### **4. Migration from `3_App/workingFiles/`**

| Decision | Detail |
|----------|--------|
| **Automated copy** | Part of this ticket: on server boot, migrate legacy content **once** into the new layout. |
| **Do not delete source** | Leave `3_App/workingFiles/` and `.gitignore` entry untouched. |
| **Per legacy EPUB** | `Foo.epub` → `Library/{slug}/work.epub`; `Foo.epub.dictionary.json` → `{slug}/dictionary.json` if present; `workingFiles/.history/Foo.epub/` → `{slug}/.history/`. |
| **Idempotency** | Skip or no-op when migration marker exists or when target books already present (define marker e.g. `Library/.migration-workingFiles-v1` after successful run). |

### **5. Directory creation**

| Decision | Detail |
|----------|--------|
| **Boot** | `ensureDirs()` creates app data root + `Library/`. |
| **Writes** | Call `ensureDirs()` or `ensureBookDir(slug)` before import, **Update Epub**, dictionary writes, and history backups so a user-deleted folder mid-session is recreated (does not restore a deleted `work.epub`). |

### **6. Naming in code**

| Decision | Detail |
|----------|--------|
| **`libraryDir`** | `path.join(easyPubDataDir, 'Library')` — replace `workingDir` in server code. |
| **HTTP** | Keep `/api/working-files`; no client path strings to disk. |

### **7. Startup logging**

Log `easyPubDataDir` and `libraryDir` when the API starts.


----------------------------------------------------------------------------------------------------


## **Current architecture (what we have today)**

| Piece | Role |
|-------|------|
| `3_App/server/lib/paths.js` | `workingDir` → flat `3_App/workingFiles`, global `historyRoot` → `workingFiles/.history` |
| `3_App/server/routes/working-files.js` | Lists top-level `*.epub`; multer writes flat; routes use `workingDir/{filename}` |
| `3_App/server/routes/queue.js` | **Update Epub** on flat path |
| `3_App/server/lib/history.js` | `historyRoot/{safe-filename}/` |
| `3_App/server/lib/spellcheck.js` | `{filename}.dictionary.json` beside epub |
| Client | `selectedWorkingFile` is today an epub **filename**; will become **slug** with same wire format |

**Implication:** This ticket is **not** a paths-only swap. It requires **book path helpers**, **list/import** changes, and **history/spellcheck** path updates. Client may need no changes if list/import APIs keep returning a single string id (now slug) in the `filename` field.


----------------------------------------------------------------------------------------------------


## **OS defaults for `EASYPUB_DATA_DIR`**

When `process.env.EASYPUB_DATA_DIR` is unset or empty:

| OS | Default |
|----|---------|
| macOS | `~/Library/Application Support/EasyPub` |
| Windows | `%APPDATA%\EasyPub` |
| Linux | `~/.local/share/EasyPub` |

`libraryDir` = `path.join(easyPubDataDir, 'Library')`


----------------------------------------------------------------------------------------------------


## **Implementation plan**

### **Phase 1 — `paths.js` + helpers**

1. `resolveEasyPubDataDir()` — env override or OS default (absolute path).
2. Export `easyPubDataDir`, `libraryDir`, `ensureSafeFilename` (slug validation).
3. **Book helpers** (names indicative):
   - `bookDir(slug)` → `join(libraryDir, slug)`
   - `epubPath(slug)` → `join(bookDir(slug), 'work.epub')`
   - `dictionaryPath(slug)` → `join(bookDir(slug), 'dictionary.json')`
   - `historyRootForBook(slug)` → `join(bookDir(slug), '.history')`
   - `slugFromImportBasename(name)` — collision handling via `allocateBookSlug(baseSlug)`
4. `ensureDirs()` — `easyPubDataDir`, `libraryDir`.
5. `ensureBookDir(slug)` — book folder + `.history` if we want history mkdir centralized.

### **Phase 2 — Migration (`migrate-working-files.js` or inline in boot)**

- Run once after `ensureDirs()`, before routes serve traffic (same `index.js` boot sequence).
- Read legacy `path.join(rootDir, 'workingFiles')` if directory exists.
- Copy into nested layout per locked rules; write marker file on success.
- Log summary: `[server] migrated N epubs from workingFiles → Library`.

### **Phase 3 — Route & lib updates**

| File | Changes |
|------|---------|
| `working-files.js` | List: read subdirs of `libraryDir` that contain `work.epub`. Index: metadata from `work.epub`. Import: temp multer or buffer → create slug dir → `work.epub`. All reads via `epubPath(slug)`. `ensureBookDir` + `ensureDirs` on writes. |
| `queue.js` | `epubPath(slug)` for Update Epub; ensure dirs before write. |
| `history.js` | `historyRootForBook(slug)` instead of global `historyRoot/{filename}`. |
| `spellcheck.js` | `dictionaryPath(slug)`. |
| `spellcheck.js` routes | Unchanged param name; pass slug through. |

### **Phase 4 — Server boot**

- Order: `ensureDirs()` → `migrateLegacyWorkingFiles()` → listen.
- Log paths.

### **Phase 5 — Client check**

- Verify `BookList` / `ReaderView` treat API `filename` as opaque id (slug). Update labels only if UI showed `.epub` suffix expectations.

### **Phase 6 — Documentation (wrap-up)**

| Doc | Change |
|-----|--------|
| [1.9 V1-Launch](../1_Overview/1.9_V1-Launch.md) | Current state + Step 1 checkboxes; nested `Library/` layout |
| [PRD 1.1](../2_PRD/PRD_1.1_EasyPub-Overview.md) | User library path and per-book folders |
| [PRD 1.6](../2_PRD/PRD_1.6_Spellcheck-and-Dictionary.md) | `dictionary.json` in book folder |
| `0_AI-Infra/Johannes.md` or `3_App/README` | Single library path, example macOS path, migration note |

Keep `.gitignore` entry for `3_App/workingFiles/`.


----------------------------------------------------------------------------------------------------


## **Forward compatibility**

| Later step | How this ticket sets it up |
|------------|----------------------------|
| **Step 2 — Production server** | Same `paths.js`; defaults already correct without env in dev |
| **Step 3 — Electron** | Set `EASYPUB_DATA_DIR = app.getPath('userData')` before API spawn |
| **Step 4 — Show in folder** | `bookDir(slug)` or `epubPath(slug)` for `shell.showItemInFolder` |
| **Step 5 — HTML export** | Write e.g. `{book-slug}/handoff.html` next to `work.epub` |


----------------------------------------------------------------------------------------------------


## **Acceptance criteria**

- [ ] With default paths (env unset on macOS), **Import Epub** creates `~/Library/Application Support/EasyPub/Library/{slug}/work.epub` — nothing new under `3_App/` except optional empty legacy `workingFiles/`.
- [ ] **Update Epub** mutates that `work.epub` in place.
- [ ] Undo backups under `{slug}/.history/`.
- [ ] Dictionary at `{slug}/dictionary.json`.
- [ ] Home / book list APIs list migrated and newly imported books by slug.
- [ ] **One-time migration** copies existing `3_App/workingFiles/` content into `Library/`; does not delete `workingFiles/`.
- [ ] Deleting `Library/` while the app runs, then saving, recreates folders (save still fails if `work.epub` was deleted).
- [ ] Server startup log shows `easyPubDataDir` and `libraryDir`.


----------------------------------------------------------------------------------------------------


## **Test plan (manual)**

1. **Fresh path:** Quit app; ensure Application Support EasyPub `Library/` empty or use temp `EASYPUB_DATA_DIR`. Import epub → nested folder + `work.epub`; open, edit, **Update Epub**, undo.
2. **Migration:** Populate `3_App/workingFiles/` with an epub + dictionary + one undo generation; restart server → copies to `Library/{slug}/`; old folder still there; book opens by slug.
3. **Collision:** Import two epubs that slug to the same name → second gets `-2` folder.
4. **Mid-session delete:** Delete `Library` folder in Finder while server running; trigger **Update Epub** → dirs recreated (or clear error if epub missing).
5. **Stale server:** [Johannes stale-server commands](../../0_AI-Infra/Johannes.md) if API changes do not apply.