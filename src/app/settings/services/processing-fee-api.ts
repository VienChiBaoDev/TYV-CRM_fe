import API_PATHS from "@/constants/apiPaths"
import httpService from "@/services/httpService"

export interface ProcessingFee {
  /** Mã cách dùng lưu trong đơn thuốc */
  usageMethod: string
  /** Tên hiển thị */
  name: string
  fee: number
  isActive: boolean
  sortOrder: number
}

export async function fetchProcessingFees(): Promise<ProcessingFee[]> {
  const { data } = await httpService.get<ProcessingFee[]>(
    API_PATHS.processingFees
  )
  return data
}

export async function createProcessingFee(payload: {
  name: string
  fee: number
}): Promise<ProcessingFee[]> {
  const { data } = await httpService.post<ProcessingFee[]>(
    API_PATHS.processingFees,
    payload
  )
  return data
}

export async function updateProcessingFee(
  usageMethod: string,
  payload: { name?: string; isActive?: boolean }
): Promise<ProcessingFee[]> {
  const { data } = await httpService.patch<ProcessingFee[]>(
    `${API_PATHS.processingFees}/${usageMethod}`,
    payload
  )
  return data
}

/** Lưu chi phí nhiều cách dùng cùng lúc. */
export async function updateProcessingFeeAmounts(
  fees: { usageMethod: string; fee: number }[]
): Promise<ProcessingFee[]> {
  const { data } = await httpService.put<ProcessingFee[]>(
    API_PATHS.processingFees,
    { fees }
  )
  return data
}

export async function deleteProcessingFee(
  usageMethod: string
): Promise<ProcessingFee[]> {
  const { data } = await httpService.delete<ProcessingFee[]>(
    `${API_PATHS.processingFees}/${usageMethod}`
  )
  return data
}
