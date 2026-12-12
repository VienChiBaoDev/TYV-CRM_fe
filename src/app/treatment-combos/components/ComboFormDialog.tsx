import { useEffect, useMemo } from "react"
import { useFieldArray, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery } from "@tanstack/react-query"
import { Plus, Trash2 } from "lucide-react"
import { z } from "zod"

import { ServiceCatalogCombobox } from "@/app/medical-records/components/Services/ServiceCatalogCombobox"
import { applyCatalogPricing } from "@/app/medical-records/utils/patient-service-pricing"
import { mapCatalogServiceFromApi } from "@/app/treatment-services/mappers/map-service-catalog"
import { catalogServicesQueryOptions } from "@/app/treatment-services/queries/treatment-service-query"
import {
  CATALOG_SERVICE_STATUS,
  SERVICE_ITEM_TYPE,
} from "@/app/treatment-services/types/treatment-service"
import { formatPrice } from "@/app/treatment-services/utils/format-price"
import { FormInput } from "@/components/FieldCustom/FormInput"
import { FormMoneyInput } from "@/components/FieldCustom/FormMoneyInput"
import { FormSelect } from "@/components/FieldCustom/FormSelect"
import { FormTextarea } from "@/components/FieldCustom/FormTextarea"
import { DialogCommon } from "@/components/UiCustom/DialogCommon"
import { Button } from "@/components/ui/button"
import { Form, FormField, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useSaveTreatmentComboMutation } from "../hooks/use-treatment-combo-mutations"
import type { TreatmentCombo } from "../types/treatment-combo"

const comboFormSchema = z.object({
  code: z.string().trim().min(1, "Vui lòng nhập mã combo"),
  name: z.string().trim().min(1, "Vui lòng nhập tên combo"),
  price: z.coerce.number().min(0, "Giá không được âm"),
  status: z.enum([
    CATALOG_SERVICE_STATUS.ACTIVE,
    CATALOG_SERVICE_STATUS.INACTIVE,
  ]),
  note: z.string(),
  items: z
    .array(
      z.object({
        catalogServiceId: z.string().min(1, "Chọn dịch vụ"),
        quantity: z.coerce.number().int().min(1, "Tối thiểu 1"),
      })
    )
    .min(1, "Combo phải có ít nhất 1 dịch vụ")
    .refine(
      (items) =>
        new Set(items.map((item) => item.catalogServiceId)).size ===
        items.length,
      "Dịch vụ trong combo bị trùng"
    ),
})

type ComboFormInput = z.input<typeof comboFormSchema>
type ComboFormValues = z.output<typeof comboFormSchema>

const EMPTY_ITEM = { catalogServiceId: "", quantity: 1 }

const DEFAULT_VALUES: ComboFormInput = {
  code: "",
  name: "",
  price: 0,
  status: CATALOG_SERVICE_STATUS.ACTIVE,
  note: "",
  items: [EMPTY_ITEM],
}

const STATUS_OPTIONS = [
  { value: CATALOG_SERVICE_STATUS.ACTIVE, label: "Hoạt động" },
  { value: CATALOG_SERVICE_STATUS.INACTIVE, label: "Ngừng" },
]

interface ComboFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  combo: TreatmentCombo | null
  /** Điền sẵn khi tạo combo mới (VD lưu các dịch vụ vừa chọn cho khách thành combo) */
  initialValues?: Pick<ComboFormInput, "price" | "items">
}

