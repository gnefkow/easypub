---
**Status**: Completed (2026-12-03)
**Commit**: `50eb3acce8f0fd8f8351edfbebc902c57ecf32e8` (`50eb3ac`)
**Keywords**: ticket 121, ReaderWorkspace, AppLayout, SectionSidebar, RightSidebar, RightSidebarPanel, ContentSurface, RightNavBar, SelectButton, Viewer, visual cleanup, reader layout, bg-bg-secondary, shadow-surface, TopBar
---

# **Overview**

When a book is loaded, the three columns (sections sidebar, viewer, right sidebar) should read as **one workspace** with consistent inset padding, while the **viewer column still reaches the bottom of the viewport** so scrolling feels full-height.

This ticket also polishes **viewer elevation** (floating `Section`s on a secondary tray), **TopBar** in book view, **rail buttons** (left collapsed / right nav), and **right sidebar** panel layout (fixed width, dividers, pinned titles).


----------------------------------------------------------------------------------------------------
## **Acceptance criteria**

1. **`ReaderWorkspace` wrapper** — When a book is loaded, `AppLayout` wraps `leftSidebar`, viewer `children`, and `rightSidebar` in a single flex row container with `data-component="ReaderWorkspace"`.
2. **Workspace top padding** — `ReaderWorkspace` uses **0.5rem** top padding only (no shared horizontal padding on the whole row).
3. **Sidebar outer inset** — Dedicated column shells in `AppLayout` (left/right) apply **0.5rem** on the **outer** edge (left section column: `padding-left` + `padding-bottom`; right column: `padding-right` + `padding-bottom`). Rules live in `index.css` so inset is reliable. Viewer column has **no** bottom or outer horizontal inset.
4. **Home unchanged** — Home (no book) keeps the existing `main` padding (`px-6 py-6`, `gap-6`) and single center column.
5. **Power Mode** — moved to `TopBar` (viewer only); `ViewerColumnTopSpacer` removed — sidebars and page align to top of workspace.
6. **Page vs sidebars** — same DOM stack: `reader-card-elevated` → `reader-card-shell` → `reader-card-shell__scroll`. Viewer column uses `overflow: visible` + horizontal gutter like side columns (no extra `viewer-page-column` / no `overflow: hidden` on center).
7. **Viewer elevation** — Viewer column **no** `reader-card-elevated` drop-shadow; shell + scroll use **`bg-secondary`** as the scroll tray. **`Section`** (`.viewer-section`) carries elevation so content documents appear to float above the tray.
8. **Section boundary UI** — `SectionBoundaryCard` uses **transparent** background so break/gap/load controls read as part of the tray (still in the scroll column), not separate gray panels.
9. **Section shadow gutter** — Viewer tray `max-width` **632px** (600 + 16px per side); scroll **16px** horizontal padding + `.viewer-section` **8px** inline margin; section shadow uses **non-negative spread**; transparent section border so the edge reads as shadow, not outline.
10. **TopBar in book view** — `data-top-bar-layout='reader'`: **transparent** background, **no** bottom border; home keeps primary bg + border.
11. **Shared elevation token** — **`--shadow-surface`** applies to **`.viewer-section`** (`box-shadow`) and sidebar **`.reader-card-elevated`** (`filter: drop-shadow`); viewer tray has `filter: none`.
12. **Section sidebar (collapsed)** — Counterfoil **`Button`**: tertiary, **icon-only**, **`lg`**, Menu icon; open state **“Sections”** header uses tertiary **`lg`** as well.
13. **Right nav `SelectButton`** — Local component (not Counterfoil); **`size`** prop **`sm` | `md` | `lg` | `2xl`** using Counterfoil icon-only padding tokens; **off** state matches tertiary; **`lg`** on `RightNavBar`; pill radius via **`--button-border-radius`**.
14. **Right sidebar open chrome** — With panel open: **`ContentSurface`** **`border-r-2`** `border-border-tertiary`; **`RightNavBar`** **`border-l-2`** `border-border-card` (white / `--border-card`).
15. **Content surface width** — **`--right-sidebar-content-width: 18rem`**; **`[data-component='ContentSurface']`** fixed width (`width` / `min-width` / `max-width` / `flex: 0 0`); Queue / Endnotes / Dictionary fill with **`w-full`** (no content-hugging).
16. **Panel titles** — Queue / Dictionary / Endnotes titles: **24px** horizontal inset (`px-[24px]` in shared panel header). **`RightSidebarPanel`**: pinned title row + scrolling body (not CSS `sticky` — `filter` on `reader-card-elevated` breaks sticky); body scroll **> 3px** adds **`.right-sidebar-panel-header--scrolled`** shadow.


----------------------------------------------------------------------------------------------------
## **Implementation summary**

| Area | Change |
|------|--------|
| `AppLayout.tsx` | `ReaderWorkspace`, `data-reader-column`, reader vs home layout |
| `index.css` | Reader workspace inset, reader cards, viewer tray overrides, `--shadow-surface` usage, `ContentSurface` width, panel header scroll shadow |
| `easypub-tokens.css` | `--shadow-surface`, `--right-sidebar-content-width` |
| `ReaderView.tsx` | `layout` on `AppLayout` and `TopBar` |
| `TopBar.tsx` | `layout` / `data-top-bar-layout` |
| `Viewer.tsx` | Tray max-width **632px** |
| `SectionBoundaryCard.tsx` | Transparent background |
| `SectionSidebar.tsx` | Collapsed tertiary **lg** icon button; open **lg** Sections control |
| `RightSidebar/` | `RightSidebarPanel`, `SelectButton` sizes, `ContentSurface` + `RightNavBar` borders, panel refactors |
| `QueueSidebar.tsx`, `DictionarySidebar.tsx`, `EndnotesSidebar.tsx` | Use `RightSidebarPanel`; endnotes scroll ref on body scroller |


----------------------------------------------------------------------------------------------------
## **Card surfaces (tokens)**

- **`--bg-primary`**: `#FBFBFB` (override in `easypub-tokens.css`).
- **`--border-card`**: `#FFFFFF`; Tailwind `border-border-card`.
- **`.reader-card-shell`**: border + primary bg on **sidebars**; viewer column overrides to secondary tray (no border).
- **`--shadow-surface`**: shared elevation (viewer sections + sidebar cards).
- **`--right-sidebar-content-width`**: `18rem` fixed content column.


----------------------------------------------------------------------------------------------------
## **Notes**

- **Pinned right panel headers**: Header sits **outside** the scroll region (`flex` column). `position: sticky` failed inside `RightSidebar` because **`filter: drop-shadow`** on `.reader-card-elevated` creates a containing block that sticks to the page scroll instead of the panel.
- **Endnotes** `scrollContainerRef` targets the **body** scroller inside `RightSidebarPanel` (list + scroll-into-view unchanged).


----------------------------------------------------------------------------------------------------
## **Out of scope (for now)**

- Matching `main` `max-w-7xl` to TopBar `120rem` band (noted in tickets 119–120).
- Retuning `h-[calc(100vh-80px)]` for shorter TopBar.
- Extracting a shared `PanelHeader` component (titles are centralized in `RightSidebarPanel` only).