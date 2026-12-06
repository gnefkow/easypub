import { useEffect, useRef, useState } from 'react'
import { truncateMiddleFilename } from '../../utils/filename'

type MiddleTruncatedFilenameProps = {
  fullName: string
  className?: string
}

export default function MiddleTruncatedFilename({
  fullName,
  className,
}: MiddleTruncatedFilenameProps) {
  const containerRef = useRef<HTMLSpanElement>(null)
  const measureRef = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(fullName)

  useEffect(() => {
    const container = containerRef.current
    const measureEl = measureRef.current
    if (!container || !measureEl) return

    const fit = () => {
      const width = container.clientWidth
      if (width <= 0) {
        setDisplay(fullName)
        return
      }

      measureEl.textContent = fullName
      if (measureEl.scrollWidth <= width) {
        setDisplay(fullName)
        return
      }

      let low = 8
      let high = fullName.length
      let best = truncateMiddleFilename(fullName, low)

      while (low <= high) {
        const mid = Math.floor((low + high) / 2)
        const candidate = truncateMiddleFilename(fullName, mid)
        measureEl.textContent = candidate
        if (measureEl.scrollWidth <= width) {
          best = candidate
          low = mid + 1
        } else {
          high = mid - 1
        }
      }

      setDisplay(best)
    }

    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(container)
    return () => observer.disconnect()
  }, [fullName])

  return (
    <span
      ref={containerRef}
      className={className}
      title={fullName}
    >
      <span
        ref={measureRef}
        className="book-list-item__filename-measure"
        aria-hidden
      />
      {display}
    </span>
  )
}