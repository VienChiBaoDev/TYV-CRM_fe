/** Tham số bộ lọc doanh thu trên URL. Mọi xử lý bộ lọc nằm ở BE: FE giữ chuỗi thô và gửi nguyên. */
export const REVENUE_PARAM_KEYS = [
  "preset",
  "from",
  "to",
  "clinicId",
  "type",
  "paymentMethod",
  "bankAccountId",
  "processedById",
  "minAmount",
  "maxAmount",
  "search",
] as const

export type RevenueParamKey = (typeof REVENUE_PARAM_KEYS)[number]

/** Tham số giữ trên URL. Cơ sở không nằm ở đây: lấy từ ô chọn cơ sở chung của app. */
export const REVENUE_URL_PARAM_KEYS = REVENUE_PARAM_KEYS.filter(
  (key) => key !== "clinicId"
)

/** Chuỗi thô gửi nguyên cho BE: bộ lọc trên URL cộng `clinicId` của cơ sở đang chọn. */
export type RevenueParams = Partial<Record<RevenueParamKey, string>>

/** Số tiền lọc tối đa, khớp BE: một phiếu lớn nhất 9.999.999.999đ (cột Decimal(12, 2)). */
export const REVENUE_MAX_AMOUNT = 9_999_999_999

export type RevenueTabKey = "revenue" | "kpi"

export type PaymentMethodCode = "CASH" | "BANK_TRANSFER" | "CARD"

export interface RevenueDayPoint {
  date: string
  collected: number
  refunded: number
}

export interface RevenueSummary {
  /** `yyyy-MM-dd` BE đã áp dụng. */
  from: string
  to: string
  totalCollected: number
  totalRefunded: number
  netRevenue: number
  paymentCount: number
  refundCount: number
  byDay: RevenueDayPoint[]
  byMethod: { method: PaymentMethodCode; collected: number; refunded: number }[]
}

export interface RevenuePaymentRow {
  id: string
  voucherCode: string
  createdAt: string
  type: "collect" | "refund"
  patient: { id: string; patientCode: string; fullName: string; phone: string }
  clinic: { id: string; name: string }
  paymentMethod: PaymentMethodCode
  bankAccount: {
    bankName: string
    accountNumber: string
    accountHolder: string
  } | null
  processedBy: { id: string; fullName: string }
  services: string[]
  content: string | null
  /** Âm với phiếu hoàn. */
  totalAmount: number
}
