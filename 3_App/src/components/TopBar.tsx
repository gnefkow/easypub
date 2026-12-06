import { Ellipsis } from 'lucide-react'
import { Button } from 'counterfoil-starter-kit'
import Dropdown from './Dropdown'
import { LANGUAGE_OPTIONS } from '../utils/languages'

type TopBarProps = {
  onEasyPubClick?: () => void
  isUploading: boolean
  onImport: () => void
  onUndo: () => void
  canUndo: boolean
  showDebug: boolean
  onToggleDebug: () => void
  showComponents: boolean
  onToggleComponents: () => void
  onShowHistory: () => void
  onShowProgressBox: () => void
  /** Viewer only: EPUB title or filename fallback (ticket 120). */
  bookTitle?: string
  viewerLanguage: string
  onViewerLanguageChange: (language: string) => void
  onExecuteQueue: () => void
  canExecute: boolean
  onExport?: () => void
  powerMode?: boolean
  onTogglePowerMode?: () => void
  /** Home file list vs loaded book (ticket 121). */
  layout?: 'home' | 'reader'
}

export default function TopBar({
  onEasyPubClick,
  isUploading,
  onImport,
  onUndo,
  canUndo,
  showDebug,
  onToggleDebug,
  showComponents,
  onToggleComponents,
  onShowHistory,
  onShowProgressBox,
  bookTitle,
  viewerLanguage,
  onViewerLanguageChange,
  onExecuteQueue,
  canExecute,
  onExport,
  powerMode = false,
  onTogglePowerMode,
  layout = 'home',
}: TopBarProps) {
  const selectedLanguageLabel =
    LANGUAGE_OPTIONS.find((opt) => opt.value === viewerLanguage)?.label ??
    viewerLanguage

  return (
    <header data-component="TopBar" data-top-bar-layout={layout}>
      <div className="top-bar-inner">
        <div className="top-bar-easypub">
          {onEasyPubClick ? (
            <Button variant="tertiary" size="md" onClick={onEasyPubClick}>
              EasyPub
            </Button>
          ) : (
            <span className="top-bar-easypub__label text-button-md text-[var(--button-tertiary-text)]">
              EasyPub
            </span>
          )}
        </div>
        <div className="top-bar-center flex min-w-0 justify-center">
          {bookTitle ? (
            <h5
              className="top-bar-book-title font-uiTypeface text-h-5 font-heavy text-text-primary"
              title={bookTitle}
            >
              {bookTitle}
            </h5>
          ) : null}
        </div>
        <div className="top-bar-actions flex items-center justify-end">
          {onEasyPubClick && onTogglePowerMode ? (
            <label className="top-bar-power-mode flex items-center gap-2 text-xs text-slate-600 select-none">
              <span>Power Mode</span>
              <input
                type="checkbox"
                checked={powerMode}
                onChange={onTogglePowerMode}
                className="h-4 w-4"
                style={{ accentColor: 'var(--fg-primary)' }}
                aria-label="Toggle Power Mode"
              />
            </label>
          ) : null}
          {onEasyPubClick ? (
            <>
              <Button variant="primary" onClick={onExecuteQueue} disabled={!canExecute}>
                Save
              </Button>
              {onExport ? (
                <Button variant="secondary" onClick={onExport}>
                  Export
                </Button>
              ) : null}
            </>
          ) : null}
          {/* TopBar More Menu */}
          <Dropdown
            variant="button"
            buttonVariant="tertiary"
            showText={false}
            showIconLeft
            iconLeft={<Ellipsis />}
            triggerAriaLabel="TopBar More Menu"
            items={[
              {
                id: 'history',
                label: 'File History',
                onSelect: onShowHistory,
              },
              {
                id: 'language',
                label: `Language: ${selectedLanguageLabel}`,
                selectedSubmenuId: viewerLanguage,
                submenu: LANGUAGE_OPTIONS.map((opt) => ({
                  id: opt.value,
                  label: opt.label,
                  onSelect: () => onViewerLanguageChange(opt.value),
                })),
              },
              {
                id: 'components',
                label: showComponents ? 'Hide Components' : 'Show Components',
                onSelect: onToggleComponents,
              },
              {
                id: 'import',
                label: isUploading ? 'Importing…' : 'Import Epub',
                onSelect: onImport,
              },
              {
                id: 'undo',
                label: 'Undo',
                onSelect: onUndo,
                disabled: !canUndo,
              },
              {
                id: 'debug',
                label: showDebug ? 'Hide Debug' : 'Show Debug',
                onSelect: onToggleDebug,
              },
              {
                id: 'progress',
                label: 'Show ProgressBox',
                onSelect: onShowProgressBox,
              },
            ]}
          />
        </div>
      </div>
    </header>
  )
}
