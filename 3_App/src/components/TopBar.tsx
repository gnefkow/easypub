import { ChevronDown } from 'lucide-react'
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
  workingFiles: string[]
  workingFileTitles: Record<string, string>
  selectedWorkingFile: string
  onWorkingFileSelect: (filename: string) => void
  viewerLanguage: string
  onViewerLanguageChange: (language: string) => void
  onExecuteQueue: () => void
  canExecute: boolean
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
  workingFiles,
  workingFileTitles,
  selectedWorkingFile,
  onWorkingFileSelect,
  viewerLanguage,
  onViewerLanguageChange,
  onExecuteQueue,
  canExecute,
}: TopBarProps) {
  const fileLabel = selectedWorkingFile
    ? workingFileTitles[selectedWorkingFile] ||
      selectedWorkingFile.replace(/\.epub$/i, '')
    : 'Select working file…'
  return (
    <header className="bg-bg-primary" data-component="TopBar">
      <div className="top-bar-inner">
        <div>
          {onEasyPubClick ? (
            <button
              type="button"
              onClick={onEasyPubClick}
              className="text-xs uppercase tracking-wide text-slate-500 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
            >
              EasyPub
            </button>
          ) : (
            <p className="text-xs uppercase tracking-wide text-slate-500">
              EasyPub
            </p>
          )}
        </div>
        <div className="flex justify-center">
          <Dropdown
            variant="text"
            label={fileLabel}
            showIconRight
            iconRight={<ChevronDown />}
            items={workingFiles.map((file) => ({
              id: file,
              label: workingFileTitles[file] || file.replace(/\.epub$/i, ''),
              onSelect: () => onWorkingFileSelect(file),
            }))}
          />
        </div>
        <div className="flex items-center justify-end gap-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="text-slate-500">Language</span>
            <select
              value={viewerLanguage}
              onChange={(event) => onViewerLanguageChange(event.target.value)}
              className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600"
              aria-label="Hyphenation language"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <Button variant="primary" onClick={onExecuteQueue} disabled={!canExecute}>
            Update Epub
          </Button>
          <Dropdown
            variant="button"
            showText={false}
            showIconRight
            iconRight={<ChevronDown />}
            items={[
              {
                id: 'history',
                label: 'File History',
                onSelect: onShowHistory,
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
