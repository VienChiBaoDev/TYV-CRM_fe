import { SectionCard } from "../../components/ui/SectionCard"
import type { AdvisorMyPatientsData } from "../../types/dashboard"
import { remainingRatio } from "./advisor-stats"

/** "Gói dịch vụ đang chạy": mỗi gói một dòng gồm tên khách, số buổi còn lại, thanh tiến độ và tên dịch vụ. */
export function PackagesCard({
  packages,
  className,
}: {
  packages: AdvisorMyPatientsData["packages"]
  className?: string
}) {
  const { items, active } = packages

  return (
    <SectionCard title="Gói dịch vụ đang chạy" className={className}>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Không có gói dịch vụ nào đang chạy.
        </p>
      ) : (
        <div className="space-y-4">
          <ul className="space-y-4">
            {items.map((pkg, index) => (
              <li
                key={`${pkg.patientId}-${index}`}
                className="space-y-1.5 text-[13px]"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate font-medium">
                    {pkg.fullName}
                  </span>
                  <span className="shrink-0 text-muted-foreground tabular-nums">
                    còn {pkg.remainingSessions}/{pkg.totalSessions} buổi
                  </span>
                </div>
                <div
                  aria-hidden="true"
                  className="h-2 overflow-hidden rounded-full bg-muted"
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${remainingRatio(pkg.remainingSessions, pkg.totalSessions) * 100}%`,
                      background:
                        "color-mix(in oklch, var(--chart-1) 55%, var(--background))",
                    }}
                  />
                </div>
                <p className="truncate text-xs text-muted-foreground">
                  {pkg.serviceName}
                </p>
              </li>
            ))}
          </ul>
          {active > items.length ? (
            <p className="text-xs text-muted-foreground">
              Đang hiện {items.length}/{active} gói, còn ít buổi nhất trước
            </p>
          ) : null}
        </div>
      )}
    </SectionCard>
  )
}
