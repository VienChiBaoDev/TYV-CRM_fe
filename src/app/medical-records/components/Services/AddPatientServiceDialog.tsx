import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery } from "@tanstack/react-query"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useForm, useWatch } from "react-hook-form"

import type { PatientService } from "@/app/medical-records/interfaces/patient-service"
import { mapPatientServiceToFormInput } from "@/app/medical-records/mappers/map-patient-service-request"
import {
  PATIENT_SERVICE_MODE,
  patientServiceFormDefaultValues,
  patientServiceFormSchema,
  type PatientServiceFormInput,
  type PatientServiceFormValues,
} from "@/app/medical-records/schemas/patient-service-form"
import {
  applyCatalogPricing,
  calculatePatientServiceTotal,
  formatExpiryDateFromDays,
  recalculateFromVatPercent,
} from "@/app/medical-records/utils/patient-service-pricing"
import { ComboFormDialog } from "@/app/treatment-combos/components/ComboFormDialog"
import { treatmentComboListQueryOptions } from "@/app/treatment-combos/queries/treatment-combo-query"
import { getComboListTotal } from "@/app/treatment-combos/types/treatment-combo"
import { ServicePriceField } from "@/app/treatment-services/components/ServicePriceField"
import type {
  CatalogServiceApi,
  ServiceGroupApi,
} from "@/app/treatment-services/interfaces/treatment-services.interfaces"
import {
  mapCatalogServiceFromApi,
  mapServiceGroupFromApi,
} from "@/app/treatment-services/mappers/map-service-catalog"
import {
  catalogServicesQueryOptions,
  serviceGroupQueryOptions,
} from "@/app/treatment-services/queries/treatment-service-query"
import {
  CATALOG_SERVICE_STATUS,
  SERVICE_ITEM_TYPE,
  type ServiceGroup,
  type TreatmentService,
} from "@/app/treatment-services/types/treatment-service"
import { formatPrice } from "@/app/treatment-services/utils/format-price"
import { FormDate } from "@/components/FieldCustom/FormDate"
import { FormInput } from "@/components/FieldCustom/FormInput"
import { MultiSelect } from "@/components/FieldCustom/MultiSelect"
import { FormSelect } from "@/components/FieldCustom/FormSelect"
import { FormTextarea } from "@/components/FieldCustom/FormTextarea"
import { DialogCommon } from "@/components/UiCustom/DialogCommon"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import { useStaffPickerOptions } from "@/hooks/use-staff-picker-options"
import { cn } from "@/lib/utils"
import { ServiceCatalogCombobox } from "./ServiceCatalogCombobox"

interface AddPatientServiceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Thêm mới dịch vụ lẻ có thể gửi nhiều dòng; combo / sửa luôn là 1 dòng */
  onSave: (items: PatientServiceFormValues[]) => void
  isSubmitting?: boolean
  editingService?: PatientService | null
  /** Điền sẵn danh sách dịch vụ lẻ (chốt từ chỉ định của bác sĩ) */
  initialItems?: { catalogServiceId: string; quantity: number; note?: string }[]
}

