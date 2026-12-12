import { Fragment } from "react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { FixedList } from "../../components/ui/FixedList"
import { ListFooter } from "../../components/ui/ListFooter"
import {
  LIST_CELL_CLASS,
  LIST_HEAD_HEIGHT,
  LIST_ROW_CLASS,
} from "../../components/ui/list-layout"
import { StatusBadge } from "../../components/ui/StatusBadge"
import { usePagedRows } from "../../components/ui/use-paged-rows"
import type { AssistantCheckInItem } from "../../types/dashboard"
import { TABLE_HEAD_CLASS } from "../format"
import { CopyPhoneButton } from "../shared/CopyPhoneButton"
import { PatientCell } from "../shared/PatientCell"
import { PhoneLink } from "../shared/PhoneLink"
import {
  CHECK_IN_PAGE_SIZE,
  detailParts,
  emptyTabText,
  reasonTags,
} from "./assistant-stats"

/** Cột "Chi tiết": các phần ngăn bằng " · ", chỉ được xuống dòng ở chỗ ngăn (dấu "·" ở cuối dòng trên), không ngắt giữa một phần: tối đa hai dòng. */
function Detail({ item }: { item: AssistantCheckInItem }) {
  const parts = detailParts(item)
  if (parts.length === 0) return <>—</>

  return (
    <div>
      {parts.map((part, index) => (
        <Fragment key={part}>
          {index > 0 ? " " : null}
          <span className="whitespace-nowrap">
            {part}
            {index < parts.length - 1 ? " ·" : null}
          </span>
        </Fragment>
      ))}
    </div>
  )
}

/**
 * Khách cần hỏi thăm của một tab: 6 dòng cố định mỗi trang, nút chuyển trang ở đáy, kèm nút sao chép số điện thoại.
 * `total` là số khách đầy đủ của tab (BE chỉ trả tối đa `loadedCount` khách đầu cho mọi tab); ít dòng hơn `total`
 * thì đáy ghi thêm "đã tải a/b". `resetKey` là tab đang mở: đổi tab thì về trang 1.
 */
export function CheckInsTable({
  rows,
  total,
  loadedCount,
  emptyText,
  resetKey,
}: {
  rows: AssistantCheckInItem[]
  total: number
  loadedCount: number
  emptyText: string
  resetKey: string
}) {
  const paged = usePagedRows(rows, CHECK_IN_PAGE_SIZE, [resetKey])

  return (
    <FixedList
      rows={CHECK_IN_PAGE_SIZE}
      headHeight={LIST_HEAD_HEIGHT}
      minWidthClass="min-w-[560px]"
      empty={
        rows.length === 0
          ? emptyTabText(emptyText, total, loadedCount)
          : undefined
      }
      footer={
        <ListFooter
          paged={paged}
          capped={{ loaded: rows.length, total }}
          label="khách cần hỏi thăm"
        />
      }
    >
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className={TABLE_HEAD_CLASS}>Khách</TableHead>
            <TableHead className={cn(TABLE_HEAD_CLASS, "w-[108px]")}>
              Số điện thoại
            </TableHead>
            <TableHead className={cn(TABLE_HEAD_CLASS, "w-[132px]")}>
              Lý do
            </TableHead>
            <TableHead className={cn(TABLE_HEAD_CLASS, "w-[20%]")}>
              Chi tiết
            </TableHead>
            <TableHead className={cn(TABLE_HEAD_CLASS, "w-[116px]")}>
              <span className="sr-only">Sao chép số điện thoại</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paged.rows.map((item) => (
            <TableRow key={item.id} className={LIST_ROW_CLASS}>
              <TableCell className={LIST_CELL_CLASS}>
                <PatientCell
                  patientId={item.id}
                  fullName={item.fullName}
                  patientCode={item.patientCode}
                />
              </TableCell>
              <TableCell className={cn(LIST_CELL_CLASS, "tabular-nums")}>
                <PhoneLink phone={item.phone} />
              </TableCell>
              <TableCell className={LIST_CELL_CLASS}>
                {/* Hai lý do xếp dọc (2 × 22px + 2px) vẫn vừa trong dòng 56px. */}
                <div className="flex flex-col items-start gap-0.5">
                  {reasonTags(item).map((tag) => (
                    <StatusBadge
                      key={tag.label}
                      label={tag.label}
                      tone={tag.tone}
                    />
                  ))}
                </div>
              </TableCell>
              <TableCell
                className={cn(
                  LIST_CELL_CLASS,
                  "whitespace-normal text-muted-foreground tabular-nums"
                )}
              >
                <Detail item={item} />
              </TableCell>
              <TableCell className={cn(LIST_CELL_CLASS, "text-right")}>
                <CopyPhoneButton phone={item.phone} fullName={item.fullName} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </FixedList>
  )
}
