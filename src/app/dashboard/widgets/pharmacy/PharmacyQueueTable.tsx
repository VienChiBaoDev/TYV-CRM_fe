import { useMemo } from "react"

import { CompactDataTable } from "@/components/data-table/compact-data-table"
import { PERMISSIONS } from "@/constants/permissions"
import { urlPaths } from "@/constants/urlPaths"
import { useCan } from "@/lib/permissions"
import { FixedList } from "../../components/ui/FixedList"
import { ListFooter } from "../../components/ui/ListFooter"
import {
  LIST_HEAD_HEIGHT,
  LIST_ROW_CLASS,
  LIST_ROW_HEIGHT,
  LIST_TABLE_CLASSES,
} from "../../components/ui/list-layout"
import { SectionCard } from "../../components/ui/SectionCard"
import { usePagedRows } from "../../components/ui/use-paged-rows"
import type { ClinicPharmacyData } from "../../types/dashboard"
import { createPharmacyQueueColumns } from "./pharmacy-queue-table-columns"

/** Số dòng của "Phiếu cần xử lý" (spec dashboard 5.8). */
const QUEUE_PAGE_SIZE = 6

/**
 * Dòng của "Phiếu cần xử lý": có nút thao tác thì cao 72px (nhãn trạng thái xếp trên nút 36px trong cùng một ô,
 * để bảng vừa thẻ ở 1280px); không có nút thì 56px như các bảng khác.
 */
const QUEUE_ROW_HEIGHT_WITH_ACTION = 72
const QUEUE_ROW_CLASS_WITH_ACTION = "h-[72px]"

/**
 * "Phiếu cần xử lý": hàng chờ của cơ sở, báo sớm nhất trước. 6 dòng đầu, đáy có link "Xem tất cả →" sang trang Phiếu đóng gói
 * thuốc (trang riêng đã có nên không chuyển trang ở đây), kèm "đã tải a/b" khi BE cắt danh sách.
 * Nút thao tác chỉ hiện khi có `pharmacy:fulfill`; nó nằm dưới nhãn trạng thái trong cùng một ô (dòng cao 72px, không có nút thì 56px).
 */
export function PharmacyQueueTable({
  queue,
}: {
  queue: ClinicPharmacyData["queue"]
}) {
  const canFulfill = useCan(PERMISSIONS.PHARMACY_FULFILL)
  const { items, total } = queue
  const paged = usePagedRows(items, QUEUE_PAGE_SIZE)
  // Chỉ phụ thuộc `canFulfill`: `columns` đổi tham chiếu thì mọi ô mount lại, nên đồng hồ cột "Chờ" nằm trong `WaitingTime`.
  const columns = useMemo(
    () => createPharmacyQueueColumns({ canFulfill }),
    [canFulfill]
  )

  return (
    <SectionCard title="Phiếu cần xử lý" description="Báo sớm nhất trước">
      <FixedList
        rows={QUEUE_PAGE_SIZE}
        rowHeight={canFulfill ? QUEUE_ROW_HEIGHT_WITH_ACTION : LIST_ROW_HEIGHT}
        headHeight={LIST_HEAD_HEIGHT}
        minWidthClass="min-w-[540px]"
        empty={
          items.length === 0
            ? "Không có phiếu thuốc nào đang chờ xử lý."
            : undefined
        }
        footer={
          <ListFooter
            paged={paged}
            capped={{ loaded: items.length, total }}
            linkTo={urlPaths.pharmacyOrders}
            label="phiếu cần xử lý"
          />
        }
      >
        <CompactDataTable
          {...LIST_TABLE_CLASSES}
          rowClassName={
            canFulfill ? QUEUE_ROW_CLASS_WITH_ACTION : LIST_ROW_CLASS
          }
          columns={columns}
          data={items}
          getRowId={(order) => order.id}
          pagination={paged.pagination}
        />
      </FixedList>
    </SectionCard>
  )
}
