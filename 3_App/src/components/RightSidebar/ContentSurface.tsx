import type { MutableRefObject, RefObject } from 'react'
import type { Endnote, QueueItem } from '../../types/reader'
import DictionarySidebar from './DictionarySidebar'
import QueueSidebar from './QueueSidebar'
import EndnotesSidebar from './endnotesSidebar/EndnotesSidebar'
import type { RightSidebarPanel } from './types'

export type ContentSurfaceProps = {
  panel: RightSidebarPanel
  queueItems: QueueItem[]
  onRemoveQueueItem: (id: string) => void
  dictionaryWords: string[]
  onRemoveDictionaryWord: (word: string) => void
  spellcheckEnabled: boolean
  onToggleSpellcheck: () => void
  viewerLanguage: string
  onViewerLanguageChange: (language: string) => void
  scrollContainerRef: RefObject<HTMLDivElement | null>
  endnoteFocusScrollTargetRef: MutableRefObject<'viewer' | 'sidebar' | null>
  endnotes: Endnote[]
  focusedEndnoteUid: string | null
  editingEndnoteUid: string | null
  onRequestEditEndnote: (uid: string) => void
  onSidebarEndnoteNavigate: (uid: string) => void
  onCommitEndnote: (uid: string, text: string) => void
  onCancelEndnoteEdit: () => void
  onCreateEndnote: () => void
  onDeleteEndnote: (uid: string) => void
}

export default function ContentSurface({
  panel,
  queueItems,
  onRemoveQueueItem,
  dictionaryWords,
  onRemoveDictionaryWord,
  spellcheckEnabled,
  onToggleSpellcheck,
  viewerLanguage,
  onViewerLanguageChange,
  scrollContainerRef,
  endnoteFocusScrollTargetRef,
  endnotes,
  focusedEndnoteUid,
  editingEndnoteUid,
  onRequestEditEndnote,
  onSidebarEndnoteNavigate,
  onCommitEndnote,
  onCancelEndnoteEdit,
  onCreateEndnote,
  onDeleteEndnote,
}: ContentSurfaceProps) {
  return (
    <div
      className="flex h-full min-h-0 shrink-0 flex-col overflow-hidden border-r-2 border-border-tertiary"
      data-component="ContentSurface"
    >
      {panel === 'queue' && (
        <QueueSidebar items={queueItems} onRemove={onRemoveQueueItem} />
      )}
      {panel === 'endnotes' && (
        <EndnotesSidebar
          scrollContainerRef={scrollContainerRef}
          endnoteFocusScrollTargetRef={endnoteFocusScrollTargetRef}
          endnotes={endnotes}
          focusedEndnoteUid={focusedEndnoteUid}
          editingEndnoteUid={editingEndnoteUid}
          onRequestEdit={onRequestEditEndnote}
          onNavigateToViewer={onSidebarEndnoteNavigate}
          onCommit={onCommitEndnote}
          onCancel={onCancelEndnoteEdit}
          onCreate={onCreateEndnote}
          onDelete={onDeleteEndnote}
        />
      )}
      {panel === 'dictionary' && (
        <DictionarySidebar
          words={dictionaryWords}
          onRemove={onRemoveDictionaryWord}
          spellcheckEnabled={spellcheckEnabled}
          onToggleSpellcheck={onToggleSpellcheck}
          viewerLanguage={viewerLanguage}
          onViewerLanguageChange={onViewerLanguageChange}
        />
      )}
    </div>
  )
}