import { useState } from 'react'
import { Menu } from 'lucide-react'
import { Button } from 'counterfoil-starter-kit'
import SectionListItem from './SectionListItem'

type SectionMeta = {
  index: number
  href: string
  title: string
  loading?: boolean
}

type SectionSidebarProps = {
  sections: SectionMeta[]
  displayedSections: Record<number, boolean>
  currentSectionIndex: number | null
  onToggle: (index: number) => void
  onGoTo: (index: number) => void
  onRename: (href: string, nextTitle: string) => void
  loading?: boolean
}

const COLLAPSED_WIDTH_CLASS = 'w-11'

export default function SectionSidebar({
  sections,
  displayedSections,
  currentSectionIndex,
  onToggle,
  onGoTo,
  onRename,
  loading = false,
}: SectionSidebarProps) {
  const [isOpen, setIsOpen] = useState(true)

  if (!isOpen) {
    return (
      <div
        className={`flex h-full min-h-0 ${COLLAPSED_WIDTH_CLASS} shrink-0 flex-col`}
        data-component="SectionSidebar"
      >
        <div className="reader-card-elevated flex min-h-0 flex-1 flex-col">
          <div className="reader-card-shell flex min-h-0 flex-1 flex-col">
            <div className="flex min-h-0 flex-1 flex-col items-center pt-4">
              <Button
                variant="tertiary"
                size="lg"
                icon={<Menu size={18} />}
                aria-label="Open sections"
                onClick={() => setIsOpen(true)}
              />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0 w-[360px] max-w-full shrink-0 flex-col">
      <div className="reader-card-elevated flex min-h-0 min-w-0 flex-1 flex-col">
        <div
          className="reader-card-shell flex min-h-0 flex-1 flex-col"
          data-component="SectionSidebar"
        >
          <div className="reader-card-shell__scroll p-4 font-uiTypeface">
            <div className="mb-2">
              <Button
                variant="tertiary"
                size="lg"
                icon={<Menu size={18} />}
                iconPosition="left"
                onClick={() => setIsOpen(false)}
              >
                Sections
              </Button>
            </div>
            <div className="space-y-2 text-sm text-slate-700">
              {loading && !sections.length && (
                <>
                  {Array.from({ length: 6 }).map((_, index) => (
                    <div
                      key={`skeleton-${index}`}
                      className="h-14 rounded-md border border-dashed border-slate-200 bg-slate-100"
                    />
                  ))}
                </>
              )}
              {!loading && !sections.length && (
                <div className="rounded-md border border-dashed border-slate-200 p-3 text-xs text-slate-400">
                  No sections loaded yet.
                </div>
              )}
              {sections.map((section) =>
                section.loading ? (
                  <div
                    key={`loading-${section.index}`}
                    className="h-14 rounded-md border border-dashed border-slate-200 bg-slate-100"
                  />
                ) : (
                  <SectionListItem
                    key={section.index}
                    title={section.title}
                    href={section.href}
                    isDisplayed={!!displayedSections[section.index]}
                    isCurrent={currentSectionIndex === section.index}
                    onToggle={() => onToggle(section.index)}
                    onGoTo={() => onGoTo(section.index)}
                    onRename={onRename}
                  />
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}