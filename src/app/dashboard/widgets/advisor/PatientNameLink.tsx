import { Link } from "react-router-dom"

import { urlPaths } from "@/constants/urlPaths"

/** Tên khách, bấm để mở hồ sơ bệnh án của khách. */
export function PatientNameLink({
  patientId,
  fullName,
}: {
  patientId: string
  fullName: string
}) {
  return (
    <Link
      to={urlPaths.medicalRecords(patientId)}
      className="font-medium hover:underline"
    >
      {fullName}
    </Link>
  )
}
