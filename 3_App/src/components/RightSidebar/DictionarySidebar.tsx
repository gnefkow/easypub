import RightSidebarPanel from './RightSidebarPanel'
import { LANGUAGE_OPTIONS } from '../../utils/languages'

type DictionarySidebarProps = {
  words: string[]
  onRemove: (word: string) => void
  spellcheckEnabled: boolean
  onToggleSpellcheck: () => void
  viewerLanguage: string
  onViewerLanguageChange: (language: string) => void
}

export default function DictionarySidebar({
  words,
  onRemove,
  spellcheckEnabled,
  onToggleSpellcheck,
  viewerLanguage,
  onViewerLanguageChange,
}: DictionarySidebarProps) {
  return (
    <RightSidebarPanel
      title="Spellcheck & Dictionary"
      count={words.length}
      dataComponent="DictionarySidebar"
    >
      <section className="dictionary-sidebar-section" aria-labelledby="dictionary-spellcheck-heading">
        <div className="dictionary-sidebar-block py-4">
          <h4
            id="dictionary-spellcheck-heading"
            className="font-uiTypeface text-sm font-heavy text-text-primary"
          >
            Spellcheck
          </h4>
          <label className="dictionary-sidebar-spellcheck-toggle mt-1 flex cursor-pointer items-center gap-3">
            <span id="dictionary-spellcheck-help" className="min-w-0 flex-1 text-xs text-text-secondary">
              Enable spellcheck to see mispelled words
            </span>
            <input
              type="checkbox"
              checked={spellcheckEnabled}
              onChange={onToggleSpellcheck}
              className="h-4 w-4 shrink-0 accent-blue-500"
              aria-labelledby="dictionary-spellcheck-heading dictionary-spellcheck-help"
            />
          </label>
          {spellcheckEnabled ? (
            <div className="dictionary-sidebar-language mt-4">
              <p className="mb-2 text-xs text-text-secondary">
                Which language should spellcheck use?
              </p>
              <select
                className="dictionary-sidebar-language__select text-xs"
                value={viewerLanguage}
                onChange={(event) => onViewerLanguageChange(event.target.value)}
                aria-label="Spellcheck language"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>
      </section>

      <section
        className="dictionary-sidebar-section dictionary-sidebar-section--dictionary"
        aria-labelledby="dictionary-words-heading"
      >
        <div className="dictionary-sidebar-block py-4">
          <h4
            id="dictionary-words-heading"
            className="font-uiTypeface text-sm font-heavy text-text-primary"
          >
            Dictionary
          </h4>
          <p className="text-xs text-text-secondary">
            Add words to the dictionary to exempt them from spellcheck
          </p>
          {words.length > 0 ? (
            <ul className="dictionary-sidebar-list" role="list">
              {[...words]
                .sort((a, b) => a.localeCompare(b))
                .map((word) => (
                  <li key={word} className="dictionary-sidebar-list__item text-xs">
                    <span className="dictionary-sidebar-list__word">{word}</span>
                    <button
                      type="button"
                      onClick={() => onRemove(word)}
                      className="dictionary-sidebar-list__remove text-xs"
                    >
                      Remove
                    </button>
                  </li>
                ))}
            </ul>
          ) : null}
        </div>
      </section>
    </RightSidebarPanel>
  )
}