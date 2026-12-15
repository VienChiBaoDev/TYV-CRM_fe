import type { ReactNode } from "react"

import { PatientNameLink } from "./PatientNameLink"

/**
 * Ô "Khách" / "Bệnh nhân": tên (bấm mở hồ sơ khi có quyền `patients:read`, xem `PatientNameLink`) và mã bên dưới, mỗi dòng cắt bằng "…" khi dài và có `title` chứa chữ đầy đủ,
 * để dòng bảng giữ chiều cao cố định. Ô lấp đầy bề rộng của cột và chỉ cắt khi cột thật sự hẹp; trong bảng `table-fixed`
 * cột "Khách" lấy phần rộng lớn nhất nên màn rộng không bị cắt tên.
 * `detail` (tuỳ chọn) nối vào cùng dòng với mã, sau mã; nó tự lo việc cắt chữ (ví dụ `flex-1 min-w-0` rồi `truncate`),
 * còn mã luôn hiện đủ.
 */
export function PatientCell({
  patientId,
  fullName,
  patientCode,
  detail,
}: {
  patientId: string
  fullName: string
  patientCode: string
  detail?: ReactNode
}) {
  return (
    <div className="min-w-0">
      <p className="truncate" title={fullName}>
        <PatientNameLink patientId={patientId} fullName={fullName} />
      </p>
      {detail ? (
        <div className="flex min-w-0 items-baseline gap-1 text-xs text-muted-foreground">
          <span className="shrink-0" title={patientCode}>
            {patientCode}
          </span>
          {detail}
        </div>
      ) : (
        <p
          className="truncate text-xs text-muted-foreground"
          title={patientCode}
        >
          {patientCode}
        </p>
      )}
    </div>
  )
}
