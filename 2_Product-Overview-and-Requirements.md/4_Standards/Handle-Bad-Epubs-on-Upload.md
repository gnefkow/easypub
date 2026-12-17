# **Handle Bad EPUBs on Upload**

Working log of **invalid or low-quality EPUB packages** that EasyPub accepts on import but fails to read well (or fails silently). Use this when drafting tickets; it is not a spec for shipped behavior yet.

**Scope:** Problems discovered at **upload / open in the reader**, before editing or export. Related export/packaging gaps live in [Standard-Ebooks-Gap-Analysis.md](./Standard-Ebooks-Gap-Analysis.md).

**How to extend this doc:** Add a new numbered case under **Issue log** with a real file path, symptoms, root cause, and candidate product responses. Link tickets here when they exist.


----------------------------------------------------------------------------------------------------


## **EasyPub behavior today (baseline)**

| Step | What happens |
|------|----------------|
| **Upload** | Server stores the EPUB bytes as-is (`POST /api/working-files`). No OPF/spine validation. |
| **Open** | Client loads the zip via epubjs, builds `sectionMeta` from the **full spine**, sets `displayedSections` to **spine index 0**, then `loadSection(0, …)` renders that spine item into blocks. |
| **Block IDs** | `POST …/ensure-block-ids` walks spine `itemref`s; entries whose `idref` has **no manifest `href`** are skipped (no server error). |
| **Failure mode** | If spine index 0 cannot be rendered, the reader often shows an **empty white card** (no blocks in `sections`) with little or no in-app explanation. Errors may appear only in the browser console. |

**Implication:** A single broken **first** spine item is enough to make the book look “dead” even when later spine items contain the real text.


----------------------------------------------------------------------------------------------------


## **Issue log**


### **Case 001 — Dangling `cover` spine `itemref` (Internet Archive OCR)**

| Field | Detail |
|-------|--------|
| **Example file** | [`99_Misc/rivalryofuniteds0000ripp_q8e8.epub`](../../99_Misc/rivalryofuniteds0000ripp_q8e8.epub) |
| **User symptom** | After import, reader is a **blank white screen**. Other EPUBs in the library work. |
| **Discovered** | 2026-12-16 (investigation in chat with Johannes) |
| **Tickets** | None yet |

#### **What is wrong in the package**

1. **Spine references a missing manifest item (primary)**  
   In `EPUB/content.opf`, the spine begins with:

   ```xml
   <itemref idref="cover"/>
   ```

   There is **no** `<item id="cover" …>` in `<manifest>`. EPUB requires every `itemref @idref` to resolve to a manifest item. A working book (e.g. test corpus “Do Artifacts Have Politics”) pairs `itemref` with a real `href`.

2. **Why EasyPub goes blank**  
   - epubjs still creates a spine entry at **index 0** but **without a `href`**.  
   - `section.render()` for index 0 fails to load content.  
   - EasyPub always opens **index 0** first; `sections` stays empty → empty viewer.

3. **Secondary quality issues (not the white screen, but painful in EasyPub)**  
   - **~362 spine items** (one HTML file per scanned “page”) → slow “preload all section titles” loop.  
   - **`nav.xhtml`** present but TOC `<ol>` is **empty**.  
   - **No `dc:title`** in metadata (UUID identifier only; title falls back to filename/slug).  
   - Content files use manifest media-type **`text/html`** (acceptable to epubjs; not the blocker).  
   - `notice.html` documents IA **hocr-to-epub** / OCR limitations.

#### **Manual repair (user / ops, no app change)**

| Fix | Action |
|-----|--------|
| **Remove bad spine entry** | Delete `<itemref idref="cover"/>` so the spine starts at a real item (`nav`, `chapter_0`, etc.). |
| **Add missing manifest item** | Add e.g. `<item id="cover" href="page_0.html" media-type="text/html"/>` (or a cover image) so `cover` resolves. |
| **Calibre** | Re-import or convert; often repairs spine/manifest mismatches. |

Real body text begins after the broken cover entry (e.g. `notice.html`, `page_*.html`), but EasyPub never reaches it until index 0 is valid or the app skips failed spine items.

#### **Candidate product responses (for future tickets)**

Not committed scope — options to discuss when ticketing:

1. **Validate on upload (lightweight)** — Parse OPF after store; warn or block when any `itemref` lacks a manifest `href`, or when spine is empty.  
2. **Resilient first paint** — On open, if index 0 fails, advance to the next linear spine item that loads (mirror epubjs `spine.get()` with no target).  
3. **Visible errors** — Replace silent blank viewer with a clear message (e.g. “First spine item `cover` is missing from the manifest”) and a link to docs / support.  
4. **Performance guardrails** — For very large spines (e.g. 300+), defer or cap title preloading so OCR page-books stay usable.


----------------------------------------------------------------------------------------------------


## **Patterns to watch for**

Use these as tags when adding cases:

| Pattern | Typical source | EasyPub risk |
|---------|----------------|--------------|
| **Dangling `idref`** | Bad converters, hand-edited OPF, incomplete IA exports | First section load fails → blank reader |
| **Empty / stub nav** | Automated OCR pipelines | Sidebar TOC unhelpful; still may read if spine is OK |
| **Page-per-file spine** | PDF/OCR splits | Huge section count; slow UI, merge workflow needed |
| **`text/html` vs `application/xhtml+xml`** | ebook-lib, older tools | Usually OK in epubjs; server block-id pass still runs |
| **Missing Dublin Core title** | Minimal metadata | Cosmetic in library list; not usually a load failure |


----------------------------------------------------------------------------------------------------


## **Related code (for implementers)**

| Area | Location |
|------|----------|
| Upload (no validation) | `3_App/server/routes/working-files.js` — `POST /` |
| Open + first section index 0 | `3_App/src/views/ReaderView.tsx` — `loadWorkingFile`, `loadSection` |
| Spine block-id pass (skips bad `idref`) | `3_App/server/lib/html-blocks.js` — `mapSpineContentHtml` |
| OPF parse helpers | `3_App/server/lib/opf.js` |