---
**Status**: Completed (2026-11-23)
**Commit**: `e09970a08b0ac737d04817cd315b0cf3d1ecf5bc` (`e09970a`)
**Keywords**: endnote-tag, endnote-tag--selected, decorateEndnotePlaceholders, placeholder- uid, TextBlock, EndnotesSidebar, EndnoteBlock, bg-endnote, bg-endnote-hover, text-endnote, focusedEndnoteUid, endnoteFocusScrollTargetRef, handleSidebarEndnoteNavigate, findEndnoteInSections, click-away dismiss, ticket 117, ticket 104
---

## **Overview**

Recall that we have two states for text blocks → a default state and an edit state. Endnotes are assigned a random four character tag when the document is opened for editing with the term `placeholder-` before it.

This ticket does not change the function of the endnotes mechanism, only their display.

The tag is displayed in three places:
- Text Block, in default state (Steps 1–2, 4 viewer scroll)
- Text block, in edit state (deferred — separate pass; literal placeholder in TipTap)
- Endnotes Sidepane meta (Step 3) + bidirectional focus with viewer (Steps 2, 4)


----------------------------------------------------------------------------------------------------


## **Product requirements (by step)**


### **Step 1: Default State — visuals only**
In the text block default state, endnote tags are decorated. The visual element in the text-block is named **`endnote-tag`** (CSS class / BEM-style hook, not a shared React component).

- Colors: light blue background, dark blue text — same **hue family** as TextBlock Power Mode focus (`--fg-primary`), with lighter backgrounds and darker label text.
- Tokens: `--bg-endnote`, `--bg-endnote-hover`, `--text-endnote` (global; no hex in components).
- Hover: `bg-endnote-hover` on the tag.
- Label: show **UID only** (e.g. `a3k9`), not `placeholder-` or angle brackets.
- Shape: pill radius (`999` or full token equivalent); `0.125rem` vertical / `0.25rem` horizontal padding (2px / 4px at 16px root).
- **EasyPub-only** — no export to `easypub-styles.css` / epub.

### **Step 2: Default State — tag click → sidebar focus**
WHEN the user clicks an `endnote-tag` in the viewer (normal or Power Mode), THEN:
- The click **does not** start TextBlock edit (supersedes block click / Power Mode “click text to edit”).
- Open **Endnotes** sidebar if closed.
- Scroll the matching list item into view.
- Apply **`bg-endnote`** focus styling on that `EndnoteBlock` row (new **focus** state, distinct from edit).

WHEN that endnote row is focused and the user presses **Return** (Power Mode or not), THEN the list item enters **edit mode** (same as today’s `editingEndnoteUid` flow).

**Tag selected state (paired with sidebar focus)**  
WHEN an Endnotes sidebar row is in **focus** state for uid `X`, THEN every matching `endnote-tag` in the viewer for `X` is in **selected** state:
- Background: `bg-endnote-hover`
- `1px` stroke in `text-endnote` (EasyPub-only CSS, e.g. `endnote-tag--selected`)

**Click away**  
WHEN an Endnotes sidebar row is in **focus** state, THEN a **pointer down anywhere** (broad dismiss — no special “safe” zones) clears focus:
- Sidebar row returns to default (no `bg-endnote` focus).
- Matching `endnote-tag`(s) return to default (no selected styling).
- **No** scroll adjustments on the viewer or sidebar when clearing focus only (re-focusing via tag click may still scroll per the tag-click rule).

Note: Step 2 does **not** change how placeholders look in TipTap edit mode or sidebar meta labels (future steps).


----------------------------------------------------------------------------------------------------


## **Implementation plan**


### **Design choices (both steps)**

