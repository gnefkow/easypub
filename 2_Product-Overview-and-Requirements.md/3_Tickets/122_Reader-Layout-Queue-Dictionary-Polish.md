---
**Status**: Completed (pending commit)
**Commit**: _(fill in after `git commit`)_
**Keywords**: ticket 122, QueueItemBlock, RightSidebarPanelEmpty, DictionarySidebar, Spellcheck and Dictionary, viewer grid center, dev ports 48692 48693, bg-primary-hover, text-xs text-sm, dictionary list, ReaderWorkspace, AppLayout, vite WORKING_FILES_PORT, Johannes stale servers, PRD 1.6, queue sidebar, endnotes empty state, ticket 121 follow-up
---

# **Overview**

Follow-up polish after ticket 121: keep the **viewer page-centered** when sidebars open/close, extract **queue row** UI, unify **right panel empty states**, and rebuild the **Spellcheck & Dictionary** panel (layout, typography, language selector, dictionary list).


----------------------------------------------------------------------------------------------------


## **Dev tooling**

- EasyPub dev UI: **http://localhost:48692** (Vite).
- API / working files: **http://localhost:48693** (proxied as `/api`).
- Overrides: `VITE_DEV_PORT`, `WORKING_FILES_PORT` in `vite.config.ts` / `server/index.js`.
- **Johannes.md** and **PRD 1.6** updated for new ports (avoids collision with other local apps on 5173/5174).


----------------------------------------------------------------------------------------------------


## **Viewer layout (page-centered column)**

**Problem:** Viewer content shifted horizontally when section sidebar or right sidebar changed width (flex “remaining space” centering).

**Solution:** `ReaderWorkspace` uses CSS **grid** `1fr | auto | 1fr`; viewer track stays geometrically centered; sidebars grow into outer wings (`justify-self: start` / `end`).

| File | Change |
|------|--------|
| `3_App/src/layouts/AppLayout.tsx` | Drop flex `gap` / `flex-1` on viewer column |
| `3_App/src/index.css` | Grid template + column `justify-self`; viewer column `width: min(100%, 632px)` |


----------------------------------------------------------------------------------------------------


## **Queue sidebar**

| Item | Detail |
|------|--------|
| **`QueueItemBlock.tsx`** | New row component (action title + label + Undo); styles aligned with `EndnoteBlock` |
| **Title** | `text-sm font-heavy text-text-primary` (no pill) |
| **Body** | `text-xs`; Undo `secondary` `sm` |
| **`QueueSidebar.tsx`** | Maps items to `QueueItemBlock`; uses `RightSidebarPanelEmpty` when empty |
| **`index.css`** | `.queue-item-block*` hover `--bg-secondary-hover` |


----------------------------------------------------------------------------------------------------


## **Shared right panel chrome**

| Item | Detail |
|------|--------|
| **`RightSidebarPanelEmpty.tsx`** | Title `text-sm font-heavy`, description `text-xs` |
| **`RightSidebarPanel.tsx`** | Body horizontal padding **24px**; `right-sidebar-panel__body` stretch flex |
| **Queue / Endnotes** | Wired to shared empty component |
| **Endnote row body** | `text-xs` (was `text-sm`) |


----------------------------------------------------------------------------------------------------


## **Spellcheck & Dictionary panel**

Renamed from “Dictionary” in panel title and nav tooltip.

### **Spellcheck block** (`dictionary-sidebar-block py-4`)

- Section **`h4`**: Spellcheck — `text-sm font-heavy text-text-primary`
- **Label row**: helper copy left, checkbox right, `items-center`, whole row toggles spellcheck
- When on: “Which language should spellcheck use?” + `<select>` synced with TopBar **Language** (`viewerLanguage` / `setViewerLanguage` via `ContentSurface` → `ReaderView`)

### **Dictionary block** (`py-4`)

- Section **`h4`**: Dictionary (same title styles)
- **“Add words…”** directly under title (**no** margin between title and helper)
- Word list: full-width bleed (`margin` negative on panel padding), **20px** list padding, row hover `--bg-primary-hover`
- List rows + Remove: **`text-xs`**

### **Tokens**

- `--bg-primary-hover: #f0f0f0` in `easypub-tokens.css` (contrast with `--bg-primary: #fbfbfb`)


----------------------------------------------------------------------------------------------------


## **Typography convention (right sidebar content)**

| Role | Tailwind |
|------|----------|
| Section / row titles | `text-sm font-heavy` |
| Body / helpers / list text | `text-xs` |

Panel pinned header (QUEUE / ENDNOTES / SPELLCHECK & DICTIONARY) unchanged: `text-sm` uppercase in `RightSidebarPanel`.


----------------------------------------------------------------------------------------------------


## **Files touched**

| Path | Notes |
|------|--------|
| `3_App/src/components/RightSidebar/QueueItemBlock.tsx` | **new** |
| `3_App/src/components/RightSidebar/RightSidebarPanelEmpty.tsx` | **new** |
| `3_App/src/components/RightSidebar/QueueSidebar.tsx` | |
| `3_App/src/components/RightSidebar/DictionarySidebar.tsx` | |
| `3_App/src/components/RightSidebar/ContentSurface.tsx` | language props |
| `3_App/src/components/RightSidebar/RightNavBar.tsx` | nav label |
| `3_App/src/components/RightSidebar/RightSidebarPanel.tsx` | |
| `3_App/src/components/RightSidebar/endnotesSidebar/EndnotesSidebar.tsx` | empty state |
| `3_App/src/components/RightSidebar/endnotesSidebar/EndnoteBlock.tsx` | `text-xs` body |
| `3_App/src/views/ReaderView.tsx` | language → dictionary panel |
| `3_App/src/layouts/AppLayout.tsx` | viewer grid |
| `3_App/src/index.css` | grid, queue, dictionary, empty, panel body |
| `3_App/src/styles/easypub-tokens.css` | `--bg-primary-hover` |
| `3_App/vite.config.ts` | ports 48692 / 48693 |
| `3_App/server/index.js` | default API port 48693 |
| `0_AI-Infra/Johannes.md` | stale server ports + URL |
| `2_Product-Overview-and-Requirements.md/2_PRD/PRD_1.6_Spellcheck-and-Dictionary.md` | dev ports |


----------------------------------------------------------------------------------------------------


## **PRD follow-up**

- **PRD 1.6** — Spellcheck & Dictionary panel, language sync, dictionary list (functional; no modal).
- **PRD 1.3** — Queue panel undo; spellcheck toggle location.
- **PRD 1.1** — Right sidebar file map; reader layout centering note.


----------------------------------------------------------------------------------------------------


## **Test plan**

- [ ] `npm run dev` — open **http://localhost:48692**; book list loads from API on **48693**
- [ ] Toggle section sidebar + right panels — **viewer does not jump** horizontally
- [ ] Queue: queue edits → rows match endnote hover; empty state; Undo works
- [ ] Endnotes: empty state copy
- [ ] Spellcheck & Dictionary: checkbox row; language select ↔ TopBar ⋯ Language stay in sync
- [ ] Dictionary list full width, `text-xs`, hover visible on `--bg-primary-hover`
- [ ] Spellcheck on → red/green highlights still work in viewer


----------------------------------------------------------------------------------------------------


## **Implementation summary**

Shipped in this branch (uncommitted as of ticket write): queue row component, shared empty states, centered viewer grid, dev port change, dictionary/spellcheck panel redesign, `bg-primary-hover` token, right-sidebar `text-sm` / `text-xs` hierarchy.