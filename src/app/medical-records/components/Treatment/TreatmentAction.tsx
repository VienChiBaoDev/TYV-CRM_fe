import {
  isPatientServiceTreatmentInProgress,
  mapPatientServicesToTreatmentItems,
  type TreatmentServiceItem,
} from "@/app/medical-records/mappers/map-patient-service-to-treatment-item"
import { mapTreatmentFormToUpsertPayload } from "@/app/medical-records/mappers/map-treatment-session-request"
import { patientServicesQueryOptions } from "@/app/medical-records/queries/patient-service-query"
import { serviceTreatmentSessionsQueryOptions } from "@/app/medical-records/queries/patient-treatment-query"
import {
  treatmentFormDefaultValues,
  treatmentFormSchema,
  type TreatmentFormInput,
  type TreatmentFormValues,
} from "@/app/medical-records/schemas/treatment-form"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import { useStaffPickerOptions } from "@/hooks/use-staff-picker-options"
import { parseDisplayDatetimeToIsoDate } from "@/lib/date-vi"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery } from "@tanstack/react-query"
import { consumableOptionsQueryOptions } from "@/app/consumables/queries/consumable-query"
import {
  useDeleteTreatmentSessionImageMutation,
  useUploadTreatmentSessionImageMutation,
  useUpsertTreatmentSessionMutation,
} from "@/app/medical-records/hooks/use-patient-treatment-mutations"
import { useMemo, useState } from "react"
import { useFieldArray, useForm, useWatch } from "react-hook-form"
import { useParams } from "react-router-dom"
import { toast } from "sonner"
import TreatmentActionFormPanel from "./TreatmentActionFormPanel"
import type { PendingSessionImage } from "./TreatmentSessionImageZone"
import TreatmentActionSidebar from "./TreatmentActionSidebar"
import {
  INFO_TABS,
  POST_SESSION_KSNK,
  PRE_PROCEDURE_CHECKLIST,
  STATUS_FILTER,
} from "./treatment-action.constants"

interface TreatmentActionProps {
  onClose: () => void
}