| Topic | Decision |
|-------|----------|
| React component | **No** shared `EndnoteTag` component — a small **display helper** + CSS class keeps scope minimal. |
| Stored HTML | Unchanged — blocks still store literal `<a>placeholder-{uid}</a>` (or escaped `&lt;a&gt;…` on disk). Decoration is **view-time only**. |
| Regex | One shared pattern (raw + escaped), aligned with `PLACEHOLDER_ANCHOR_RE` in `sanitizeInlineHtml.ts` and server `PLACEHOLDER_REGEX*` in `server/lib/endnotes.js`. |
| Spellcheck | Run decoration on whatever string `TextBlock` renders when `!isEditing` (raw `block.html`, `spellcheckHtml`, and append-preview fragments). |
| Tokens file | New EasyPub token file imported from `index.css` (counterfoil `semanticTokens.css` stays vendor-owned). Derive endnote colors with `color-mix(in srgb, var(--fg-primary) …)` so they track theme focus hue until Nefko picks fixed hex values. |
| Step 2 state | `focusedEndnoteUid: string \| null` in `ReaderView`, separate from `editingEndnoteUid`. |
| Sidebar row click | **Intentional split:** viewer **tag** click → two-phase (focus, then Return to edit). **Direct** sidebar row click → one-phase straight to edit (today). |
| Power Mode block focus | Tag click uses `stopPropagation` — block does **not** enter Input Focus; existing `focusedBlock` may stay as-is for navigation context. |


### **Step 1 — tokens + decorate helper + TextBlock wiring**


**1a. EasyPub endnote tokens** (`3_App/src/styles/easypub-tokens.css` — new)

- Define on `:root`:
  - `--bg-endnote` — `color-mix(in srgb, var(--fg-primary) ~12%, white)` (tune in QA)
  - `--bg-endnote-hover` — slightly more `--fg-primary` than default (~18–22%)
  - `--text-endnote` — `color-mix(in srgb, var(--fg-primary) ~75–90%, black)`
- Import in `3_App/src/index.css` **after** `semanticTokens.css`.

**1b. Component CSS** (`3_App/src/index.css` `@layer components`)

- `.endnote-tag` — `display: inline;` (or `inline-block` if needed for pill), `border-radius: 9999px`, padding `0.125rem 0.25rem` (2px vertical / 4px horizontal at 16px root), `background: var(--bg-endnote)`, `color: var(--text-endnote)`, `cursor: pointer` (pointer matters for Step 2), modest `font-size` / `line-height` so UID reads inline with body copy.
- `.endnote-tag:hover` — `background: var(--bg-endnote-hover)`.
- Optional utilities: `.bg-endnote`, `.text-endnote` if we want class names to match ticket vocabulary on sidebar focus in Step 2.

**1c. Display helper** (`3_App/src/components/viewer/decorateEndnotePlaceholders.ts` — new)

- `export function decorateEndnotePlaceholders(html: string): string`
- Replace matches of:
  - `<a>placeholder-([a-z0-9]+)</a>`
  - `&lt;a&gt;placeholder-([a-z0-9]+)&lt;/a&gt;`
- With: `<span class="endnote-tag" data-endnote-uid="$1" role="button" tabindex="-1">$1</span>` (exact attrs trimmed in impl; `data-endnote-uid` reserved for Step 2).
- Pure string replace (no DOM) — placeholders are plain text, not real `<a>` nodes in client HTML after load.
- Re-export or colocate regex constant; optionally import from one module used by `sanitizeInlineHtml` to avoid drift.

**1d. `TextBlock.tsx`**

- When `!isEditing`, pass HTML through `decorateEndnotePlaceholders` before every `dangerouslySetInnerHTML` used for **view** content:
  - Normal `displayHtml` path
  - Append-queue preview paths (`originalHtml` / `appendedHtml`)
- Do **not** decorate in edit mode (`TextBlockRichEditor`).

**1e. Manual test plan (Step 1)**

1. Body block with pasted `<a>placeholder-{uid}</a>` → UID pill, not literal placeholder string.
2. Hover → darker light blue background.
3. Spellcheck on → pills still visible on highlighted HTML path.
4. Enter edit → placeholder string visible in editor as today (undecorated).
5. Append / queued-delete / `hr` / `img` regression smoke.
6. Save / reload → stored XHTML still placeholders (no `.endnote-tag` in queue payload).


### **Step 2 — tag click, sidebar scroll, endnote focus, Return → edit**


**2a. `ReaderView.tsx` state and handler**

