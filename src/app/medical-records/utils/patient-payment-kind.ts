import type { PatientPayment } from "@/app/medical-records/interfaces/patient-payment"
import { formatPrice } from "@/app/treatment-services/utils/format-price"

export type PatientPaymentKind =
  | "payment"
  | "refund"
  | "deposit"
  | "deposit_refund"

export function getPatientPaymentKind(
  payment: Pick<PatientPayment, "totalAmount" | "voucherCode">
): PatientPaymentKind {
  if (payment.voucherCode.startsWith("PCTYV")) return "deposit"
  if (payment.voucherCode.startsWith("HCTYV")) return "deposit_refund"
  if (payment.totalAmount < 0) return "refund"
  if (payment.voucherCode.startsWith("HTTYV")) return "refund"
  return "payment"
}

export function isRefundPayment(payment: PatientPayment): boolean {
  const kind = getPatientPaymentKind(payment)
  return kind === "refund" || kind === "deposit_refund"
}

export function formatSignedPrice(amount: number): string {
  const abs = Math.abs(amount)
  const formatted = formatPrice(abs)
  if (amount < 0) return `−${formatted} đ`
  if (amount > 0) return `+${formatted} đ`
  return `${formatted} đ`
}

const PAYMENT_KIND_LABEL: Record<PatientPaymentKind, string> = {
  payment: "Thu tiền",
  refund: "Hoàn tiền",
  deposit: "Nhận cọc",
  deposit_refund: "Trả cọc",
}

export function getPaymentKindLabel(kind: PatientPaymentKind): string {
  return PAYMENT_KIND_LABEL[kind]
}
