import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"

import { MedicineCatalogCombobox } from "@/app/medical-records/components/MedicineCatalogCombobox"
import type { MedicineKind } from "@/app/medicines/data/medicine-kinds"
import { FormDate } from "@/components/FieldCustom/FormDate"
import { FormInput } from "@/components/FieldCustom/FormInput"
import { FormSelect } from "@/components/FieldCustom/FormSelect"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { useStaffPickerOptions } from "@/hooks/use-staff-picker-options"
import { toIsoDate } from "@/lib/date-vi"
import { useAuthStore } from "@/stores/auth-store"
import { useCreateStockLotMutation } from "../hooks/use-inventory-mutations"
import {
  stockInFormSchema,
  type StockInFormInput,
  type StockInFormValues,
} from "../schemas/inventory-form"

const INSPECTION_OPTIONS = [
  { value: "PASSED", label: "Đạt" },
  { value: "FAILED", label: "Không đạt" },
]

function buildDefaultValues(performedById: string): StockInFormInput {
  return {
    receivedAt: toIsoDate(new Date()),
    medicine: null,
    quantity: "",
    lotNumber: "",
    manufacturedAt: "",
    expiresAt: "",
    supplier: "",
    origin: "",
    invoiceNumber: "",
    inspection: "PASSED",
    performedById,
  }
}

/** Đặt key theo cơ sở + phân loại để đổi là form làm lại từ đầu */
export function StockInForm({
  clinicId,
  kind,
}: {
  clinicId: string
  kind?: MedicineKind
}) {
  const currentUserId = useAuthStore((state) => state.user?.id) ?? ""
  const { staffOptions } = useStaffPickerOptions()
  const mutation = useCreateStockLotMutation()
  const form = useForm<StockInFormInput, unknown, StockInFormValues>({
    resolver: zodResolver(stockInFormSchema),
    defaultValues: buildDefaultValues(currentUserId),
  })
  const medicine = useWatch({ control: form.control, name: "medicine" })

  const handleSubmit = form.handleSubmit((values) => {
    if (!values.medicine) return
    mutation.mutate(
      {
        clinicId,
        medicineId: values.medicine.id,
        lotNumber: values.lotNumber,
        quantity: values.quantity,
        receivedAt: values.receivedAt,
        manufacturedAt: values.manufacturedAt,
        expiresAt: values.expiresAt,
        supplier: values.supplier || undefined,
        origin: values.origin || undefined,
        invoiceNumber: values.invoiceNumber || undefined,
        passedInspection: values.inspection === "PASSED",
        performedById: values.performedById,
      },
      { onSuccess: () => form.reset(buildDefaultValues(currentUserId)) }
    )
  })

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={handleSubmit}
        className="rounded-lg border border-slate-200 bg-white p-4"
      >
        <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <FormDate
            control={form.control}
            name="receivedAt"
            label="Ngày nhập"
            required
          />
          <FormField
            control={form.control}
            name="medicine"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Tên<span className="text-red-500">*</span>
                </FormLabel>
                <MedicineCatalogCombobox
                  selectedMedicine={field.value}
                  placeholder="Gõ tên để tìm..."
                  filters={{ kind }}
                  onChange={(id) => {
                    if (!id) field.onChange(null)
                  }}
                  onSelectMedicine={field.onChange}
                />
                <FormMessage />
              </FormItem>
            )}
          />
          <FormInput
            control={form.control}
            name="quantity"
            type="number"
            label={medicine ? `Số lượng (${medicine.unit})` : "Số lượng"}
            required
          />
          <FormInput
            control={form.control}
            name="lotNumber"
            label="Số lô"
            required
          />
          <FormDate
            control={form.control}
            name="manufacturedAt"
            label="NSX"
            required
          />
          <FormDate
            control={form.control}
            name="expiresAt"
            label="HSD"
            required
          />
          <FormInput
            control={form.control}
            name="supplier"
            label="Nhà cung cấp"
          />
          <FormInput control={form.control} name="origin" label="Xuất xứ" />
          <FormInput
            control={form.control}
            name="invoiceNumber"
            label="Số hoá đơn"
          />
          <FormSelect
            control={form.control}
            name="inspection"
            label="Kiểm nghiệm"
            options={INSPECTION_OPTIONS}
            required
          />
          <FormSelect
            control={form.control}
            name="performedById"
            label="Người thực hiện"
            placeholder="Chọn nhân sự"
            options={staffOptions.map((staff) => ({
              value: staff.id,
              label: staff.fullName,
            }))}
            required
          />
          <Button
            type="submit"
            disabled={mutation.isPending}
            className="sm:mt-5.5"
          >
            Nhập kho
          </Button>
        </div>
      </form>
    </Form>
  )
}