- `focusedEndnoteUid: string | null` + `setFocusedEndnoteUid`.
- `handleEndnoteTagClick(uid: string)`:
  1. `setEndnotesOpen(true)`
  2. `setFocusedEndnoteUid(uid)`
  3. If block editing, optionally `dismissEditingBlock()` so viewer isn’t mid-edit (light guard).
  4. Do **not** set `editingEndnoteUid` yet.
- Pass `onEndnoteTagClick` and `focusedEndnoteUid` down: `Viewer` → `Section` → `TextBlock`; pass `focusedEndnoteUid` → `EndnotesSidebar` → `EndnoteBlock`.

**2b. `TextBlock.tsx` — click routing**

- Extend `handleContentClick` (and ensure listener is active in **both** normal and Power Mode for tag hits):
  - If `event.target` (or `closest`) is `.endnote-tag`, `preventDefault` + `stopPropagation`, read `data-endnote-uid`, call `onEndnoteTagClick(uid)`, **return** (no `onRequestEditBlock` / no Power Mode edit handshake).
- Match spellcheck pattern: delegated click on the content `Tag`, not the outer block shell.

**2c. Scroll into view**

- `EndnoteBlock`: root `data-endnote-uid={endnote.uid}` (or `id` for scroll target).
- `EndnotesSidebar` or `ReaderView` `useEffect` when `focusedEndnoteUid` changes: `scrollIntoView({ block: 'nearest', behavior: 'smooth' })` on the matching node inside the sidebar scroll container (may need `ref` callback on focused row).

**2d. `EndnoteBlock.tsx` — focus styling**

- New prop `isFocused: boolean` (`focusedEndnoteUid === uid && !isEditing`).
- Class `endnote-block-item--focused` → `background-color: var(--bg-endnote)` (override hover while focused).
- Row **click** handler: keep `onRequestEdit` directly (sidebar UX unchanged).

**2e. Keyboard — Return / Esc**

- Document-level or sidebar-scoped `keydown` in `ReaderView` (mirror `Viewer.tsx` Power Mode listener patterns):
  - If `focusedEndnoteUid && !editingEndnoteUid` && `Enter` (no meta) → `setEditingEndnoteUid(focusedEndnoteUid)`.
  - If `focusedEndnoteUid && !editingEndnoteUid` && `Escape` → `setFocusedEndnoteUid(null)`.
  - Guard: don’t steal **Return** while a TextBlock is in Input Focus or while typing elsewhere.
- **Endnote edit** Esc/Cmd-Enter: existing `EndnoteBlock` behavior; on cancel from edit, return to **focused** row (optional polish: re-set `focusedEndnoteUid` to same uid).

**2g. Tag selected state (paired focus)**

- Pass `focusedEndnoteUid` into `decorateEndnotePlaceholders(html, selectedUid)` so the active uid gets `endnote-tag--selected`.
- CSS: `--bg-endnote-hover` background; `box-shadow: 0 0 0 1px var(--text-endnote)` stroke (no layout shift).

**2h. Click-away dismiss**

- Document `pointerdown` (capture) in `ReaderView` clears `focusedEndnoteUid` when set — no scroll side effects (sidebar scroll `useEffect` only runs when uid is truthy).

**2f. Manual test plan (Step 2)**

1. Normal mode — click UID pill → sidebar opens, scrolls, row `bg-endnote`, block **not** in edit.
2. Power Mode — focused block, click pill → block stays out of Input Focus; sidebar focus works.
3. **Return** with sidebar endnote focused → TipTap edit on that row.
4. **Esc** clears endnote focus (row back to default).
5. Click pill when sidebar already open → scroll + focus update for another uid.
6. Clicking sidebar row (not from tag) → still immediate edit (documented behavior).
7. Regression: spell word click, Power Mode arrows, Make Endnote, plain block click still edits when not clicking tag.
8. With sidebar focus active, matching tag shows **selected** (hover fill + 1px stroke).
9. Pointer down anywhere with focus active → sidebar + tag default; viewer/sidebar scroll position unchanged.
10. Tag click after dismiss can re-focus (scroll allowed per tag-click rule).


