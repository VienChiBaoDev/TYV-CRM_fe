import { PatientNameLink } from "./PatientNameLink"

/**
 * Ô "Khách" / "Bệnh nhân": tên (bấm mở hồ sơ) và mã bên dưới, mỗi dòng cắt bằng "…" khi dài và có `title` chứa chữ đầy đủ,
 * để dòng bảng giữ chiều cao cố định. Ô lấp đầy bề rộng của cột và chỉ cắt khi cột thật sự hẹp; trong bảng `table-fixed`
 * cột "Khách" lấy phần rộng lớn nhất nên màn rộng không bị cắt tên.
 */
export function PatientCell({
  patientId,
  fullName,
  patientCode,
}: {
  patientId: string
  fullName: string
  patientCode: string
}) {
  return (
    <div className="min-w-0">
      <p className="truncate" title={fullName}>
        <PatientNameLink patientId={patientId} fullName={fullName} />
      </p>
      <p className="truncate text-xs text-muted-foreground" title={patientCode}>
        {patientCode}
      </p>
    </div>
  )
}