export function ComboFormDialog({
  open,
  onOpenChange,
  combo,
  initialValues,
}: ComboFormDialogProps) {
  const saveMutation = useSaveTreatmentComboMutation()
  const form = useForm<ComboFormInput, unknown, ComboFormValues>({
    resolver: zodResolver(comboFormSchema),
    defaultValues: DEFAULT_VALUES,
  })
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  })
  const items = useWatch({ control: form.control, name: "items" }) ?? []

  const { data: servicesApi = [] } = useQuery({
    ...catalogServicesQueryOptions({
      status: CATALOG_SERVICE_STATUS.ACTIVE,
      itemType: SERVICE_ITEM_TYPE.SERVICE,
    }),
    enabled: open,
  })
  const services = useMemo(
    () => servicesApi.map(mapCatalogServiceFromApi),
    [servicesApi]
  )
  const unitPriceById = useMemo(
    () =>
      new Map(
        services.map((service) => [
          service.id,
          applyCatalogPricing(service).unitPriceAfterVat,
        ])
      ),
    [services]
  )

  const listTotal = items.reduce(
    (sum, item) =>
      sum +
      (unitPriceById.get(item.catalogServiceId) ?? 0) *
        Number(item.quantity || 0),
    0
  )

  useEffect(() => {
    if (!open) return
    form.reset(
      combo
        ? {
            code: combo.code,
            name: combo.name,
            price: combo.price,
            status: combo.status,
            note: combo.note ?? "",
            items: combo.items.map((item) => ({
              catalogServiceId: item.catalogServiceId,
              quantity: item.quantity,
            })),
          }
        : { ...DEFAULT_VALUES, ...initialValues }
    )
  }, [open, combo, initialValues, form])

  const handleSave = form.handleSubmit((values) => {
    saveMutation.mutate(
      {
        id: combo?.id,
        payload: { ...values, note: values.note.trim() || undefined },
      },
      { onSuccess: () => onOpenChange(false) }
    )
  })

  return (
    <DialogCommon
      open={open}
      onOpenChange={onOpenChange}
      title={combo ? "Sửa combo điều trị" : "Thêm combo điều trị"}
      description="Chọn các dịch vụ lẻ và số buổi, sau đó đặt giá combo."
      onSubmit={handleSave}
      loading={saveMutation.isPending}
      submitText={combo ? "Lưu" : "Thêm mới"}
      contentClassName="max-h-[90vh] overflow-y-auto sm:max-w-[860px]"
    >
      <Form {...form}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormInput
            control={form.control}
            name="code"
            label="Mã combo"
            placeholder="VD: CB01"
            required
          />
          <FormInput
            control={form.control}
            name="name"
            label="Tên combo"
            placeholder="VD: Combo châm cứu 10 buổi"
            className="sm:col-span-2"
            required
          />
        </div>

        <div className="mt-4 space-y-2">
          <p className="text-sm font-medium">
            Dịch vụ trong combo<span className="text-red-500">*</span>
          </p>
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-start gap-2">
              <FormField
                control={form.control}
                name={`items.${index}.catalogServiceId`}
                render={({ field: itemField }) => (
                  <div className="min-w-0 flex-1">
                    <ServiceCatalogCombobox
                      services={services}
                      value={itemField.value}
                      onChange={itemField.onChange}
                    />
                    <FormMessage />
                  </div>
                )}
              />
              <FormField
                control={form.control}
                name={`items.${index}.quantity`}
                render={({ field: qtyField }) => (
                  <div className="w-24">
                    <Input
                      type="number"
                      min={1}
                      aria-label="Số buổi"
                      {...qtyField}
                      value={qtyField.value as number}
                    />
                    <FormMessage />
                  </div>
                )}
              />
              <span className="w-28 pt-2 text-right text-sm text-slate-600">
                {formatPrice(
                  (unitPriceById.get(items[index]?.catalogServiceId ?? "") ??
                    0) * Number(items[index]?.quantity || 0)
                )}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Xóa dịch vụ"
                className="mt-1 text-red-600"
                disabled={fields.length === 1}
                onClick={() => remove(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <p className="text-sm text-red-500">
            {form.formState.errors.items?.root?.message ??
              form.formState.errors.items?.message}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append(EMPTY_ITEM)}
          >
            <Plus className="h-4 w-4" />
            Thêm dịch vụ
          </Button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <p className="text-sm font-medium">Tổng giá lẻ</p>
            <p className="mt-2 text-sm text-slate-600">
              {formatPrice(listTotal)}
            </p>
          </div>
          <FormMoneyInput
            control={form.control}
            name="price"
            label="Giá combo"
            required
          />
          <FormSelect
            control={form.control}
            name="status"
            label="Trạng thái"
            options={STATUS_OPTIONS}
            required
          />
          <FormTextarea
            control={form.control}
            name="note"
            label="Ghi chú"
            className="sm:col-span-3"
          />
        </div>
      </Form>
    </DialogCommon>
  )
}
