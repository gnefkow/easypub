---
**Status**: Shipped (2026-12-01)
**Commit**: `aef4f15751f272013034a20a1ab31b665666f4f6` (`aef4f15`)
**Keywords**: ticket 120, TopBar, TopBar More Menu, BookList, ListItem, EasyPub, book title, h5, hyphenation language, flyout submenu, Dropdown, body margin, 120rem, viewerLanguage, Update Epub, Ellipsis
---

# **Overview**

TopBar and home layout visual cleanup: navigation chrome, More Menu, custom book list, shared horizontal constraints with TopBar.


----------------------------------------------------------------------------------------------------
## **What shipped (2026-12-01)**

### **Step 1 — EasyPub (home control)**

- Counterfoil **tertiary** `Button` when a book is open; static label on home.
- **`index.css`**: **0.5rem** L/R padding on `.top-bar-easypub` button and label (overrides Counterfoil `px-*`).

### **Step 2 — Book title (viewer center)**

- Removed working-file **Dropdown** from TopBar.
- Viewer: centered **`h5`** (`text-h-5`, `font-heavy`) — title from `workingFileTitles` or filename.
- Home: center column empty.

### **Step 3 — Language → TopBar More Menu**

- Removed inline Language `<select>` from TopBar.
- **TopBar More Menu** (`Dropdown`, comment in `TopBar.tsx`): **Language: {label}** row with **flyout submenu** (`Dropdown` submenu support).
- **`triggerAriaLabel`**: `"TopBar More Menu"`.
- **`Dropdown`**: click-outside + Escape to close; optional `buttonVariant`, `submenu`, `selectedSubmenuId`.

### **Step 4 — Upper right**

- **Update Epub**: primary button **only in viewer** (`onEasyPubClick` set).
- More Menu: **tertiary** icon-only trigger, **Ellipsis** (not chevron).
- **0.5rem** gap between Update Epub and More Menu (`.top-bar-actions`).

### **Step 5 — Horizontal layout + home list**

- **TopBar** `.top-bar-inner`: **`max-width: 120rem`**, **`padding-inline: 1.5rem`**; **`padding-block: 0.5rem`** on header; removed **`min-height`** on header and inner (shorter bar).
- **`BookList/`** component folder: `BookList.tsx`, **`ListItem.tsx`**, `types.ts` — replaces Counterfoil **Table** on home.
- **BookList**: same **120rem** / **1.5rem** horizontal band as TopBar; intro **0.5rem** L/R padding.
- **ListItem**: custom row (four columns in CSS grid); **bg-primary** / **bg-primary-hover**; **1rem × 0.5rem** padding.
- **`body { margin: 0 }`** in `index.css` — fixes default **8px** UA margin (top bar looked padded on top).

### **Files (main)**

| Area | Path |
|------|------|
| TopBar | `3_App/src/components/TopBar.tsx` |
| More Menu / flyout | `3_App/src/components/Dropdown.tsx` |
| Home shell | `3_App/src/views/Home.tsx` |
| Book list | `3_App/src/components/BookList/*` |
| Layout CSS | `3_App/src/index.css` |
| Wiring | `3_App/src/views/ReaderView.tsx` (`bookTitle`, unchanged language state) |

### **Follow-ups (not in this commit)**

- **`AppLayout`** `main` still **`py-6`** + **`max-w-7xl`** — home list double-insets vs full-bleed TopBar; **`h-[calc(100vh-80px)]`** may be stale after shorter TopBar.
- Align **main** max-width to **120rem** with TopBar / BookList if desired.


----------------------------------------------------------------------------------------------------
## **Original ticket steps**

**Step 1: EasyPub (Home Button)**
Make it a tertiary button with only 2px R/L padding. → *Shipped as 0.5rem L/R (tuned in session).*

**Step 2: Select Working File / Book Title**
- ON the home page: remove this, we don't need it. 
- ON the viewer: Remove this button. Replace it with just the book title. (if we have it) or the file name (if we don't have the book title.) The title should be h5.

**Step 3: Move "Language" into the TopBar More Menu**
- In the topbar button, make a comment that this is called the "TopBar More Menu"
- Add "Language: {Currently selected language}" as a list item in that menu
- WHEN the user clicks the language dropdown item, THEN a FLyout menu displays with the list of languages. 
- WHEN a user clicks a new language, THEN it switches to that language. 
- (THe language no longer displays in the topbar, it is now only in the More Menu)

**Step 4: Upper Right buttons in the TopBar**
- The "Update Epub" button does not display when the user is on the home screen. 
- The Topbar More Menu is a tertiary button. It has ellpses dots, not the chevron anymore. 

**Step 5: R/L margins on top bar and home page**
→ *Shipped: 120rem max + 1.5rem inline on TopBar inner and BookList; custom ListItem list.*