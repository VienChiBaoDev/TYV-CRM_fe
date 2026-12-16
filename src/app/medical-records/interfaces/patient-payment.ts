export interface PatientPaymentDetail {
  amount: number
  discount: number
  /** Phần của amount đi qua tiền cọc (âm khi hoàn vào cọc). */
  depositAmount: number
  serviceCode: string
  serviceName: string
}

export interface PatientPayment {
  id: string
  voucherCode: string
  voucherDate: string
  processedBy: { initials: string }
  paymentMethod: string
  /** Tài khoản đã nhận tiền — null khi thu bằng tiền mặt hoặc quẹt thẻ. */
  bankAccount: {
    id: string | null
    bankName: string
    accountHolder: string
    accountNumber: string
    label: string
  } | null
  /** Tiền thật ra/vào quỹ, không gồm phần trả bằng cọc. */
  totalAmount: number
  /** Thay đổi số dư cọc của khách. */
  depositDelta: number
  details: PatientPaymentDetail[]
}

export interface PatientPaymentSummary {
  servicesTotal: number
  productsTotal: number
  depositTotal: number
}
