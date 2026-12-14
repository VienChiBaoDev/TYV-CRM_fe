import { queryOptions } from "@tanstack/react-query"

import { fetchProcessingFees } from "../services/processing-fee-api"

export const processingFeeKeys = {
  all: ["processing-fees"] as const,
}

export function processingFeesQueryOptions() {
  return queryOptions({
    queryKey: processingFeeKeys.all,
    queryFn: fetchProcessingFees,
    staleTime: 60_000,
  })
}
