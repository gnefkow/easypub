type DictionarySidebarProps = {
  words: string[]
  onRemove: (word: string) => void
  spellcheckEnabled: boolean
  onToggleSpellcheck: () => void
}

export default function DictionarySidebar({
  words,
  onRemove,
  spellcheckEnabled,
  onToggleSpellcheck,
}: DictionarySidebarProps) {
  return (
    <div
      className="h-full w-72 shrink-0 overflow-y-auto overflow-x-hidden border-0 bg-bg-primary p-4 font-uiTypeface"
      style={{ maxWidth: '18rem' }}
      data-component="DictionarySidebar"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Dictionary
        </h2>
        <span className="text-xs text-slate-400">{words.length}</span>
      </div>
      <label className="mb-4 flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-600">
        <input
          type="checkbox"
          checked={spellcheckEnabled}
          onChange={onToggleSpellcheck}
          className="accent-blue-500"
        />
        <span className="text-slate-600">Spellcheck</span>
      </label>
      {words.length === 0 ? (
        <p className="text-xs text-slate-400">
          No words added yet. Click a highlighted word in the viewer to add it.
        </p>
      ) : (
        <ul className="space-y-1">
          {[...words]
            .sort((a, b) => a.localeCompare(b))
            .map((word) => (
              <li
                key={word}
                className="flex items-center justify-between rounded px-2 py-1 text-sm text-slate-700 hover:bg-slate-50"
              >
                <span>{word}</span>
                <button
                  type="button"
                  onClick={() => onRemove(word)}
                  className="text-xs text-slate-400 hover:text-red-500"
                >
                  Remove
                </button>
              </li>
            ))}
        </ul>
      )}
    </div>
  )
}