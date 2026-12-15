import { Fragment } from "react"

import type { AssistantCheckInItem } from "../../types/dashboard"
import { detailParts } from "./assistant-stats"

/** Cột "Chi tiết": các phần ngăn bằng " · ", chỉ được xuống dòng ở chỗ ngăn (dấu "·" ở cuối dòng trên), không ngắt giữa một phần: tối đa hai dòng. */
export function CheckInDetail({ item }: { item: AssistantCheckInItem }) {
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
