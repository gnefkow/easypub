---
**Status**: In progress (2026-12-01) — **Steps 1–2 shipped**; Step 3 (Counterfoil tertiary token) and remaining TopBar visual items not started
**Commit**: `73155f84ef608f713bf72a30dda480650cabff06` (`73155f8`)
**Keywords**: ticket 119, EasyPub, save-before-home, SaveBeforeHomeModal, Modal, ProgressBox, TopBar, onEasyPubClick, navigateHomeAfterQueueRef, modal-card, modal-card__footer-actions, bodyFillsSpace, onOverlayClick, uiTypeface, text-h-3, sticky-footer
---

# **Overview**

Visual clean-up and navigation polish. This commit covers **Step 1** (EasyPub → home with queue guard) and **Step 2** (shared modal styling).


----------------------------------------------------------------------------------------------------
## **What shipped (2026-12-01)**

### **Step 1 — EasyPub → home + save modal**

- `TopBar`: clickable **EasyPub** when a book is open (`onEasyPubClick`); static label on home.
- `SaveBeforeHomeModal`: save / discard copy; uses shared `Modal` + sticky footer.
- `ReaderView`: queue-only guard; save runs `handleExecuteQueue` then `handleBackHome` on success (`navigateHomeAfterQueueRef`); dismiss via X / overlay leaves user on reader.
- `Modal`: optional `onOverlayClick` for backdrop dismiss.

### **Step 2 — Shared modal styling**

- Title: **`h3`** + `text-h-3`, `text-text-primary`, centered; symmetric horizontal inset when close is shown.
- Body: `text-body-1`, `text-text-secondary`, centered; **0.5rem** below title.
- Close: tertiary **md** icon button, absolutely positioned **0.5rem** from top-right (separate from title row).
- Card: **1.5rem** padding, **0.75rem** radius (`borderRadius.lg`); footer **fill** buttons with **0.5rem** gap (`modal-card__footer-actions`).
- Footer order convention: **primary → secondary → tertiary** (top to bottom). Save-before-home: primary **Save**, tertiary **Discard**. Progress complete: primary **Continue editing**, tertiary **Back Home**.
- Sticky footer: fixed footer width bleed (`-1.5rem` horizontal); `bodyFillsSpace` on `Modal` so short dialogs do not get a flex-grown empty body (ProgressBox sets it when complete).

### **TopBar (partial, same commit)**

- `index.css` `[data-component='TopBar']` + `.top-bar-inner` for height/padding/grid when Tailwind `h-20` is unreliable — **layout still being tuned** in viewer vs home.

### **Not in this commit**

- Step 3 (tertiary button token in Counterfoil kit)
- Book title dropdown removal, power mode in TopBar, more menu (ticket follow-ups)


----------------------------------------------------------------------------------------------------

Top Bar:

**Step 1:**
**Easy Pub brings us back to home --> Asks if you want to update epub first.**
WHEN the user clicks the "EasyPub" text in the top bar,
-> IF there are not unsaved changes in the queue, THEN the interface navigates back to the home page (book list).
-> IF there are unsaved changes, THEN a modal displays that says:
    Title: Save your changes?
    Text: Would you like to save {number of changes in the queue} changes to {book title} before returning to the home page?
    Primary Button: Save Changes
    Secondary Button: No, discard {number of changes} changes. 
    There is an X in the modal. Clicking the X or clickingo utside the modal closes the modal and returns the user to the page they were on before (NOT to the home page. )

**Implementation Plan**
--------------------------------------------------

### **Design choices**

| Topic | Decision |
|-------|----------|
| When the guard runs | Only when a book is open (`book` is set / `showHome === false`). On the home list, **EasyPub** is inert or visually unchanged (no modal, no navigation). |
| “Unsaved changes in the queue” | **`queueItems.length > 0`** per ticket copy (count and copy use queue only). **Open question for Nefko:** Today **Update Epub** also runs when there are endnotes with text but an empty queue (`canExecute` in `ReaderView`). Should endnotes block leaving without a modal, bump the count, or stay queue-only for v1? |
| Book title in modal | `workingFileTitles[selectedWorkingFile]` with fallback `selectedWorkingFile.replace(/\.epub$/i, '')` — same as TopBar center label today. |
| Modal shell | Reuse **`Modal`** (`3_App/src/components/Modal.tsx`) + **`Button`** from Counterfoil, matching **`ProgressBox`** (`stickyFooter`, footer row: secondary left / primary right on `sm+`). |
| Dismiss (X / outside) | Close modal only; user stays on the reader. **`Modal` today has X via `onClose` but no overlay click.** Add optional **`onOverlayClick`** (or `onDismiss`) on `Modal`: overlay `onClick` dismisses when target is the overlay; clicks on the card do not. Wire X and overlay to the same handler. |
| Save Changes | Start the existing **`handleExecuteQueue`** pipeline, then navigate home when the update **completes successfully** (see Step 3). |
| Discard | Call existing **`handleBackHome`** (destroys book, clears queue + endnotes state, returns to **`Home`**). No API write. |
| No pending changes | Call **`handleBackHome`** directly (same end state as discard, without a modal). |

