type RightSidebarPanelEmptyProps = {
  title: string
  description?: string
}

export default function RightSidebarPanelEmpty({
  title,
  description,
}: RightSidebarPanelEmptyProps) {
  return (
    <div className="right-sidebar-panel-empty" data-component="RightSidebarPanelEmpty">
      <p className="right-sidebar-panel-empty__title text-sm font-heavy text-text-primary">
        {title}
      </p>
      {description ? (
        <p className="right-sidebar-panel-empty__description text-xs text-text-secondary">
          {description}
        </p>
      ) : null}
    </div>
  )
}