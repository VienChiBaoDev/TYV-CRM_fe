import API_PATHS from "@/constants/apiPaths"
import httpService from "@/services/httpService"

import type { HerbUsageMethod } from "@/app/medical-records/constants/herb-usage-method"

export interface ProcessingFee {
  usageMethod: HerbUsageMethod
  fee: number
}

export async function fetchProcessingFees(): Promise<ProcessingFee[]> {
  const { data } = await httpService.get<ProcessingFee[]>(
    API_PATHS.processingFees
  )
  return data
}

export async function updateProcessingFees(
  fees: ProcessingFee[]
): Promise<ProcessingFee[]> {
  const { data } = await httpService.put<ProcessingFee[]>(
    API_PATHS.processingFees,
    { fees }
  )
  return data
}
