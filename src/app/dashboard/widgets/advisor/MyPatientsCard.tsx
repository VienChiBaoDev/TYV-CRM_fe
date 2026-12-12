import { Search } from "lucide-react"
import { useState } from "react"

import { Input } from "@/components/ui/input"
import { SectionCard } from "../../components/ui/SectionCard"
import type { AdvisorMyPatientsData } from "../../types/dashboard"
import { filterPatients } from "./advisor-stats"
import { MyPatientsTable } from "./MyPatientsTable"

/**
 * "Khách tôi đang chăm sóc": toàn bộ khách đã tải, có ô tìm theo tên, mã khách, SĐT.
 * Tìm ngay trên các dòng đã tải (BE trả tối đa 100), không gọi lại API.
 */
export function MyPatientsCard({
  patients,
}: {
  patients: AdvisorMyPatientsData["patients"]
}) {
  const [query, setQuery] = useState("")
  const { items, total } = patients
  const rows = filterPatients(items, query)

  return (
    <SectionCard
      title={`Khách tôi đang chăm sóc (${total})`}
      description="Xếp theo việc cần làm trước: quá hạn tái khám, tới hạn hôm nay, rồi lịch hẹn gần nhất"
    >
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Chưa có khách nào được gán cho bạn.
        </p>
      ) : (
        <div className="space-y-3">
          <div className="relative max-w-sm">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm theo tên, mã khách, số điện thoại"
              aria-label="Tìm khách theo tên, mã khách hoặc số điện thoại"
              className="h-10 pl-9"
            />
          </div>
          {rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Không có khách nào khớp với "{query.trim()}".
            </p>
          ) : (
            <MyPatientsTable rows={rows} />
          )}
          {total > items.length ? (
            <p className="text-xs text-muted-foreground">
              Đang hiện {items.length}/{total} khách
            </p>
          ) : null}
        </div>
      )}
    </SectionCard>
  )
}
