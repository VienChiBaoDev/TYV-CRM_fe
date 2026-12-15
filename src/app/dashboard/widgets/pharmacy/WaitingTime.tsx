import { formatDistanceStrict } from "date-fns"
import { vi } from "date-fns/locale"

import { useNow } from "../../hooks/use-now"

/**
 * Thời gian phiếu đã chờ kể từ lúc báo ("12 phút", "1 giờ"), tự cập nhật mỗi phút. Đồng hồ nằm trong chính ô này chứ không
 * truyền qua `columns`: mỗi lần `columns` đổi tham chiếu, `flexRender` coi hàm `cell` mới là component mới và mount lại
 * mọi ô (mất tiêu điểm bàn phím và trạng thái đang gửi của nút thao tác), mà thời gian đổi mỗi phút.
 */
export function WaitingTime({ reportedAt }: { reportedAt: string }) {
  const now = useNow()
  return <>{formatDistanceStrict(new Date(reportedAt), now, { locale: vi })}</>
}
