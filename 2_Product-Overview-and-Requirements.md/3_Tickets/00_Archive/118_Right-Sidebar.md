---
**Status**: Completed (2026-12-01)
**Commit**: `696a8e15f53ebb87219c8dc4950244a8382d1d00` (`696a8e1`)
**Keywords**: right-sidebar, RightSidebar, RightNavBar, ContentSurface, SelectButton, DictionarySidebar, QueueSidebar, EndnotesSidebar, rightSidebarPanel, ReaderView, TopBar, spellcheck, Tooltip placement left, ViewerColumnTopSpacer, the page, bg-bg-primary, bg-bg-secondary, AppLayout, ticket 118
---

# **Overview**
In this ticket, we create the unified `right-sidebar`. This is an element that combines three existing components together:
- Dictionary
- Endnotes
- Queue

The side bar has two parts:
- `RightNavBar`: an icon-width vertical bar that has three icons (one for each. You can pull in some icons for now, use your judgement).
- `ContentSurface`. The content surface has the content - eithe rthe `Endnotes Sidebar`, the Dictionary Content, or the `Que Sidebar` (depending on what was selected in the NavBar).

The `NavBar` goes on the right, and is always visible. It consists of tertiary "SelectButton"s that have either an on or off state. 
- WHEN a user clicks a SelectButton on the `RightNavBar`, IF the `ContentSurface` is not already displaying that button's function, THEN the `ContentSurface` displays that content. 
  - For example: IF the user clicks the icon for `Dictionary`, and the `Dictionary` content is not currently displaying in the `COntentSurface`, THEN it will open in the content surface. 
  - Clicking the button again closes the Content surface. 
- When the page loads, the `ContentSurface` is closed. 



Note: the EndNotes already has an action that automatically opens the `EndnotesSidebar`. This should continue to open it. 



## **Clarifications**
------------------------------------------------------------

1. **Layout left-to-right** — When `ContentSurface` is open, is the order **`[viewer] · [ContentSurface] · [RightNavBar]`** (icon strip always flush right), or something else (e.g. nav between viewer and content)?
*It remains flush right*

2. **Switching panels** — If Endnotes is showing and the user clicks Queue (or Dictionary), should that **swap** content and move the “on” state to the new icon (only one panel at a time), matching today’s `endnotesOpen` / `queueOpen` exclusivity in `ReaderView`?
*Yes, exactly*

3. **Closing vs. switching** — “Clicking the button again closes the Content surface.” When another panel is open, does clicking the **same** icon close everything, or only when that panel is already active? (Confirm: second click on the active icon = close; first click on a different icon = switch.)
*Yes, clicking the same icon closes everything*

4. **SelectButton** — There is no `SelectButton` in the repo yet. Is this a **new shared component** we should add (tertiary, icon-only, pressed = on), or is it the existing `Button` with `variant="tertiary"` + a pressed/active class?
*This is a new component. Make all of the states. Tertiary means that it has no background or stroke when it is not selected*

5. **Dictionary surface** — Dictionary is a **`Modal`** today (`dictionaryModalOpen` + TopBar “Dictionary”). Should this ticket **move that UI into `ContentSurface`** (reuse the same list/add/remove behavior), or only unify Endnotes + Queue and leave Dictionary on the modal?
*This updates it to be no longer a modal, but a side bar like the others*

6. **TopBar entry points** — Should we **remove** (or hide) TopBar “Endnotes”, dropdown “Show/Hide Queue”, and “Dictionary” in this ticket, or keep them as shortcuts that drive the same right-sidebar state?
*Yes, we will no longer have these in the top bar*

7. **Auto-open Endnotes** — Flows that call `setEndnotesOpen(true)` (e.g. create endnote, endnote tag flows) should still open Endnotes. Should they also **set the Endnotes nav icon to on** and **close Queue/Dictionary** if those were open?
*yes*