### **Step 3: Sidepab Style**
On the sidebar, in the title for each list item, currently it says: `placeholder-uhr8`
We're going to change this to say just the UID. The style should match the EndnoteTag style (text color & background) but the text size should be retained as whatever the current size is.

**Design choice**

| Topic | Decision |
|-------|----------|
| React component | **No** — reuse CSS class `endnote-tag` (same hook as viewer), not a new shared component. |
| Class strategy | **Reuse `endnote-tag` + scoped overrides** in `index.css` under `.endnote-block-item__meta` (optional BEM modifier e.g. `endnote-tag--sidebar-label` if overrides are clearer). |
| Alternatives rejected | Utilities-only on the span duplicates pill metrics; a fully separate class duplicates token colors. |

**3a. `EndnoteBlock.tsx`** (two call sites: default row meta ~163–166, editing row meta ~135–137)

- Label text: `{endnote.uid}` instead of `placeholder-{endnote.uid}`.
- Classes: add `endnote-tag`; keep `text-xs font-mono` for size/family; remove `text-slate-400` (color comes from tag tokens).

**3b. `index.css`** — meta-scoped overrides for sidebar label chips

On `.endnote-block-item__meta .endnote-tag` (or modifier class):

- `font-size` — match current meta line (`text-xs` / `0.75rem`); override viewer tag’s `0.85em` so size does not shrink/grow vs today.
- `cursor: default` — row click still enters edit; copy is the sibling button.
- **Hover** — keep `background: var(--bg-endnote)` (no hover fill like interactive viewer tags).

Optional: if chip on `endnote-block-item--focused` row looks low-contrast, tune in QA only (row already uses `bg-endnote`).

**3c. Out of scope**

- `handleCopyAnchor` still copies `<a>placeholder-{uid}</a>` (stored anchor format).
- Viewer / TipTap edit-mode placeholder display — unchanged.


**3d. Manual test plan (Step 3)**

1. Default sidebar row — UID only (no `placeholder-` prefix), pill colors match viewer `endnote-tag`, **size** still reads like old meta (`text-xs`).
2. Editing row — same meta treatment as default.
3. Row **focus** (`--focused`) and hover on row still OK; copy button unchanged.
4. Regression — viewer tags unchanged (pointer, `0.85em`, hover).



### **Step 4: Navigate Viewer based on Endnote Click**
WHEN the user clicks on the EndnoteTag (title) in the Endnote Sidebar UI, THEN the Viewer navigates (scrolls) to that place in the viewer && the EndnoteTag in the TextBlock of the viewer renders as the clicked state. 

**Paired state (reuse Step 2 — no new CSS)**

- Viewer pill “clicked” / outlined look: **`endnote-tag--selected`** via `focusedEndnoteUid` → `decorateEndnotePlaceholders(…, focusedEndnoteUid)`.
- Sidebar row pair: **`endnote-block-item--focused`** (`isFocused`).

**Design choice**

| Topic | Decision |
|-------|----------|
| State | Reuse **`focusedEndnoteUid`** only; no `editingEndnoteUid` on pill click. |
| Click target | **Meta UID pill only** — `stopPropagation`; row body / empty meta area still **`onRequestEdit`** (immediate edit). |
| Scroll asymmetry | One-shot ref **`endnoteFocusScrollTargetRef`**: `'viewer' \| 'sidebar'` set before `setFocusedEndnoteUid`. Viewer tag click → `'sidebar'` (today). Sidebar pill → `'viewer'`. Each pane’s `useEffect` scrolls only when target matches, then clears ref. |
| Unloaded / hidden section | Scan **loaded** `sections` for `placeholder-{uid}` in block html paths; if found, `setDisplayedSections` for that index; Viewer effect queries `.endnote-tag[data-endnote-uid]` and `scrollIntoView`; `requestAnimationFrame` retry once if DOM not ready. Full spine load if never loaded — **out of scope** for this step unless QA requires it. |

**4a. `ReaderView.tsx`**

