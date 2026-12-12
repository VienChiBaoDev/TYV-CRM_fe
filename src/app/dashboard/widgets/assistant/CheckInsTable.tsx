import { Fragment } from "react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ExpandableRows } from "../../components/ui/ExpandableRows"
import { StatusBadge } from "../../components/ui/StatusBadge"
import type { AssistantCheckInItem } from "../../types/dashboard"
import { TABLE_CELL_CLASS, TABLE_HEAD_CLASS } from "../format"
import { CopyPhoneButton } from "../shared/CopyPhoneButton"
import { PatientNameLink } from "../shared/PatientNameLink"
import { PhoneLink } from "../shared/PhoneLink"
import { detailParts, reasonTags } from "./assistant-stats"

/** Cột "Chi tiết": các phần ngăn bằng " · ", chỉ được xuống dòng ở chỗ ngăn, không ngắt giữa một phần. */
function Detail({ item }: { item: AssistantCheckInItem }) {
  const parts = detailParts(item)
  if (parts.length === 0) return <>—</>

  return (
    <div className="min-w-36">
      {parts.map((part, index) => (
        <Fragment key={part}>
          {index > 0 ? " · " : null}
          <span className="whitespace-nowrap">{part}</span>
        </Fragment>
      ))}
    </div>
  )
}

/**
 * Khách cần hỏi thăm của một tab, kèm nút sao chép số điện thoại. `total` là số khách đầy đủ của tab (BE chỉ trả tối đa 50 dòng):
 * ít dòng hơn `total` thì ghi "Đang hiện n/total khách".
 */
export function CheckInsTable({
  rows,
  total,
  emptyText,
}: {
  rows: AssistantCheckInItem[]
  total: number
  emptyText: string
}) {
  if (total === 0 && rows.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyText}</p>
  }

  return (
    <div className="space-y-3">
      {rows.length > 0 ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className={TABLE_HEAD_CLASS}>Khách</TableHead>
              <TableHead className={TABLE_HEAD_CLASS}>Số điện thoại</TableHead>
              <TableHead className={TABLE_HEAD_CLASS}>Lý do</TableHead>
              <TableHead className={TABLE_HEAD_CLASS}>Chi tiết</TableHead>
              <TableHead className={TABLE_HEAD_CLASS}>
                <span className="sr-only">Sao chép số điện thoại</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <ExpandableRows
              rows={rows}
              wrapToggle={(toggle) => (
                <TableRow>
                  <TableCell colSpan={5} className={TABLE_CELL_CLASS}>
                    {toggle}
                  </TableCell>
                </TableRow>
              )}
              render={(item) => (
                <TableRow>
                  <TableCell
                    className={`${TABLE_CELL_CLASS} whitespace-normal`}
                  >
                    <div className="min-w-36">
                      <p>
                        <PatientNameLink
                          patientId={item.id}
                          fullName={item.fullName}
                        />
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.patientCode}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className={`${TABLE_CELL_CLASS} tabular-nums`}>
                    <PhoneLink phone={item.phone} />
                  </TableCell>
                  <TableCell className={TABLE_CELL_CLASS}>
                    <div className="flex flex-wrap gap-1.5">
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
                    className={`${TABLE_CELL_CLASS} whitespace-normal text-muted-foreground tabular-nums`}
                  >
                    <Detail item={item} />
                  </TableCell>
                  <TableCell className={`${TABLE_CELL_CLASS} text-right`}>
                    <CopyPhoneButton
                      phone={item.phone}
                      fullName={item.fullName}
                    />
                  </TableCell>
                </TableRow>
              )}
            />
          </TableBody>
        </Table>
      ) : null}
      {total > rows.length ? (
        <p className="text-xs text-muted-foreground">
          Đang hiện {rows.length}/{total} khách
        </p>
      ) : null}
    </div>
  )
}