8. **Initial / all-off state** — On load, `ContentSurface` is closed. Should **all three** nav icons be off, with no “last selected” highlight?
*Yes, the icon state should always match what is open. So whenever (for example) Endnotes is open, THEN the icon should be toggled "on". Whenever it is not visibl, then the icon should be toggled "off"*

9.  **When surface is closed** — Does the main row only **shrink by the ContentSurface width** (nav bar stays fixed width), or should layout match today when `rightSidebar` is `null` (no extra column except the nav)?
*NavBar always stays the same width. When the content surface displays, it displays to the left of it with the width that we currently have for endnotes, etc...*

10. **Visibility** — Should `RightNavBar` appear only when a book is loaded (like today’s right sidebar), or on the home / no-book state too?
*Only when a book is loaded.*

11. **Content width & styling** — Keep the current Endnotes/Queue panel width (`w-72` / `maxWidth: 18rem`, `bg-bg-secondary`), and should Dictionary use the same width when moved in?
*yes, keep the same width. Dictionary will use the same*

12. **Queue affordances** — TopBar still shows queued count text; should the Queue icon show a **badge** when `queueItems.length > 0`, or leave count in the TopBar only?
*Show the badge*

13. **Icon order & labels** — Preferred **top-to-bottom** order on `RightNavBar`, and do we need `aria-label`s / tooltips for each icon in v1?
Just tooltips. Have them display to the left of the icons in the RightNavBar.

14. **`AppLayout` wiring** — Should `AppLayout`’s `rightSidebar` slot receive one wrapper component (`RightSidebar` = nav + conditional content), or do we change `AppLayout` to accept nav and content as separate slots?
*Let's think of these as one component with two sub components. THis is a top-level component, so it should be `/components/RightSidebar` and he other things should now be children of it in the folder structure.*


## **Implementation Plan:**
--------------------------------------------------

### **Design choices**

| Topic | Decision |
|-------|----------|
| Active panel | Single `rightSidebarPanel: null \| 'endnotes' \| 'queue' \| 'dictionary'` in `ReaderView` (replaces `endnotesOpen`, `queueOpen`, `dictionaryModalOpen`). Icons always mirror this value. |
| Nav click | Active icon → `null` (close surface). Inactive icon → switch panel (implicitly closes the previous). |
| Programmatic Endnotes | Keep calling “open endnotes” from existing flows; implement as `setRightSidebarPanel('endnotes')` (or a small `openRightSidebar('endnotes')` helper). Clears focus on close exactly as today’s `onToggleEndnotes` off branch. |
| Layout | `AppLayout` `rightSidebar` slot = one `<RightSidebar />` when a book is loaded: flex row **`[ContentSurface?] · [RightNavBar]`** (`shrink-0`, nav flush right). |
| Panel width | Match Endnotes today: `w-72`, `maxWidth: 18rem`, `bg-bg-secondary`, full height scroll. Align `QueueSidebar` if it still uses `w-64` on `Card`. |
| Dictionary | New `DictionarySidebar` panel — same list/remove UI as the current dictionary `Modal`; no modal in `ReaderView` after this ticket. |
| `SelectButton` | New local component under `RightSidebar/` — icon-only; **off**: no fill, no stroke; **on**: visible selected state (use existing tokens / Counterfoil tertiary patterns where helpful). |
| Tooltips | v1 tooltips only; render **to the left** of each nav icon (extend `Tooltip` with a `placement` prop or a tiny `RightNavTooltip` wrapper — avoid duplicating hover logic three times). |
| Queue badge | When `queueItems.length > 0`, show count on the Queue `SelectButton` (dot or pill — match existing badge style if any; otherwise small numeric pill on the icon). |
| TopBar | Remove **Dictionary**, **Endnotes**, and dropdown **Show/Hide Queue**. Drop related props from `TopBar`. Optional follow-up: remove redundant `{queueCount} queued` footer line if the nav badge is enough. |
| Folder layout | New `3_App/src/components/RightSidebar/`; move `QueueSidebar` and `endnotesSidebar/` under it; colocate `SelectButton`, `RightNavBar`, `ContentSurface`, `RightSidebar.tsx`. |
| `AppLayout` | No structural change — still one `rightSidebar` `ReactNode`; only the tree inside the slot changes. |
| Server | None — dictionary, queue, and endnotes behavior unchanged. |

