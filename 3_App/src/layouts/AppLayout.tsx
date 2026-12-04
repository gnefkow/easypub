import { useEffect, useState, type ReactNode } from 'react'

type AppLayoutProps = {
  header: ReactNode
  leftSidebar: ReactNode | null
  rightSidebar: ReactNode | null
  children: ReactNode
  showComponents?: boolean
  /** Book loaded: three-column workspace with asymmetric padding. */
  layout?: 'home' | 'reader'
}

export default function AppLayout({
  header,
  leftSidebar,
  rightSidebar,
  children,
  showComponents = false,
  layout = 'home',
}: AppLayoutProps) {
  const [componentPath, setComponentPath] = useState('')

  useEffect(() => {
    if (!showComponents) {
      setComponentPath('')
      return
    }
    const handleMove = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      if (!target) {
        setComponentPath('')
        return
      }
      const names: string[] = []
      let node: HTMLElement | null = target
      while (node) {
        const name = node.getAttribute('data-component')
        if (name) {
          names.push(name)
        }
        node = node.parentElement
      }
      const unique = Array.from(new Set(names)).reverse()
      setComponentPath(unique.join(' > '))
    }
    window.addEventListener('mousemove', handleMove)
    return () => window.removeEventListener('mousemove', handleMove)
  }, [showComponents])

  return (
    <div className="min-h-screen bg-bg-secondary text-slate-900 font-uiTypeface">
      {header}
      <main
        className={
          layout === 'reader'
            ? 'mx-auto flex h-[calc(100vh-80px)] max-w-7xl min-h-0 overflow-visible'
            : 'mx-auto flex h-[calc(100vh-80px)] max-w-7xl gap-6 px-6 py-6'
        }
      >
        {layout === 'reader' ? (
          <div
            className="reader-workspace flex h-full min-h-0 w-full gap-6"
            data-component="ReaderWorkspace"
          >
            <div
              className="reader-workspace__column reader-workspace__column--left shrink-0"
              data-reader-column="section"
            >
              {leftSidebar}
            </div>
            <div
              className="reader-workspace__column reader-workspace__column--viewer flex min-h-0 flex-1 flex-col"
              data-reader-column="viewer"
            >
              {children}
            </div>
            <div
              className="reader-workspace__column reader-workspace__column--right shrink-0"
              data-reader-column="right"
            >
              {rightSidebar}
            </div>
          </div>
        ) : (
          <>
            {leftSidebar}
            <div className="flex-1 h-full">{children}</div>
            {rightSidebar}
          </>
        )}
      </main>
      {showComponents && componentPath && (
        <div className="fixed bottom-4 right-4 z-50 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-lg">
          {componentPath}
        </div>
      )}
    </div>
  )
}
