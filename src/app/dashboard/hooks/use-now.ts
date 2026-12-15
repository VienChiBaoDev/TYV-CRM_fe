import { useEffect, useState } from "react"

/** Thời điểm hiện tại, cập nhật mỗi `intervalMs` (mặc định 1 phút) để các nhãn thời gian không bị cũ. */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])

  return now
}