- `endnoteFocusScrollTargetRef = useRef<'viewer' | 'sidebar' | null>(null)`.
- `handleEndnoteTagClick` (viewer): set ref `'sidebar'`, then existing open sidebar + `setFocusedEndnoteUid(uid)` + dismiss block edit.
- `handleSidebarEndnoteNavigate(uid)`: ref `'viewer'`; `setEditingEndnoteUid(null)`; `setFocusedEndnoteUid(uid)`; dismiss block edit; `findSectionIndexForEndnoteUid` → ensure `displayedSections[index]`.
- Pass ref to `Viewer` + `EndnotesSidebar`; pass `onNavigateToViewer={handleSidebarEndnoteNavigate}` to sidebar.

**4b. `Viewer.tsx`**

- `useEffect` on `focusedEndnoteUid`: if ref is `'viewer'`, query scroll container for `.endnote-tag[data-endnote-uid="…"]`, `scrollIntoView({ block: 'nearest', behavior: 'smooth' })`, clear ref; `rAF` retry if missing.

**4c. `EndnotesSidebar.tsx`**

- Gate existing sidebar scroll `useEffect`: run only when ref is `'sidebar'`, then clear ref.

**4d. `EndnoteBlock.tsx`**

- New prop `onNavigateToViewer(uid)`.
- Meta `span.endnote-tag`: `onClick` → `stopPropagation` + `onNavigateToViewer(endnote.uid)` (default + editing rows).

**4e. `index.css` (optional)**

- `.endnote-block-item__meta .endnote-tag { cursor: pointer }` — pill is a navigation control.

**4f. Manual test plan (Step 4)**

1. Sidebar pill → viewer scrolls to tag; tag **selected**; row **focused**; text block **not** in edit.
2. Viewer tag click → sidebar scrolls; viewer **does not** jump (regression).
3. Sidebar **row body** (not pill) → immediate endnote edit; `focusedEndnoteUid` cleared.
4. Copy button on row → no navigate / no edit.
5. Return on focused row → edit (Step 2 regression).
6. Placeholder in **hidden** section: pill click expands section (if loaded) and scrolls when tag mounts.

### **Files likely touched**

| File | Step 1 | Step 2 | Step 3 | Step 4 |
|------|--------|--------|--------|--------|
| `3_App/src/styles/easypub-tokens.css` | create | — | — | — |
| `3_App/src/index.css` | import tokens, `.endnote-tag`, maybe `--focused` row | `.endnote-block-item--focused` | meta `.endnote-tag` overrides | meta pill `cursor: pointer` |
| `3_App/src/components/viewer/decorateEndnotePlaceholders.ts` | create | — | — | — |
| `3_App/src/components/viewer/richText/sanitizeInlineHtml.ts` | optional shared regex export | — | — | — |
| `3_App/src/components/viewer/TextBlock.tsx` | decorate HTML | tag click handler | — | — |
| `3_App/src/components/viewer/Section.tsx` | — | pass props | — | — |
| `3_App/src/components/viewer/Viewer.tsx` | — | pass props | — | scroll-to-tag effect |
| `3_App/src/views/ReaderView.tsx` | — | state, handler, keydown, sidebar props | — | scroll target ref, `handleSidebarEndnoteNavigate` |
| `3_App/src/components/endnotesSidebar/EndnotesSidebar.tsx` | — | scroll + focus prop | — | gate sidebar scroll |
| `3_App/src/components/endnotesSidebar/EndnoteBlock.tsx` | — | `isFocused`, scroll target | meta UID label + `endnote-tag` class | pill click navigate |


### **Wrap-up**

- **Keywords** + **Commit** metadata at top — done.
- **PRD** (optional follow-up): update [PRD 1.4 Endnotes](../2_PRD/PRD_1.4_Endnotes.md) “placeholder visibility” wording — placeholders are **UID chips in view mode**, literal string in edit mode.
- **Memory**: `0_AI-Infra/memories/2026-11-23.md` (ticket 117 section).


----------------------------------------------------------------------------------------------------


## **Out of scope (this ticket)**

- Edit-mode decoration in `TextBlockRichEditor` (separate pass per overview list).
- Changing server placeholder format or export CSS.