### **Target folder structure**

```text
3_App/src/components/RightSidebar/
  RightSidebar.tsx          # flex: ContentSurface + RightNavBar; data-component="RightSidebar"
  RightNavBar.tsx           # three SelectButtons + tooltips + queue badge
  ContentSurface.tsx        # renders active child or null when panel is null
  SelectButton.tsx
  DictionarySidebar.tsx     # extracted from Modal body in ReaderView
  QueueSidebar.tsx          # moved from components/
  endnotesSidebar/
    EndnotesSidebar.tsx
    EndnoteBlock.tsx
```

Update all import paths (especially `EndnoteBlock` → `Tooltip`, `types/reader`).

### **Step 1: `SelectButton` + `RightNavBar`**

1. Add `SelectButton.tsx` — props: `selected`, `onClick`, `aria-label`, `children` (icon). Off/on visuals per clarification #4.
2. Add `RightNavBar.tsx` — props: `activePanel`, `queueCount`, `onSelect(panel)`.
   - Icon order (top → bottom): **Queue**, **Endnotes**, **Dictionary** (swap if you prefer another order before build).
   - Lucide suggestions: `ListTodo` / `Layers` (queue), `BookOpen` or `StickyNote` (endnotes), `BookA` (dictionary).
   - Wire `Tooltip` (left placement) per icon: `"Queue"`, `"Endnotes"`, `"Dictionary"`.
   - Queue badge when `queueCount > 0`.
3. Click handler delegates to parent: `onSelect` implements toggle/switch rules.


### **Step 2: `DictionarySidebar`**

1. Create `DictionarySidebar.tsx` — header + scrollable word list + empty state (copy from `ReaderView` modal JSX).
2. Props: `words: string[]`, `onRemove(word: string)` (same handlers as today).
3. Shell classes match `EndnotesSidebar` outer container so it feels like the other panels.


### **Step 3: `ContentSurface` + `RightSidebar`**

1. `ContentSurface.tsx` — given `panel` + passthrough props, render one of:
   - `EndnotesSidebar` (existing props unchanged)
   - `QueueSidebar`
   - `DictionarySidebar`
   - `null` when `panel === null` (no DOM width — surface not mounted).
2. `RightSidebar.tsx` — horizontal flex:

```tsx
<div className="flex h-full shrink-0" data-component="RightSidebar">
  {panel && <ContentSurface panel={panel} … />}
  <RightNavBar … />
</div>
```

3. Verify `showHome` / no book: `rightSidebar={null}` in `ReaderView` (nav hidden until book loaded).


### **Step 4: `ReaderView` state + wiring**

1. Replace three booleans with `rightSidebarPanel` + setter.
2. Add `handleRightNavSelect(panel)`:

```ts
setRightSidebarPanel((prev) => {
  if (prev === panel) {
    if (panel === 'endnotes') setFocusedEndnoteUid(null)
    return null
  }
  return panel
})
```

3. Replace every `setEndnotesOpen(true)` → `setRightSidebarPanel('endnotes')`.
4. Replace `setEndnotesOpen(false)` / paired queue+endnotes toggles with `setRightSidebarPanel(null)` or direct panel id.
5. Remove dictionary `Modal` block and `dictionaryModalOpen` state.
6. Build `rightSidebar` as `<RightSidebar panel={…} onSelect={…} … />` with refs/handlers still owned by `ReaderView`.
7. Regression: `handleEndnoteTagClick`, make-endnote, and ticket 117 flows still open Endnotes surface + nav on.


