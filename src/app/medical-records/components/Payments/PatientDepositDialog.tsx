import { useEffect, useMemo } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery } from "@tanstack/react-query"
import { useForm, useWatch } from "react-hook-form"

import {
  patientDepositFormDefaultValues,
  patientDepositFormSchema,
  type PatientDepositFormInput,
  type PatientDepositFormValues,
} from "@/app/medical-records/schemas/patient-deposit-form"
import {
  PAYMENT_METHOD,
  PAYMENT_METHOD_OPTIONS,
} from "@/app/medical-records/schemas/patient-payment-form"
import { REVENUE_MAX_AMOUNT } from "@/app/revenue/types/revenue"
import { formatPrice } from "@/app/treatment-services/utils/format-price"
import { FormDatetime } from "@/components/FieldCustom/FormDatetime"
import { FormInput } from "@/components/FieldCustom/FormInput"
import { FormMoneyInput } from "@/components/FieldCustom/FormMoneyInput"
import { FormSelect } from "@/components/FieldCustom/FormSelect"
import { FormTextarea } from "@/components/FieldCustom/FormTextarea"
import { FormDialog } from "@/components/UiCustom/FormDialog"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import { toFormDatetimeValue } from "@/lib/date-vi"
import { bankAccountOptionsQueryOptions } from "@/queries/bank-account-query"
import { clinicOptionsQueryOptions } from "@/queries/clinic-query"
import { formatBankAccountLabel } from "@/services/bankAccountService"

interface PatientDepositDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Trả cọc lại cho khách thay vì nhận cọc. */
  isRefund: boolean
  depositBalance: number
  onSave: (values: PatientDepositFormValues) => void
  isSubmitting: boolean
}

export function PatientDepositDialog({
  open,
  onOpenChange,
  isRefund,
  depositBalance,
  onSave,
  isSubmitting,
}: PatientDepositDialogProps) {
  const { activeClinic } = useActiveClinic()
  const { data: clinicOptions = [] } = useQuery(clinicOptionsQueryOptions(open))
  const { data: bankAccounts = [] } = useQuery(
    bankAccountOptionsQueryOptions(open)
  )
  const branchOptions = useMemo(
    () =>
      clinicOptions.map((clinic) => ({
        value: clinic.name,
        label: clinic.name,
      })),
    [clinicOptions]
  )
  const bankAccountOptions = useMemo(
    () =>
      bankAccounts.map((account) => ({
        value: account.id,
        label: formatBankAccountLabel(account),
      })),
    [bankAccounts]
  )

  const form = useForm<
    PatientDepositFormInput,
    unknown,
    PatientDepositFormValues
  >({
    resolver: zodResolver(patientDepositFormSchema),
    defaultValues: patientDepositFormDefaultValues,
  })
  const paymentMethod = useWatch({
    control: form.control,
    name: "paymentMethod",
  })
  const isBankTransfer = paymentMethod === PAYMENT_METHOD.BANK_TRANSFER

  useEffect(() => {
    if (!open) return
    form.reset({
      ...patientDepositFormDefaultValues,
      createdAt: toFormDatetimeValue(new Date()),
      branch: activeClinic?.name ?? "",
    })
  }, [open, form, activeClinic?.name])

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isRefund ? "Trả tiền cọc" : "Nhận tiền cọc"}
      description={`Số dư cọc hiện tại: ${formatPrice(depositBalance)} đ`}
      contentClassName="max-h-[90vh]"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Đóng
          </Button>
          <Button
            type="button"
            disabled={isSubmitting}
            onClick={form.handleSubmit(onSave)}
          >
            {isSubmitting ? "Đang xử lý..." : "Lưu"}
          </Button>
        </>
      }
    >
      <Form {...form}>
        <div className="space-y-3">
          <FormMoneyInput
            control={form.control}
            name="amount"
            label={isRefund ? "Số tiền trả khách" : "Số tiền cọc"}
            max={isRefund ? depositBalance : REVENUE_MAX_AMOUNT}
            required
          />
          <FormSelect
            control={form.control}
            name="paymentMethod"
            label="Hình thức"
            options={PAYMENT_METHOD_OPTIONS}
          />
          <FormSelect
            control={form.control}
            name="bankAccountId"
            label={isRefund ? "Tài khoản chi tiền" : "Tài khoản nhận tiền"}
            placeholder={
              bankAccountOptions.length === 0
                ? "Chưa khai báo tài khoản ở mục Cài đặt"
                : "eg. chọn tài khoản"
            }
            options={bankAccountOptions}
            disabled={!isBankTransfer}
            required={isBankTransfer}
          />
          <FormInput
            control={form.control}
            name="bankCode"
            label="Mã giao dịch"
            placeholder="eg. mã giao dịch"
            disabled={paymentMethod === PAYMENT_METHOD.CASH}
          />
          <FormDatetime
            control={form.control}
            name="createdAt"
            label="Ngày tạo"
          />
          <FormSelect
            control={form.control}
            name="branch"
            label="Chi nhánh"
            options={branchOptions}
          />
          <FormTextarea
            control={form.control}
            name="content"
            label="Nội dung"
            placeholder={
              isRefund ? "Lý do trả cọc..." : "eg. cọc giữ gói điều trị..."
            }
            rows={3}
          />
        </div>
      </Form>
    </FormDialog>
  )
}
