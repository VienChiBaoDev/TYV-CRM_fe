interface SettingsSectionHeaderProps {
  title: string
  description: string
  action: React.ReactNode
}

export function SettingsSectionHeader({
  title,
  description,
  action,
}: SettingsSectionHeaderProps) {
  return (
    <div className="mb-4 flex items-start justify-between gap-4">
      <div>
        <h2 className="text-base font-semibold text-slate-800">{title}</h2>
        <p className="hidden max-w-xl text-sm text-muted-foreground md:block">
          {description}
        </p>
      </div>
      {action}
    </div>
  )
}