### **Step 5: `TopBar` cleanup**

1. Remove props: `queueOpen`, `onToggleQueue`, `endnotesOpen`, `onToggleEndnotes`, `onShowDictionary`.
2. Remove UI: Dictionary button, Endnotes button, dropdown queue item.
3. Trim `ReaderView` `header` props accordingly.


### **Step 6: Moves + width consistency**

1. Git move `QueueSidebar.tsx` and `endnotesSidebar/` into `RightSidebar/`.
2. Fix relative imports inside moved files.
3. Grep for old paths (`components/QueueSidebar`, `components/endnotesSidebar`) and update.
4. Normalize `QueueSidebar` outer width to `w-72` / `18rem` + `bg-bg-secondary` if it should visually match Endnotes (today `Card` is `w-64`).


### **Step 7: Manual test plan**

Prerequisites: `npm run dev` (5173 + 5174); open a working file with body text, spellcheck optional, queued edits optional.

1. **Load** — No `ContentSurface`; all three nav icons off; nav strip visible with book loaded; nav hidden on home/no book.
2. **Dictionary** — Click icon → panel opens left of nav; list matches custom dictionary; Remove still works; add word via spellcheck highlight still works; click icon again → closes.
3. **Endnotes** — Open via nav; switch to Queue → Endnotes icon off, Queue on; switch to Dictionary → only Dictionary on.
4. **Queue badge** — Queue item present → badge on icon; after last item removed → badge gone.
5. **Auto-open Endnotes** — Make Endnote / endnote tag navigation → Endnotes surface + icon on; was Queue open → switches to Endnotes.
6. **TopBar** — No Dictionary / Endnotes / Queue menu entries; Update Epub and spellcheck unchanged.
7. **Layout** — Viewer width grows when surface closes; surface + nav do not squish viewer below usable width (`max-w-7xl` row).
8. **Tooltips** — Hover each icon; label appears to the **left** of the icon strip.
9. **Components mode** — `data-component` chain includes `RightSidebar` → child sidebars as today.

### **Files likely touched**

| File | Change |
|------|--------|
| `3_App/src/components/RightSidebar/*` | New package; moves; `SelectButton`, nav, surface, dictionary |
| `3_App/src/components/Tooltip.tsx` | Optional `placement="left"` (or local nav tooltip) |
| `3_App/src/views/ReaderView.tsx` | Unified panel state, `RightSidebar`, remove modal |
| `3_App/src/components/TopBar.tsx` | Remove sidebar entry points |
| `3_App/src/layouts/AppLayout.tsx` | Unchanged (verify slot only) |
| `2_Product-Overview-and-Requirements.md/2_PRD/*` | After ship: note unified right sidebar + TopBar changes |

### **Out of scope**

- Changing queue / endnotes / dictionary business logic or server APIs.
- TopBar spellcheck toggle or “Update Epub” behavior.
- New keyboard shortcuts for opening panels (unless you ask in a follow-up).


----------------------------------------------------------------------------------------------------


### **Wrap-up**

- **Shipped** in `696a8e1`: unified `3_App/src/components/RightSidebar/` (nav + panels), `rightSidebarPanel` state, TopBar controls removed, dictionary modal removed.
- **Follow-up polish** (same commit): spellcheck toggle moved into `DictionarySidebar`; app shell `bg-bg-secondary` with primary surfaces on TopBar, sidebars, and viewer **page** (shadowed `max-w-[600px]` column); section sidebar `bg-bg-primary`; right rail without border/shadow; `ViewerColumnTopSpacer` aligns left/right columns with the page under the Power Mode row.
- **PRD** (optional): [PRD 1.6 Spellcheck](../2_PRD/PRD_1.6_Spellcheck-and-Dictionary.md) still describes Dictionary/spellcheck on TopBar — update when convenient.
- **Memory**: `0_AI-Infra/memories/2026-12-01.md` (ticket 118).