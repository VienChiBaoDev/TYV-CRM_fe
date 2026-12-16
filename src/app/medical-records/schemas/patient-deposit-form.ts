import { z } from "zod"

import {
  patientPaymentFormDefaultValues,
  patientPaymentFormSchema,
} from "@/app/medical-records/schemas/patient-payment-form"

export const patientDepositFormSchema = patientPaymentFormSchema.safeExtend({
  amount: z.number().min(1, "Vui lòng nhập số tiền"),
})

export type PatientDepositFormInput = z.input<typeof patientDepositFormSchema>
export type PatientDepositFormValues = z.output<typeof patientDepositFormSchema>

export const patientDepositFormDefaultValues: PatientDepositFormInput = {
  ...patientPaymentFormDefaultValues,
  amount: 0,
}
