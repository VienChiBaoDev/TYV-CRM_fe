import { formDatetimeToApiIso } from "@/lib/date-vi"
import type { PatientPaymentFormValues } from "@/app/medical-records/schemas/patient-payment-form"
import type { PatientDepositFormValues } from "@/app/medical-records/schemas/patient-deposit-form"
import type { UnpaidPaymentItem } from "@/app/medical-records/interfaces/patient-unpaid-item"

export interface CreatePatientPaymentPayload {
  paymentMethod: string
  bankAccountId?: string
  bankCode?: string
  branch: string
  content?: string
  createdAt?: string
  items: {
    patientServiceRecordId: string
    amount: number
    discount?: number
    depositAmount?: number
  }[]
}

export function mapPatientPaymentFormToCreatePayload(
  values: PatientPaymentFormValues,
  selectedItems: {
    item: UnpaidPaymentItem
    collectAmount: number
    discountAmount: number
    depositAmount: number
  }[]
): CreatePatientPaymentPayload {
  return {
    paymentMethod: values.paymentMethod,
    bankAccountId: values.bankAccountId || undefined,
    bankCode: values.bankCode || undefined,
    branch: values.branch,
    content: values.content || undefined,
    createdAt: formDatetimeToApiIso(values.createdAt),
    items: selectedItems.map((entry) => ({
      patientServiceRecordId: entry.item.id,
      amount: entry.collectAmount,
      discount: entry.discountAmount || undefined,
      depositAmount: entry.depositAmount || undefined,
    })),
  }
}

export type CreatePatientDepositPayload = Omit<
  CreatePatientPaymentPayload,
  "items"
> & { amount: number }

export function mapPatientDepositFormToPayload(
  values: PatientDepositFormValues
): CreatePatientDepositPayload {
  return {
    amount: values.amount,
    paymentMethod: values.paymentMethod,
    bankAccountId: values.bankAccountId || undefined,
    bankCode: values.bankCode || undefined,
    branch: values.branch,
    content: values.content || undefined,
    createdAt: formDatetimeToApiIso(values.createdAt),
  }
}