export default function TreatmentAction({ onClose }: TreatmentActionProps) {
  const { patientId = "" } = useParams()
  const { data: services = [], isLoading } = useQuery(
    patientServicesQueryOptions(patientId)
  )

  const paidTreatmentItems = useMemo(
    () => mapPatientServicesToTreatmentItems(services),
    [services]
  )

  // Form điều trị chỉ còn một chế độ "Thông tin"
  const infoTab = INFO_TABS.INFO
  const [statusFilter, setStatusFilter] = useState<string>(
    STATUS_FILTER.IN_PROGRESS
  )
  const [selectedId, setSelectedId] = useState("")
  const [detailTreatmentId, setDetailTreatmentId] = useState<string | null>(
    null
  )
  const [searchQuery, setSearchQuery] = useState("")

  const selectedServiceId = detailTreatmentId ?? ""
  const { data: sessionData } = useQuery(
    serviceTreatmentSessionsQueryOptions(patientId, selectedServiceId)
  )
  const { data: consumableOptions = [] } = useQuery(
    consumableOptionsQueryOptions()
  )
  const upsertMutation = useUpsertTreatmentSessionMutation(
    patientId,
    selectedServiceId
  )
  const { activeClinicId } = useActiveClinic()
  const { doctorOptions, staffAtClinic } = useStaffPickerOptions(
    true,
    activeClinicId ?? undefined
  )

  const maxAllowedSession =
    sessionData?.service.maxAllowedSession ??
    services.find((s) => s.id === selectedServiceId)?.progress.maxAllowed ??
    0

  const staffSelectOptions = useMemo(
    () =>
      staffAtClinic.map((staff) => ({
        value: staff.id,
        label: staff.fullName,
      })),
    [staffAtClinic]
  )

  const form = useForm<TreatmentFormInput, unknown, TreatmentFormValues>({
    resolver: zodResolver(treatmentFormSchema),
    defaultValues: treatmentFormDefaultValues,
  })
  const consumableFieldArray = useFieldArray({
    control: form.control,
    name: "consumables",
  })
  const currentSession = useWatch({
    control: form.control,
    name: "currentSession",
  })

  const currentSessionData = sessionData?.sessions.find(
    (session) => session.sessionNumber === currentSession
  )

  const uploadImageMutation = useUploadTreatmentSessionImageMutation(
    patientId,
    selectedServiceId
  )
  const deleteImageMutation = useDeleteTreatmentSessionImageMutation(
    patientId,
    selectedServiceId
  )

  // Buổi chưa lưu: giữ ảnh ở trình duyệt, chỉ tải lên sau khi "Hoàn tất trị liệu"
  // (tải ngay thì BE phải tạo buổi rỗng, làm buổi hiện như đã điều trị)
  const [pending, setPending] = useState<{
    key: string
    images: PendingSessionImage[]
  }>({ key: "", images: [] })
  const sessionKey = `${selectedServiceId}-${currentSession}`
  const pendingImages = pending.key === sessionKey ? pending.images : []

  const addPendingImage = (file: File) => {
    if (pending.key !== sessionKey) {
      pending.images.forEach((image) => URL.revokeObjectURL(image.url))
    }
    setPending({
      key: sessionKey,
      images: [...pendingImages, { file, url: URL.createObjectURL(file) }],
    })
  }

  const removePendingImage = (url: string) => {
    URL.revokeObjectURL(url)
    setPending((prev) => ({
      ...prev,
      images: prev.images.filter((image) => image.url !== url),
    }))
  }
  const filteredTreatmentItems = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    return paidTreatmentItems.filter((item) => {
      const service = services.find((entry) => entry.id === item.id)
      if (!service) return false

      const matchesStatus =
        statusFilter === STATUS_FILTER.IN_PROGRESS
          ? isPatientServiceTreatmentInProgress(service)
          : !isPatientServiceTreatmentInProgress(service)

      const matchesSearch =
        normalizedQuery.length === 0 ||
        item.name.toLowerCase().includes(normalizedQuery)

      return matchesStatus && matchesSearch
    })
  }, [paidTreatmentItems, searchQuery, services, statusFilter])

  const detailTreatment = paidTreatmentItems.find(
    (item) => item.id === detailTreatmentId
  )

  const handleSelectTreatment = (item: TreatmentServiceItem) => {
    setSelectedId(item.id)
    setDetailTreatmentId(item.id)
    const service = services.find((s) => s.id === item.id)
    const nextSession = Math.min(
      item.activeSession,
      service?.progress.maxAllowed ?? item.activeSession
    )
    form.reset({
      ...treatmentFormDefaultValues,
      currentSession: nextSession,
    })
  }

  const handlePickSession = (step: number) => {
    if (step > maxAllowedSession) return
    form.setValue("currentSession", step)
    const existing = sessionData?.sessions.find((s) => s.sessionNumber === step)
    if (existing) {
      form.setValue("doctorId", existing.doctorId ?? "")
      form.setValue("ptKtvId", existing.ptKtvId ?? "")
      form.setValue("professionalSupport", existing.professionalSupport ?? "")
      form.setValue("treatmentContent", existing.treatmentContent)
      form.setValue("note", existing.note ?? "")
      form.setValue("nextContent", existing.nextContent ?? "")
      form.setValue("checklist", existing.checklist ?? [])
      form.setValue("reactions", existing.reactions ?? [])
      form.setValue("painScore", existing.painScore ?? null)
      form.setValue("rangeOfMotion", existing.rangeOfMotion ?? "")
      form.setValue(
        "nextTreatmentDate",
        parseDisplayDatetimeToIsoDate(existing.nextTreatmentDate ?? "")
      )
      consumableFieldArray.replace([])
    } else {
      form.setValue("treatmentContent", "")
      form.setValue("note", "")
      form.setValue("nextContent", "")
      form.setValue("checklist", [])
      form.setValue("reactions", [])
      form.setValue("painScore", null)
      form.setValue("rangeOfMotion", "")
      form.setValue("nextTreatmentDate", "")
      consumableFieldArray.replace([])
    }
  }

  const validateConsumables = (values: TreatmentFormValues): boolean => {
    if (currentSessionData?.hasConsumables) return true

    const draftLines = values.consumables.filter(
      (line) => line.consumableId || line.quantity > 0
    )
    if (draftLines.length === 0) {
      toast.error("Vui lòng nhập vật tư tiêu hao đã dùng")
      return false
    }

    for (const line of draftLines) {
      if (!line.consumableId) {
        toast.error("Vui lòng chọn vật tư cho tất cả các dòng")
        return false
      }
      if (line.quantity <= 0) {
        toast.error("Số lượng vật tư phải lớn hơn 0")
        return false
      }
      const option = consumableOptions.find(
        (opt) => opt.id === line.consumableId
      )
      if (option && line.quantity > option.stockQuantity) {
        toast.error(
          `"${option.name}" không đủ tồn (còn ${option.stockQuantity} ${option.unit})`
        )
        return false
      }
    }

    const ids = draftLines.map((line) => line.consumableId)
    if (new Set(ids).size !== ids.length) {
      toast.error("Không được chọn trùng vật tư")
      return false
    }

    return true
  }

  const handleFinish = form.handleSubmit(
    async (values) => {
      if (!selectedServiceId) return
      const isLastSession =
        !!detailTreatment &&
        values.currentSession >= detailTreatment.totalSessions
      if (!isLastSession && !values.nextTreatmentDate) {
        form.setError("nextTreatmentDate", {
          message: "Vui lòng chọn ngày điều trị kế tiếp",
        })
        toast.error("Điền đủ các trường bắt buộc trước khi hoàn tất")
        return
      }
      const missingCheck = (items: readonly { key: string }[]) =>
        !items.every((item) => values.checklist.includes(item.key))
      if (missingCheck(PRE_PROCEDURE_CHECKLIST)) {
        toast.error("Cần tick đủ checklist trước thủ thuật")
        return
      }
      if (missingCheck(POST_SESSION_KSNK)) {
        toast.error("Cần tick đủ KSNK sau buổi trước khi hoàn tất")
        return
      }
      if (!validateConsumables(values)) return
      await upsertMutation.mutateAsync(mapTreatmentFormToUpsertPayload(values))
      try {
        for (const image of pendingImages) {
          await uploadImageMutation.mutateAsync({
            sessionNumber: values.currentSession,
            file: image.file,
          })
          // bỏ từng ảnh đã lên để bấm lại không tải trùng
          removePendingImage(image.url)
        }
      } catch {
        toast.error("Đã lưu buổi điều trị nhưng còn ảnh chưa tải lên, thử lại")
        return
      }
      form.reset(treatmentFormDefaultValues)
      setDetailTreatmentId(null)
      setSelectedId("")
    },
    () => toast.error("Điền đủ các trường bắt buộc trước khi hoàn tất")
  )

  const handleClearDetail = () => {
    setDetailTreatmentId(null)
    setSelectedId("")
  }

  return (
    <div className="rounded-2xl border border-slate-200/60 bg-white shadow-xs">
      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr]">
        <TreatmentActionSidebar
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          isLoading={isLoading}
          items={filteredTreatmentItems}
          paidItemsCount={paidTreatmentItems.length}
          selectedId={selectedId}
          onSelectTreatment={handleSelectTreatment}
        />

        <TreatmentActionFormPanel
          form={form}
          infoTab={infoTab}
          detailTreatment={detailTreatment}
          maxAllowedSession={maxAllowedSession}
          indication={sessionData?.service.indication}
          doctorOptions={doctorOptions}
          staffSelectOptions={staffSelectOptions}
          isSubmitting={upsertMutation.isPending}
          onClose={onClose}
          onClearDetail={handleClearDetail}
          onPickSession={handlePickSession}
          onFinish={handleFinish}
          sessionImages={currentSessionData?.images ?? []}
          isImageUploading={uploadImageMutation.isPending}
          isImageDeleting={deleteImageMutation.isPending}
          pendingImages={pendingImages}
          onRemovePendingImage={removePendingImage}
          onImageUpload={(file) =>
            currentSessionData
              ? uploadImageMutation.mutate({
                  sessionNumber: currentSession,
                  file,
                })
              : addPendingImage(file)
          }
          onImageDelete={(imageId) =>
            deleteImageMutation.mutate({
              sessionNumber: currentSession,
              imageId,
            })
          }
          consumableOptions={consumableOptions}
          consumableFieldArray={consumableFieldArray}
          savedConsumables={currentSessionData?.consumables ?? []}
          hasConsumables={currentSessionData?.hasConsumables ?? false}
        />
      </div>
    </div>
  )
}
