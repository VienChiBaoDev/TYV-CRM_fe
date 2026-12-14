import { Link } from "react-router-dom"

import { PERMISSIONS } from "@/constants/permissions"
import { urlPaths } from "@/constants/urlPaths"
import { useCan } from "@/lib/permissions"

/**
 * Tên khách, bấm để mở hồ sơ bệnh án của khách. Trang hồ sơ và API của nó cần `patients:read` (menu "Khách hàng" cũng chỉ hiện
 * với quyền này), nên người không có quyền chỉ thấy tên dạng chữ, không có link dẫn tới trang họ không xem được.
 */
export function PatientNameLink({
  patientId,
  fullName,
}: {
  patientId: string
  fullName: string
}) {
  const canOpen = useCan(PERMISSIONS.PATIENTS_READ)
  if (!canOpen) return <span className="font-medium">{fullName}</span>

  return (
    <Link
      to={urlPaths.medicalRecords(patientId)}
      className="font-medium hover:underline"
    >
      {fullName}
    </Link>
  )
}
