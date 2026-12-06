---
**Status**: Completed (2026-12-05)
**Commit**: `1f11c8fd050d8c4ea9f6614c8d964791406cf6dd` (`1f11c8f`); ticket metadata + memory `f02bf633a9532c46a2b79346d12bcaf7f28690b5` (`f02bf63`)
**Keywords**: export, Save, Export, showSaveFilePicker, exportEpub, work.epub, Application Support, Import Epub, home list, BookList, ellipsis, middle truncation, slug.epub, SaveBeforeExportModal, queue, ticket 124, PRD 1.8, V1 launch
---

## **Overview: The Export and Save Paradigm**
In the last ticket, we "tucked away" the working files on the user's ~/Library folder, effectively offuscating the files. We previously had handles for a user to be able to import ebooks to work on. This ticket completes the circle by enabling users to get their files "out" of the app. 

## **What does this ticket do?**
This ticket does two things:
1. Rename the "Update Epub" button to be "Save"
2. Add an "Export" button in a few places. The "Export" button opens a (native) file browser for the user's computer with the ability to save a *copy* of the file to the user's machine in the folder that they pick. 

### **Specifics**

*The Save Button*
The "Update Epub" button is a simple rename: it becomes "Save". It remains a "primary" styled button. 

*The Export Button when the book is open*
The "Export" button displays in the topBar when a book is opened to the right of the "Save" button. It is a secondary button of the same size as the "Save" button. 

Clicking it opens the computer's save dialog; the user picks folder and filename. When they confirm in **that dialog** (macOS labels this action "Save"), a **copy** of the epub is written there. This is not the top-bar **Save** button (which updates `work.epub` in Application Support).

*The Export Button on the Home Screen*
There is a second place that the "Export" option is available: The Home Screen. This requires some updates to the way list items appear. 

On the Home Screen, each row reserves a **fixed-width trailing column** for actions so text columns never shift when controls appear. A tertiary ellipses button sits in that column, **locked to the far right**. The button is hidden until **row hover** (opacity / visibility only — the column still occupies space). Clicking it opens a (standard component) dropdown. The dropdown has one option: Export Epub. 

Clicking "Export Epub" executes the same flow (with the folder picker) as the other export button. 

*Filename column (home list)*

The **Filename** column shows the user-facing file name **including extension**. For now every library book is an EPUB, so the displayed name is always `{basename}.epub` (basename today is the book **slug** from the API `filename` field, e.g. `Pride-and-Prejudice.epub`).

When horizontal space is tight, **truncate the middle** of the basename while **always keeping the full `.epub` suffix visible**, e.g. `this-is-a-lo...judice.epub` or `this-is...file.epub`. Do not use end-only ellipsis that hides the file type. Prefer a small shared helper (measure or character budget) over pure CSS, since `text-overflow: ellipsis` only truncates the end.


----------------------------------------------------------------------------------------------------


## **Export picker: File System Access (A) vs Electron `dialog` (C)**

**Is this flow complex enough to require a “true native” picker?** For this ticket, **no.** Export is one file: read canonical `work.epub`, let the user choose destination, write a copy. That is the simplest save-as case.

| | **A — `showSaveFilePicker` (Chromium / Brave dev)** | **C — Electron `dialog.showSaveDialog` (ship)** |
|--|--|--|
| **What the user sees on macOS** | Chromium usually delegates to the system save sheet; feels like a normal Mac “Save As” for a single file. | NSSavePanel via main process — same class of UI. |
| **Where C actually wins** | — | **One shipped code path** in the packaged app (no reliance on web API availability or policy). **Main-process copy** from `epubPath(slug)` can avoid streaming large blobs through the renderer. **Default path / last-used folder** via app prefs is easier in Electron. **Follow-on features** (show in folder, multi-file HTML export) naturally live in main. |
| **Where A is enough** | Implement and test **before** Step 3 Electron lands; matches launch bar goal (“find file on disk”) in Brave. Import already works in Brave via hidden `<input type="file">` — export does not need to mirror import’s mechanism. | Electron Step **3** is still required for download; C is the **ship** implementation, not because the dialog UX is categorically different for one epub. |

**Locked decision:** Build a small **export helper** (suggested filename + bytes → user-chosen path) with two backends: **A for dev** (Brave: `showSaveFilePicker`; unsupported browsers: optional anchor download fallback using the same bytes), **C for Electron** when Step 3 wraps the app (main: `showSaveDialog` + `fs.copyFile` from library path). Do not block ticket 124 on Electron.


----------------------------------------------------------------------------------------------------


## **Other locked decisions**