export function AddPatientServiceDialog({
  open,
  onOpenChange,
  onSave,
  isSubmitting = false,
  editingService = null,
  initialItems,
}: AddPatientServiceDialogProps) {
  const isEditMode = editingService != null
  const form = useForm<
    PatientServiceFormInput,
    unknown,
    PatientServiceFormValues
  >({
    resolver: zodResolver(patientServiceFormSchema),
    defaultValues: patientServiceFormDefaultValues,
  })

  const serviceMode = useWatch({ control: form.control, name: "serviceMode" })
  const groupId = useWatch({ control: form.control, name: "groupId" })
  const serviceId = useWatch({ control: form.control, name: "serviceId" })
  const comboId = useWatch({ control: form.control, name: "comboId" })
  const unitPrice = useWatch({ control: form.control, name: "unitPrice" }) ?? 0
  const vatPercent =
    useWatch({ control: form.control, name: "vatPercent" }) ?? 0
  const quantity = useWatch({ control: form.control, name: "quantity" }) ?? 1
  const discount = useWatch({ control: form.control, name: "discount" }) ?? 0
  const unitPriceAfterVat =
    useWatch({ control: form.control, name: "unitPriceAfterVat" }) ?? 0
  const vatAmount = useWatch({ control: form.control, name: "vatAmount" }) ?? 0
  const previousGroupIdRef = useRef<string | null>(null)
  // Các dịch vụ đã chọn xong, chờ lưu cùng dịch vụ đang nhập
  const [pendingItems, setPendingItems] = useState<
    { values: PatientServiceFormValues; name: string }[]
  >([])
  // Mở lại dialog thì bắt đầu danh sách mới
  const [wasOpen, setWasOpen] = useState(open)
  const [prefilledFrom, setPrefilledFrom] = useState<typeof initialItems>()
  if (open !== wasOpen) {
    setWasOpen(open)
    setPrefilledFrom(undefined)
    if (open) setPendingItems([])
  }

  const { data: prefillServicesApi } = useQuery({
    ...catalogServicesQueryOptions({
      status: CATALOG_SERVICE_STATUS.ACTIVE,
      itemType: SERVICE_ITEM_TYPE.SERVICE,
    }),
    enabled: open && !!initialItems?.length,
  })
  // Dịch vụ ngừng hoạt động thì bỏ qua, cố vấn chọn dịch vụ khác
  if (open && initialItems?.length && prefillServicesApi && prefilledFrom !== initialItems) {
    setPrefilledFrom(initialItems)
    setPendingItems(
      initialItems.flatMap((item) => {
        const api = prefillServicesApi.find((s) => s.id === item.catalogServiceId)
        if (!api) return []
        const service = mapCatalogServiceFromApi(api)
        const pricing = applyCatalogPricing(service)
        const values: PatientServiceFormValues = {
          ...patientServiceFormDefaultValues,
          comboItems: [],
          serviceMode: PATIENT_SERVICE_MODE.SERVICE,
          groupId: service.groupId,
          serviceId: service.id,
          unitPrice: pricing.unitPrice,
          vatPercent: pricing.vatPercent,
          vatAmount: pricing.vatAmount,
          unitPriceAfterVat: pricing.unitPriceAfterVat,
          quantity: item.quantity,
          discount: 0,
          treatmentCount: item.quantity,
          expiryDate: formatExpiryDateFromDays(pricing.expiryDays),
          note: item.note || pricing.note,
        }
        return [{ values, name: service.name }]
      })
    )
  }
  // Khác null: đang mở form lưu các dịch vụ đã chọn thành combo
  const [comboDraft, setComboDraft] = useState<{
    price: number
    items: { catalogServiceId: string; quantity: number }[]
  } | null>(null)
  const skipNextGroupChangeRef = useRef(false)

  const { data: groupsApi = [] as ServiceGroupApi[] } = useQuery({
    ...serviceGroupQueryOptions(),
    enabled: open,
  })

  const {
    data: servicesApi = [] as CatalogServiceApi[],
    isLoading: isServicesLoading,
  } = useQuery({
    ...catalogServicesQueryOptions({
      groupId: groupId || undefined,
      status: CATALOG_SERVICE_STATUS.ACTIVE,
      itemType:
        serviceMode === PATIENT_SERVICE_MODE.COMBO
          ? undefined
          : SERVICE_ITEM_TYPE.SERVICE,
    }),
    enabled: open && !!groupId && serviceMode === PATIENT_SERVICE_MODE.SERVICE,
  })

  const { data: combos = [] } = useQuery({
    ...treatmentComboListQueryOptions(),
    enabled: open && serviceMode === PATIENT_SERVICE_MODE.COMBO,
  })
  const activeCombos = useMemo(
    () =>
      combos.filter((combo) => combo.status === CATALOG_SERVICE_STATUS.ACTIVE),
    [combos]
  )
  const selectedCombo = activeCombos.find((combo) => combo.id === comboId)
  const comboItems =
    useWatch({ control: form.control, name: "comboItems" }) ?? []
  const comboQuantity = (catalogServiceId: string, fallback: number) =>
    Number(
      comboItems.find((item) => item.catalogServiceId === catalogServiceId)
        ?.quantity ?? fallback
    ) || 0
  // Giữ giá combo theo buổi: cùng tỷ lệ ưu đãi với combo gốc (BE chia tới từng dòng)
  const comboPricing = (() => {
    if (!selectedCombo) return null
    const comboListTotal = getComboListTotal(selectedCombo.items)
    const ratio =
      comboListTotal > 0 ? Math.min(1, selectedCombo.price / comboListTotal) : 1
    const listTotal = selectedCombo.items.reduce(
      (sum, item) =>
        sum +
        item.unitPrice * comboQuantity(item.catalogServiceId, item.quantity),
      0
    )
    return { listTotal, finalTotal: Math.round(listTotal * ratio) }
  })()

  const { activeClinicId } = useActiveClinic()
  const { staffOptions: staffOptionRows, doctorOptions } = useStaffPickerOptions(
    open,
    activeClinicId ?? undefined
  )

  const serviceGroups = useMemo<ServiceGroup[]>(
    () =>
      groupsApi
        .map(mapServiceGroupFromApi)
        .filter((group: ServiceGroup) =>
          serviceMode === PATIENT_SERVICE_MODE.SERVICE
            ? group.itemType === SERVICE_ITEM_TYPE.SERVICE
            : true
        ),
    [groupsApi, serviceMode]
  )

  const services = useMemo<TreatmentService[]>(
    () => servicesApi.map(mapCatalogServiceFromApi),
    [servicesApi]
  )

  const staffSelectOptions = useMemo(
    () =>
      staffOptionRows.map((staff) => ({
        value: staff.id,
        label: staff.fullName,
      })),
    [staffOptionRows]
  )

  const groupOptions = useMemo(
    () =>
      serviceGroups.map((group) => ({
        value: group.id,
        label: group.name,
      })),
    [serviceGroups]
  )

  const totalAmount = useMemo(
    () =>
      calculatePatientServiceTotal({
        unitPriceAfterVat: Number(unitPriceAfterVat),
        quantity: Number(quantity),
        discount: Number(discount),
      }),
    [unitPriceAfterVat, quantity, discount]
  )

  useEffect(() => {
    if (!open) {
      previousGroupIdRef.current = null
      skipNextGroupChangeRef.current = false
      return
    }

    skipNextGroupChangeRef.current = true

    if (editingService) {
      const formValues = mapPatientServiceToFormInput(editingService)
      form.reset(formValues)
      previousGroupIdRef.current = formValues.groupId
      return
    }

    form.reset(patientServiceFormDefaultValues)
    previousGroupIdRef.current = null
  }, [open, form, editingService])

  useEffect(() => {
    const {
      vatAmount: nextVatAmount,
      unitPriceAfterVat: nextUnitPriceAfterVat,
    } = recalculateFromVatPercent(Number(unitPrice), Number(vatPercent))

    form.setValue("vatAmount", nextVatAmount, { shouldDirty: true })
    form.setValue("unitPriceAfterVat", nextUnitPriceAfterVat, {
      shouldDirty: true,
    })
  }, [unitPrice, vatPercent, form])

  const clearServiceFields = useCallback(() => {
    form.setValue("serviceId", "")
    form.setValue("unitPrice", 0)
    form.setValue("vatPercent", 0)
    form.setValue("vatAmount", 0)
    form.setValue("unitPriceAfterVat", 0)
    form.setValue("quantity", 1)
    form.setValue("treatmentCount", 0)
    form.setValue("expiryDate", "")
    form.setValue("note", "")
  }, [form])

  useEffect(() => {
    if (!open) return

    if (skipNextGroupChangeRef.current) {
      skipNextGroupChangeRef.current = false
      previousGroupIdRef.current = groupId || null
      return
    }

    if (previousGroupIdRef.current && previousGroupIdRef.current !== groupId) {
      clearServiceFields()
    }

    previousGroupIdRef.current = groupId || null
  }, [groupId, open, form, clearServiceFields])

  const handleServiceSelect = (service: TreatmentService) => {
    const pricing = applyCatalogPricing(service)

    form.setValue("unitPrice", pricing.unitPrice, { shouldDirty: true })
    form.setValue("vatPercent", pricing.vatPercent, { shouldDirty: true })
    form.setValue("vatAmount", pricing.vatAmount, { shouldDirty: true })
    form.setValue("unitPriceAfterVat", pricing.unitPriceAfterVat, {
      shouldDirty: true,
    })
    form.setValue("quantity", pricing.treatmentCount, { shouldDirty: true })
    form.setValue("treatmentCount", pricing.treatmentCount, {
      shouldDirty: true,
    })
    form.setValue("expiryDate", formatExpiryDateFromDays(pricing.expiryDays), {
      shouldDirty: true,
    })
    if (pricing.note) {
      form.setValue("note", pricing.note, { shouldDirty: true })
    }
  }

  // Người tư vấn / telesale lấy theo lúc bấm lưu, áp cho mọi dòng
  const withCurrentStaff = (values: PatientServiceFormValues) => ({
    ...values,
    consultantId: form.getValues("consultantId"),
    telesaleId: form.getValues("telesaleId"),
    treatingDoctorIds: form.getValues("treatingDoctorIds") ?? [],
  })

  const handleSave = async () => {
    // Đã có dịch vụ trong danh sách và để trống ô đang nhập: chỉ cần người tư vấn
    if (
      serviceMode === PATIENT_SERVICE_MODE.SERVICE &&
      pendingItems.length > 0 &&
      !form.getValues("serviceId")
    ) {
      if (!(await form.trigger("consultantId"))) return
      onSave(pendingItems.map((item) => withCurrentStaff(item.values)))
      return
    }

    await form.handleSubmit((values) => {
      if (values.serviceMode === PATIENT_SERVICE_MODE.COMBO) {
        onSave([values])
        return
      }

      const service = services.find((item) => item.id === values.serviceId)
      if (!service && !isEditMode) return

      onSave([
        ...pendingItems.map((item) => withCurrentStaff(item.values)),
        values,
      ])
    })()
  }

  // Đưa dịch vụ đang nhập vào danh sách rồi để trống ô nhập cho dịch vụ tiếp theo
  const handleAddAnother = form.handleSubmit((values) => {
    const service = services.find((item) => item.id === values.serviceId)
    if (!service) return
    setPendingItems((prev) => [...prev, { values, name: service.name }])
    clearServiceFields()
  })

  const currentServiceName = services.find(
    (item) => item.id === serviceId
  )?.name
  const selectedItems = [
    ...pendingItems,
    ...(serviceId && currentServiceName
      ? [
          {
            values: {
              ...form.getValues(),
              quantity: Number(quantity),
              unitPriceAfterVat: Number(unitPriceAfterVat),
              discount: Number(discount),
            } as PatientServiceFormValues,
            name: currentServiceName,
          },
        ]
      : []),
  ]
  const itemTotal = (values: PatientServiceFormValues) =>
    calculatePatientServiceTotal({
      unitPriceAfterVat: Number(values.unitPriceAfterVat),
      quantity: Number(values.quantity),
      discount: Number(values.discount),
    })

  // Đưa dòng đã thêm về ô nhập để sửa (chiết khấu, số buổi...)
  const editPendingItem = (index: number) => {
    const item = pendingItems[index]
    skipNextGroupChangeRef.current = true
    form.reset({
      ...item.values,
      consultantId: form.getValues("consultantId"),
      telesaleId: form.getValues("telesaleId"),
      treatingDoctorIds: form.getValues("treatingDoctorIds") ?? [],
    })
    setPendingItems((prev) => prev.filter((_, i) => i !== index))
  }

  const openSaveAsCombo = () => {
    // Combo không cho trùng dịch vụ: gộp số buổi của các dòng trùng
    const quantities = new Map<string, number>()
    for (const { values } of selectedItems) {
      quantities.set(
        values.serviceId,
        (quantities.get(values.serviceId) ?? 0) + Number(values.quantity)
      )
    }
    setComboDraft({
      price: selectedItems.reduce(
        (sum, item) => sum + itemTotal(item.values),
        0
      ),
      items: [...quantities].map(([catalogServiceId, itemQuantity]) => ({
        catalogServiceId,
        quantity: itemQuantity,
      })),
    })
  }

  const isServiceMode = serviceMode === PATIENT_SERVICE_MODE.SERVICE
  const canAddMany = isServiceMode && !isEditMode

  return (
    <DialogCommon
      open={open}
      onOpenChange={onOpenChange}
      title={isEditMode ? "Sửa dịch vụ" : "Thêm mới dịch vụ"}
      onSubmit={() => void handleSave()}
      loading={isSubmitting}
      submitText={
        isEditMode
          ? "Lưu"
          : selectedItems.length > 1
            ? `Thêm ${selectedItems.length} dịch vụ`
            : "Thêm mới"
      }
      contentClassName="sm:max-w-[960px]"
    >
      <Form {...form}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormSelect
            control={form.control}
            name="consultantId"
            label="Người tư vấn"
            placeholder="người tư vấn"
            options={staffSelectOptions}
            required
          />

          <FormSelect
            control={form.control}
            name="telesaleId"
            label="Telesale"
            placeholder="telesale"
            options={staffSelectOptions}
          />

          <FormField
            control={form.control}
            name="serviceMode"
            render={({ field }) => (
              <FormItem>
                <FormLabel>&nbsp;</FormLabel>
                <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={isEditMode}
                    className={cn(
                      "flex-1",
                      field.value === PATIENT_SERVICE_MODE.SERVICE &&
                        "bg-white shadow-sm"
                    )}
                    onClick={() => {
                      field.onChange(PATIENT_SERVICE_MODE.SERVICE)
                      form.setValue("groupId", "")
                      form.setValue("serviceId", "")
                    }}
                  >
                    Dịch vụ
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={isEditMode}
                    className={cn(
                      "flex-1",
                      field.value === PATIENT_SERVICE_MODE.COMBO &&
                        "bg-white shadow-sm"
                    )}
                    onClick={() => {
                      field.onChange(PATIENT_SERVICE_MODE.COMBO)
                      form.setValue("groupId", "")
                      form.setValue("serviceId", "")
                    }}
                  >
                    Combo dịch vụ
                  </Button>
                </div>
              </FormItem>
            )}
          />

          {!isEditMode ? (
            <FormField
              control={form.control}
              name="treatingDoctorIds"
              render={({ field }) => (
                <FormItem className="sm:col-span-3">
                  <span className="text-xs text-muted-foreground">
                    Bác sĩ điều trị (không bắt buộc)
                  </span>
                  <MultiSelect
                    options={doctorOptions}
                    value={field.value ?? []}
                    onChange={field.onChange}
                    placeholder="Chọn bác sĩ điều trị"
                    searchPlaceholder="Tìm bác sĩ..."
                    emptyMessage="Không có bác sĩ"
                    className="bg-white"
                  />
                </FormItem>
              )}
            />
          ) : null}

          {!isServiceMode ? (
            <>
              <FormSelect
                control={form.control}
                name="comboId"
                label="Combo điều trị"
                placeholder="combo"
                options={activeCombos.map((combo) => ({
                  value: combo.id,
                  label: `${combo.code} · ${combo.name}`,
                }))}
                className="sm:col-span-3"
                required
                // Chọn combo khác thì lấy lại số buổi mặc định của combo đó
                onValueChange={(value) =>
                  form.setValue(
                    "comboItems",
                    (
                      activeCombos.find((combo) => combo.id === value)?.items ??
                      []
                    ).map((item) => ({
                      catalogServiceId: item.catalogServiceId,
                      quantity: item.quantity,
                    }))
                  )
                }
              />
              {selectedCombo && comboPricing ? (
                <div className="rounded-lg border border-slate-200 text-sm sm:col-span-3">
                  {comboItems.map((comboItem, index) => {
                    const item = selectedCombo.items.find(
                      (entry) =>
                        entry.catalogServiceId === comboItem.catalogServiceId
                    )
                    if (!item) return null
                    const quantity = comboQuantity(
                      item.catalogServiceId,
                      item.quantity
                    )
                    return (
                      <FormField
                        key={item.catalogServiceId}
                        control={form.control}
                        name={`comboItems.${index}.quantity`}
                        render={({ field }) => (
                          <FormItem className="flex flex-wrap items-center justify-between gap-2 space-y-0 border-b border-slate-100 px-4 py-2">
                            <FormLabel className="font-normal">
                              {item.code} · {item.name}
                            </FormLabel>
                            <div className="flex items-center gap-3">
                              <FormControl>
                                <Input
                                  type="number"
                                  min={1}
                                  step={1}
                                  aria-label={`Số buổi ${item.name}`}
                                  className="h-8 w-20"
                                  name={field.name}
                                  ref={field.ref}
                                  onBlur={field.onBlur}
                                  value={String(field.value ?? "")}
                                  onChange={(event) =>
                                    field.onChange(event.target.value)
                                  }
                                />
                              </FormControl>
                              <span className="w-10 text-slate-500">buổi</span>
                              {quantity !== item.quantity && (
                                <span className="text-xs text-amber-600">
                                  (gốc {item.quantity})
                                </span>
                              )}
                              <span className="w-28 text-right text-slate-500">
                                {formatPrice(item.unitPrice * quantity)}
                              </span>
                            </div>
                            <FormMessage className="w-full text-right" />
                          </FormItem>
                        )}
                      />
                    )
                  })}
                  <div className="flex justify-between px-4 py-2">
                    <span className="text-slate-500">
                      Tổng giá lẻ{" "}
                      <span className="line-through">
                        {formatPrice(comboPricing.listTotal)}
                      </span>
                    </span>
                    <span className="font-bold text-emerald-800">
                      Giá áp dụng: {formatPrice(comboPricing.finalTotal)} đ
                    </span>
                  </div>
                  {comboPricing.finalTotal !== selectedCombo.price && (
                    <p className="px-4 pb-2 text-xs text-slate-500">
                      Giá combo gốc {formatPrice(selectedCombo.price)} đ; đã đổi
                      số buổi nên giá tính theo đơn giá combo mỗi buổi.
                    </p>
                  )}
                </div>
              ) : null}
            </>
          ) : (
            <>
              {canAddMany && pendingItems.length > 0 ? (
                <div className="rounded-lg border border-slate-200 text-sm sm:col-span-3">
                  {pendingItems.map((item, index) => (
                    <div
                      key={`${item.values.serviceId}-${index}`}
                      className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-2 last:border-b-0"
                    >
                      <span className="min-w-0 truncate">
                        {item.name} × {item.values.quantity} buổi
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500">
                          {formatPrice(itemTotal(item.values))} đ
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7"
                          disabled={!!serviceId}
                          title={
                            serviceId
                              ? "Thêm dịch vụ đang nhập vào danh sách trước"
                              : undefined
                          }
                          aria-label={`Sửa ${item.name}`}
                          onClick={() => editPendingItem(index)}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7"
                          aria-label={`Bỏ ${item.name}`}
                          onClick={() =>
                            setPendingItems((prev) =>
                              prev.filter((_, i) => i !== index)
                            )
                          }
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              <FormSelect
                control={form.control}
                name="groupId"
                label="Nhóm dịch vụ"
                placeholder="eg. nhóm dịch vụ"
                options={groupOptions}
                disabled={!isServiceMode}
                required
              />

              <FormField
                control={form.control}
                name="serviceId"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>
                      Dịch vụ<span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <ServiceCatalogCombobox
                        services={services}
                        value={field.value}
                        disabled={
                          !isServiceMode || !groupId || isServicesLoading
                        }
                        onChange={(value) => {
                          field.onChange(value)
                          if (!value) clearServiceFields()
                        }}
                        onSelectService={handleServiceSelect}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <ServicePriceField
                control={form.control}
                name="unitPrice"
                label="Đơn giá"
                disabled={!serviceId}
              />

              <FormField
                control={form.control}
                name="vatPercent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>VAT</FormLabel>
                    <div className="flex gap-2">
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          placeholder="eg. phần trăm"
                          disabled={!serviceId}
                          name={field.name}
                          ref={field.ref}
                          onBlur={field.onBlur}
                          value={Number(field.value) || 0}
                          onChange={(event) =>
                            field.onChange(Number(event.target.value) || 0)
                          }
                        />
                      </FormControl>
                      <Input
                        readOnly
                        value={formatPrice(Number(vatAmount))}
                        className="w-28 bg-muted text-muted-foreground"
                      />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <ServicePriceField
                control={form.control}
                name="unitPriceAfterVat"
                label="Đơn giá - VAT"
                showInfo
                disabled={!serviceId}
              />

              <FormInput
                control={form.control}
                name="quantity"
                label="Số buổi điều trị"
                type="number"
                disabled={!serviceId}
              />

              <ServicePriceField
                control={form.control}
                name="discount"
                label="C.Khấu"
                disabled={!serviceId}
              />

              <div className="rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3">
                <p className="text-xs font-medium text-emerald-700">
                  Thành tiền
                </p>
                <p className="text-lg font-bold text-emerald-900">
                  {formatPrice(totalAmount)} đ
                </p>
                <p className="mt-1 text-[11px] text-emerald-700">
                  ({formatPrice(Number(unitPriceAfterVat))} × {Number(quantity)}{" "}
                  buổi) − {formatPrice(Number(discount))}
                </p>
              </div>

              <FormDate
                control={form.control}
                name="expiryDate"
                label="Hạn sử dụng"
                placeholder="eg. hạn sử dụng"
                disabled={!serviceId}
              />
            </>
          )}

          <FormTextarea
            control={form.control}
            name="note"
            label="Ghi chú"
            placeholder="eg. ghi chú"
            rows={3}
            disabled={isServiceMode && !serviceId}
            className="sm:col-span-3"
          />

          {canAddMany ? (
            <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!serviceId}
                onClick={() => void handleAddAnother()}
              >
                <Plus className="mr-1 size-4" />
                Thêm dịch vụ khác
              </Button>
              <div className="flex items-center gap-3">
                {selectedItems.length > 1 ? (
                  <span className="text-sm text-slate-600">
                    {selectedItems.length} dịch vụ ·{" "}
                    <strong className="text-emerald-800">
                      {formatPrice(
                        selectedItems.reduce(
                          (sum, item) => sum + itemTotal(item.values),
                          0
                        )
                      )}{" "}
                      đ
                    </strong>
                  </span>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={selectedItems.length === 0}
                  onClick={openSaveAsCombo}
                >
                  Lưu thành combo
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </Form>

      {/* Lồng trong dialog cha để Radix coi là dialog con, không đóng dialog cha */}
      <ComboFormDialog
        open={comboDraft != null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setComboDraft(null)
        }}
        combo={null}
        initialValues={comboDraft ?? undefined}
      />
    </DialogCommon>
  )
}
