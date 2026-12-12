import { FixedList } from "../../components/ui/FixedList"
import { ListFooter } from "../../components/ui/ListFooter"
import { SectionCard } from "../../components/ui/SectionCard"
import { usePagedRows } from "../../components/ui/use-paged-rows"
import type { AdvisorMyPatientsData } from "../../types/dashboard"
import { PatientNameLink } from "../shared/PatientNameLink"
import {
  ADVISOR_PAGE_SIZE,
  PACKAGE_ROW_HEIGHT,
  remainingRatio,
} from "./advisor-stats"

/**
 * "Gói dịch vụ đang chạy": 6 gói mỗi trang, nút chuyển trang ở đáy. Mỗi gói một dòng cố định gồm tên khách (bấm mở hồ sơ),
 * số buổi còn lại, thanh tiến độ và tên dịch vụ.
 */
export function PackagesCard({
  packages,
  className,
}: {
  packages: AdvisorMyPatientsData["packages"]
  className?: string
}) {
  const { items, active } = packages
  const paged = usePagedRows(items, ADVISOR_PAGE_SIZE)

  return (
    <SectionCard
      title="Gói dịch vụ đang chạy"
      description="Còn ít buổi nhất trước"
      className={className}
    >
      <FixedList
        rows={ADVISOR_PAGE_SIZE}
        rowHeight={PACKAGE_ROW_HEIGHT}
        empty={
          items.length === 0 ? "Không có gói dịch vụ nào đang chạy." : undefined
        }
        footer={
          <ListFooter
            paged={paged}
            capped={{ loaded: items.length, total: active }}
            label="gói dịch vụ đang chạy"
          />
        }
      >
        <ul>
          {paged.rows.map((pkg, index) => (
            <li
              key={`${pkg.patientId}-${pkg.serviceName}-${index}`}
              className="flex flex-col justify-center gap-1 text-[13px]"
              style={{ height: PACKAGE_ROW_HEIGHT }}
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate" title={pkg.fullName}>
                  <PatientNameLink
                    patientId={pkg.patientId}
                    fullName={pkg.fullName}
                  />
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
              <p
                className="truncate text-xs text-muted-foreground"
                title={pkg.serviceName}
              >
                {pkg.serviceName}
              </p>
            </li>
          ))}
        </ul>
      </FixedList>
    </SectionCard>
  )
}