### **Target files**

```text
3_App/src/components/Modal.tsx              # overlay dismiss (minimal shared change)
3_App/src/components/TopBar.tsx             # clickable EasyPub + callback prop
3_App/src/components/SaveBeforeHomeModal.tsx  # new: copy + footer actions (or inline in ReaderView if we want one fewer file — prefer small dedicated component)
3_App/src/views/ReaderView.tsx            # state, handlers, wire TopBar + modal + post-save home intent
```

### **Step 1.1: Make EasyPub clickable (`TopBar`)**

1. Add prop: `onEasyPubClick?: () => void` (only passed when editing a book).
2. Replace the static `<p>EasyPub</p>` with a **button** (or `button` styled like the current label): `text-xs uppercase tracking-wide text-slate-500`, hover/focus token-consistent (`hover:text-slate-700`, focus ring).
3. `onClick` → `onEasyPubClick`. If undefined (home), render non-interactive text as today.
4. `ReaderView` passes handler only when `!showHome`.

### **Step 1.2: `SaveBeforeHomeModal` (shared `Modal` pattern)**

1. New component props: `open`, `changeCount`, `bookTitle`, `onClose`, `onSave`, `onDiscard`.
2. **Title:** `Save your changes?`
3. **Body:** `Would you like to save {changeCount} changes to {bookTitle} before returning to the home page?` — pluralize “change(s)” when count is 1.
4. **Footer** (mirror `ProgressBox` complete state):

   - Primary: `Save Changes` → `onSave`
   - Secondary: `No, discard {changeCount} changes.` → `onDiscard`

5. `Modal`: `open`, `title`, `onClose={onClose}`, `stickyFooter={true}`, `onOverlayClick={onClose}`, footer with two `Button`s (`secondary` / `primary`, `size="lg"`).

### **Step 1.3: `ReaderView` orchestration**

1. State: `saveBeforeHomeOpen: boolean` (default `false`).
2. Optional ref/flag: `navigateHomeAfterQueueRef` (or `pendingHomeAfterSave`) — set `true` when user chooses **Save Changes** from this modal.
3. **`handleEasyPubClick`:**
   - If `showHome` → return.
   - If `queueItems.length === 0` → `handleBackHome()`.
   - Else → `setSaveBeforeHomeOpen(true)`.
4. **Dismiss modal:** `setSaveBeforeHomeOpen(false)` only.
5. **Discard:** close modal, then `handleBackHome()`.
6. **Save:** close modal, set `navigateHomeAfterSave = true`, call `handleExecuteQueue()` (reuse existing progress / `ProgressBox` UI).
7. **After queue completes:** In the existing success path where progress phase becomes `'complete'` (same place that today refreshes history / ends loading), if `navigateHomeAfterSave` → clear flag and call `handleBackHome()`. If execute **fails**, clear flag and **stay** on the reader (user can retry **Update Epub** or use EasyPub again).
8. Render `<SaveBeforeHomeModal … />` next to `<ProgressBox />` in the `ReaderView` fragment (sibling of `AppLayout`).

### **Step 1.4: Manual test plan**

1. Open a book, make **no** queue edits → click **EasyPub** → land on **Home** with no modal.
2. Queue one or more changes → **EasyPub** → modal copy, count, and title correct.
3. **X** and **overlay click** → modal closes, still on reader, queue intact.
4. **Discard** → home, queue cleared locally (re-open book → changes not applied).
5. **Save Changes** → progress modal runs → on success → home; reopen book → changes persisted (per normal queue execute).
6. Failed save (simulate API error if easy) → remain on reader, queue intact.
7. From **Home**, **EasyPub** does not navigate or open a modal.







--------------------------------------------------
**Step 2: Style Modals**
These style updates will happen to the modal component (so all modals will be updated).
- Title: H2. Color: text-primary color. uiTypeface
- Text: uiTypeface, paragraph size. text-secondary color. 
- Close button should be a tertiary button, size=m
- buttons should "Fill" the container (not extend past the edge or have a fixed width). 
- Buttons should have a space of .5rem between them.
- Corner radius: tailwind borderRadius.lg

--------------------------------------------------
**Step 3: Style the Tertiary Button**
Tertiary buttons should:
- Have the same size as our Primary and Secondary buttons (size options, text, icons, etc...)
- Have NO outline
- Transparent background. 
- Background is bg-hover when hovering. 