| Topic | Decision |
|-------|----------|
| **What gets exported** | The on-disk canonical **`work.epub`** in `Library/{slug}/` after any required save (see unsaved queue below). Export never mutates the library copy. |
| **Unsaved queue** | If **`queueItems.length > 0`** (only the queue, not endnotes alone), show **Save before exporting?** — save to library first, then continue export; or cancel. **Save** still runs on queue and/or endnotes (`canExecute`). Home-screen export uses last saved `work.epub` only. |
| **Suggested export filename** | `{sanitizedTitle}.epub` when title known from list/metadata; fallback `{slug}.epub`. |
| **HTTP** | Reuse existing **`GET /api/working-files/:slug`** (`res.sendFile` of `work.epub`). Optional small enhancement: `Content-Disposition` attachment + filename for download fallback only. **No** separate “export” route required unless implementation prefers it for clarity. |
| **Re-import / duplicates** | Out of scope to fix. Note [PRD 1.8](../2_PRD/PRD_1.8_App%20and%20Storage.md) design debt: exporting then re-importing creates another library book. |
| **Home list row** | `ListItem` is today one `<button>` — invalid to nest the ellipsis control. Refactor to a non-button row container + clickable main area (or row click) + **tertiary** `Dropdown` (ellipsis) in a **dedicated trailing grid column** (fixed width, same on header and rows). Ellipsis **visibility on hover only**; column **always reserved** so title / author / filename / date do not reflow. Stop propagation on ellipsis so the menu does not open the book. |
| **Filename column display** | Show `{slug}.epub` (future: same rules if basename source changes). **Middle truncation** when overflow; `.epub` always visible. Full string in `title` tooltip on hover/focus for accessibility. |


----------------------------------------------------------------------------------------------------


## **Implementation Plan**
--------------------------------------------------

### **Phase 1 — Rename Save**

| File | Change |
|------|--------|
| `3_App/src/components/TopBar.tsx` | Label **Update Epub** → **Save** (primary, same `onExecuteQueue` / disabled rules). |

Search repo for user-facing **Update Epub** strings (e.g. V1 launch doc) — update only if still shown in UI copy.


### **Phase 2 — Export helper + reader top bar**

1. Add `exportEpub.ts` (or similar): `fetch(\`/api/working-files/${slug}\`)` → `blob` / `arrayBuffer`; `suggestedName`; call picker backend; write copy.
2. `TopBar`: secondary **Export** to the **right** of **Save** when `layout === 'reader'` (or existing `onEasyPubClick` reader guard); wire `onExport` from `ReaderView`.
3. `ReaderView`: `handleExport` — if pending changes, open save-first modal (new component or generalized modal); on success path run export helper with `selectedWorkingFile` slug + `bookTitle`.


### **Phase 3 — Home screen row menu + filename display**

1. Extend `book-list-header` / `book-list-item` grid: trailing column (fixed `2.5rem`) for actions; match TopBar tertiary icon hit target.
2. Ellipsis column: control present in DOM always; **show on `:hover` / `:focus-within`** on row without changing grid template.
3. Refactor `ListItem.tsx` — valid structure, propagation rules as above.
4. **Filename cell:** render `formatBookFilename(slug)` → `{slug}.epub`; `truncateMiddle(...)` for display; `title` attribute = full filename.
5. `Dropdown` → **Export Epub** → same export helper with `book.filename` (slug) + `book.title`.


### **Phase 4 — Electron (Step 3 — separate ticket, same helper contract)**

Replace picker backend with IPC: renderer requests export for `slug`; main `showSaveDialog` + copy from `epubPath(slug)`. Keep client export API surface unchanged.


### **Phase 5 — Docs wrap-up**

| Doc | Change |
|-----|--------|
| [PRD 1.8](../2_PRD/PRD_1.8_App%20and%20Storage.md) | Top bar **Save** vs **Export**; import/export mental model (already mostly there). |
| [1.9 V1-Launch](../1_Overview/1.9_V1-Launch.md) | Launch bar bullet **Update Epub** → **Save**; export path for “find file on disk”. |


----------------------------------------------------------------------------------------------------


## **Acceptance criteria**

- [ ] Reader top bar: **Save** (primary) and **Export** (secondary, same size), Export to the right of Save.
- [ ] Export writes a **copy** outside Application Support; library `work.epub` unchanged.
- [ ] With **queued** changes (`queueItems.length > 0`), Export prompts save-first; export proceeds without modal when queue is empty (even if endnotes exist).
- [ ] Home: hover shows right ellipsis; **Export Epub** runs same export flow without opening the book.
- [ ] Home: ellipsis column **reserved when not hovered** — no horizontal jump of book name / author / filename / date between default and hover states.
- [ ] Filename column shows **`.epub`** suffix; long names use **middle** truncation with suffix intact; full name available via tooltip.
- [ ] Brave (or Chromium): save dialog / fallback allows choosing export destination in dev.
- [ ] No nested interactive buttons in list rows (valid HTML, keyboard focus sensible).


----------------------------------------------------------------------------------------------------


## **Test plan (manual)**

1. Open book, no pending changes → **Export** → pick path → file opens in reader app; library file mtime unchanged unless you also hit **Save**.
2. Edit queue, do not save → **Export** → modal → **Save** → export completes with updated content.
3. Home → narrow window or long slug → filename shows middle ellipsis + `.epub`; tooltip shows full `{slug}.epub`.
4. Home → compare row layout with and without hover → data columns stay aligned (only ellipsis fades in).
5. Home → hover row → **Export Epub** → copy saved; opening book from list still uses library copy.
6. Cancel save dialog → no file written, no error spam.
7. API: stale server reminder in [Johannes.md](../../0_AI-Infra/Johannes.md) if `GET` behavior changes.