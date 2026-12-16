import API_PATHS from "@/constants/apiPaths"
import httpService from "@/services/httpService"

export interface ExamSlipApiResponse {
  readonly id: string
  readonly visitId: string
  readonly formData: Record<string, unknown>
  readonly updatedByName: string | null
  readonly createdAt: string
  readonly updatedAt: string
}

/** Phiếu khám bệnh đã lưu của lần khám, hoặc null nếu chưa lưu lần nào. */
export async function fetchExamSlip(
  patientId: string,
  visitId: string
): Promise<ExamSlipApiResponse | null> {
  const { data } = await httpService.get<ExamSlipApiResponse | null>(
    API_PATHS.patientVisits.examSlip(patientId, visitId)
  )
  return data
}

/** Tạo mới hoặc cập nhật phiếu khám bệnh của lần khám. */
export async function saveExamSlip(
  patientId: string,
  visitId: string,
  formData: Record<string, unknown>
): Promise<ExamSlipApiResponse> {
  const { data } = await httpService.put<ExamSlipApiResponse>(
    API_PATHS.patientVisits.examSlip(patientId, visitId),
    { formData }
  )
  return data
}
