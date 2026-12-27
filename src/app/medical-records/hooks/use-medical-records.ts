import { appointmentKeys } from "@/app/appointments/queries/appointment-query"
import { visitIndicationKeys } from "@/app/consultant-queue/queries/consultant-queue-query"
import { dashboardKeys } from "@/app/dashboard/queries/dashboard-query"
import type { ClinicalImageCategory } from "@/app/medical-records/constants/clinical-image"
import {
  CARE_VIEW_QUERY_KEY,
  CARE_VIEWS,
  DEFAULT_MEDICAL_RECORD_TAB,
  MEDICAL_RECORD_TABS,
  parseMedicalRecordTab,
  TAB_QUERY_KEY,
  type MedicalRecordTab,
} from "@/app/medical-records/constants/tab-values"
import {
  buildVisitFormFromPrevious,
  copyExamFromVisit,
  findPreviousVisit,
  findVisitToPrefillFrom,
  getDefaultFollowUpPlan,
  getDefaultVisitForm,
  vitalsPatchFromIntake,
  type VisitFormMode,
} from "@/app/medical-records/constants/visit-form"
import type { Patient, Visit } from "@/app/medical-records/interfaces/types"
import {
  getApiErrorMessage,
  mapVisitFormToCreatePayload,
  mapVisitFormToUpdatePayload,
} from "@/app/medical-records/mappers/map-visit-request"
import {
  medicalRecordKeys,
  patientMedicalRecordQueryOptions,
} from "@/app/medical-records/queries/patient-medical-record-query"
import { visitIntakesQueryOptions } from "@/app/medical-records/queries/visit-intake-query"
import {
  createMedicalVisit,
  deleteClinicalImage,
  updateMedicalVisit,
  uploadClinicalImage,
} from "@/app/medical-records/services/medical-record-service"
import { followUpKeys } from "@/app/standard-medical-record/queries/follow-up-query"
import { PERMISSIONS } from "@/constants/permissions"
import { useCan } from "@/lib/permissions"
import { useClinicStore } from "@/stores/clinic-store"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useParams, useSearchParams } from "react-router-dom"

const EMPTY_PATIENT: Patient = {
  id: "",
  patientCode: "",
  name: "",
  gender: "Nam",
  age: 0,
  job: "",
  phone: "",
  address: "",
  tags: [],
  dietRestrictions: [],
  specialNeeds: [],
  metricVisitsCount: 0,
  metricTreatmentDays: 0,
  metricNextExamination: "—",
  avatarInitials: "",
  assignedDoctors: [],
  assignedAssistants: [],
  assignedAdvisors: [],
  visits: [],
}

type VisitSelectionIntent = { kind: "last" } | { kind: "id"; id: string }

export function useMedicalRecords() {
  const { patientId } = useParams()
  const queryClient = useQueryClient()
  const activeClinicId = useClinicStore((state) => state.activeClinicId)

  const {
    data: fetchedPatient,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery(patientMedicalRecordQueryOptions(patientId ?? ""))

  const [selectVisitAfterRefetch, setSelectVisitAfterRefetch] =
    useState<VisitSelectionIntent | null>(null)
  const loadedPatientIdRef = useRef<string | null>(null)
  const [searchQuery, setSearchQuery] = useState<string>("")
  // Tab đang mở nằm trên URL (?tab=) để F5 / chia sẻ link không mất vị trí.
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = parseMedicalRecordTab(searchParams.get(TAB_QUERY_KEY))
  const setActiveTab = useCallback(
    (tab: MedicalRecordTab) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (tab === DEFAULT_MEDICAL_RECORD_TAB) next.delete(TAB_QUERY_KEY)
          else next.set(TAB_QUERY_KEY, tab)
          if (tab !== MEDICAL_RECORD_TABS.CARE) {
            next.delete(CARE_VIEW_QUERY_KEY)
          }
          return next
        },
        { replace: true }
      )
    },
    [setSearchParams]
  )
  const [visitModalMode, setVisitModalMode] = useState<VisitFormMode | null>(
    null
  )
  const [visitForm, setVisitForm] =
    useState<Partial<Visit>>(getDefaultVisitForm)
  const [printRequested, setPrintRequested] = useState(false)
  const [selectedVisitIndex, setSelectedVisitIndex] = useState(0)
  const [clinicalImageError, setClinicalImageError] = useState<string | null>(
    null
  )
  const canPrescribe = useCan(PERMISSIONS.VISITS_PRESCRIBE)

  useEffect(() => {
    loadedPatientIdRef.current = null
    /* eslint-disable react-hooks/set-state-in-effect */
    setSelectedVisitIndex(0)
    setSelectVisitAfterRefetch(null)
  }, [patientId])

  useEffect(() => {
    if (!fetchedPatient || fetchedPatient.id !== patientId) return

    if (selectVisitAfterRefetch) {
      if (selectVisitAfterRefetch.kind === "last") {
        setSelectedVisitIndex(Math.max(0, fetchedPatient.visits.length - 1))
      } else {
        const idx = fetchedPatient.visits.findIndex(
          (visit: Visit) => visit.id === selectVisitAfterRefetch.id
        )
        if (idx >= 0) setSelectedVisitIndex(idx)
      }
      setSelectVisitAfterRefetch(null)
      return
    }

    if (loadedPatientIdRef.current !== fetchedPatient.id) {
      loadedPatientIdRef.current = fetchedPatient.id
      setSelectedVisitIndex(Math.max(0, fetchedPatient.visits.length - 1))
    }
  }, [fetchedPatient, patientId, selectVisitAfterRefetch])

  const activePatient = fetchedPatient ?? EMPTY_PATIENT

  const activeVisit = useMemo(() => {
    if (!activePatient?.visits?.length) return null
    const idx =
      selectedVisitIndex >= activePatient.visits.length
        ? activePatient.visits.length - 1
        : selectedVisitIndex
    return activePatient.visits[idx >= 0 ? idx : 0]
  }, [activePatient, selectedVisitIndex])

  const filteredPatients = useMemo(() => {
    if (!activePatient.id) return []
    if (!searchQuery) return [activePatient]
    const query = searchQuery.toLowerCase()
    return [activePatient].filter(
      (p) =>
        p.name.toLowerCase().includes(query) || p.phone.includes(searchQuery)
    )
  }, [activePatient, searchQuery])

  const visitMutation = useMutation({
    mutationFn: async ({
      mode,
      visit,
    }: {
      mode: VisitFormMode
      visit: Partial<Visit>
    }) => {
      if (!patientId) {
        throw new Error("Thiếu mã bệnh nhân trên URL.")
      }

      const mapOptions = { omitPrescribeFields: !canPrescribe }

      if (mode === "add") {
        const payload = mapVisitFormToCreatePayload(visit, mapOptions)
        return createMedicalVisit(patientId, payload)
      }

      if (!visit.id) {
        throw new Error("Thiếu mã lần khám.")
      }

      const payload = mapVisitFormToUpdatePayload(visit, mapOptions)
      return updateMedicalVisit(patientId, visit.id, payload)
    },
    onSuccess: async (visitResponse, variables) => {
      await queryClient.invalidateQueries({
        queryKey: medicalRecordKeys.detail(patientId ?? ""),
      })
      await queryClient.invalidateQueries({
        queryKey: followUpKeys.all,
      })
      void queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.all })
      // Trang Cố vấn thấy ngay chỉ định mới
      void queryClient.invalidateQueries({ queryKey: visitIndicationKeys.all })

      setSelectVisitAfterRefetch(
        variables.mode === "add"
          ? { kind: "last" }
          : { kind: "id", id: visitResponse.id }
      )
      closeVisitModal()
    },
  })

  const uploadImageMutation = useMutation({
    mutationFn: async ({
      file,
      category,
    }: {
      file: File
      category: ClinicalImageCategory
    }) => {
      if (!patientId || !activeVisit?.id) {
        throw new Error("Không xác định được lần khám để tải ảnh.")
      }

      return uploadClinicalImage(patientId, activeVisit.id, file, category)
    },
    onSuccess: async (uploadedImage) => {
      setClinicalImageError(null)

      if (patientId && activeVisit?.id) {
        queryClient.setQueryData<Patient>(
          medicalRecordKeys.detail(patientId),
          (current: Patient | undefined) => {
            if (!current) return current

            return {
              ...current,
              visits: current.visits.map((visit) => {
                if (visit.id !== activeVisit.id) return visit

                const clinicalImages = [...(visit.clinicalImages ?? [])]
                const exists = clinicalImages.some(
                  (image) => image.id === uploadedImage.id
                )
                if (exists) return visit

                clinicalImages.push({
                  id: uploadedImage.id,
                  imageUrl: uploadedImage.imageUrl,
                  category: uploadedImage.category,
                  sortOrder: uploadedImage.sortOrder,
                })

                return { ...visit, clinicalImages }
              }),
            }
          }
        )
      }

      await queryClient.refetchQueries({
        queryKey: medicalRecordKeys.detail(patientId ?? ""),
      })
    },
    onError: (mutationError) => {
      setClinicalImageError(getApiErrorMessage(mutationError))
    },
  })

  const deleteImageMutation = useMutation({
    mutationFn: async (imageId: string) => {
      if (!patientId || !activeVisit?.id) {
        throw new Error("Không xác định được lần khám để xóa ảnh.")
      }

      await deleteClinicalImage(patientId, activeVisit.id, imageId)
    },
    onSuccess: async (_result, imageId) => {
      setClinicalImageError(null)

      if (patientId && activeVisit?.id) {
        queryClient.setQueryData<Patient>(
          medicalRecordKeys.detail(patientId),
          (current: Patient | undefined) => {
            if (!current) return current

            return {
              ...current,
              visits: current.visits.map((visit) => {
                if (visit.id !== activeVisit.id) return visit

                return {
                  ...visit,
                  clinicalImages: (visit.clinicalImages ?? []).filter(
                    (image) => image.id !== imageId
                  ),
                }
              }),
            }
          }
        )
      }

      await queryClient.refetchQueries({
        queryKey: medicalRecordKeys.detail(patientId ?? ""),
      })
    },
    onError: (mutationError) => {
      setClinicalImageError(getApiErrorMessage(mutationError))
    },
  })

  const openAddVisitModal = async () => {
    visitMutation.reset()
    // Lần khám trước đó
    const source = findVisitToPrefillFrom(activePatient.visits)
    // Sinh form lần khám mới từ lần khám trước đó
    let form = source
      ? buildVisitFormFromPrevious(source)
      : getDefaultVisitForm()

    // Nếu có bệnh nhân, lấy dữ liệu đo hôm nay
    const pid = activePatient.id
    if (pid) {
      // Lấy dữ liệu đo hôm nay
      // ensureQueryData: lấy dữ liệu từ cache, nếu không có thì fetch từ API
      const intakes = await queryClient.ensureQueryData(
        // đây là dũ liệu lâm sàng mới nhất
        visitIntakesQueryOptions(pid)
      )
      // Ghi đè sinh hiệu đo hôm nay
      form = { ...form, ...vitalsPatchFromIntake(intakes[0]) }
    }

    setVisitForm(form)
    setVisitModalMode("add")
  }

  const openEditVisitModal = () => {
    if (!activeVisit) return
    visitMutation.reset()
    setVisitForm({
      ...activeVisit,
      followUpPlan: {
        ...getDefaultFollowUpPlan(),
        ...activeVisit.followUpPlan,
      },
    })
    setVisitModalMode("edit")
  }
  // Lần khám trước đó
  const previousVisit = activeVisit
    ? findPreviousVisit(activePatient.visits, activeVisit)
    : null

  // Giữ thông tin riêng của lần khám đang sửa (số lần, ngày, bác sĩ, sinh hiệu đo hôm nay)
  const copyFromPreviousVisit = () => {
    if (!previousVisit) return
    setVisitForm((current) => ({
      ...current,
      ...copyExamFromVisit(previousVisit),
    }))
  }

  const closeVisitModal = () => {
    setVisitModalMode(null)
  }

  const handleVisitSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!visitModalMode) return

    try {
      await visitMutation.mutateAsync({
        mode: visitModalMode,
        visit: visitForm,
      })
    } catch {
      // Error surfaced via visitMutation.error
    }
  }

  const handleClinicalImageUpload = (
    file: File,
    category: ClinicalImageCategory
  ) => {
    uploadImageMutation.mutate({ file, category })
  }

  const handleClinicalImageDelete = (imageId: string) => {
    deleteImageMutation.mutate(imageId)
  }

  const openTreatmentTab = () => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set(TAB_QUERY_KEY, MEDICAL_RECORD_TABS.CARE)
        next.set(CARE_VIEW_QUERY_KEY, CARE_VIEWS.TREATMENT)
        return next
      },
      { replace: true }
    )
  }

  const visitSubmitError = visitMutation.error
    ? getApiErrorMessage(visitMutation.error)
    : null

  const isClinicalImageBusy =
    uploadImageMutation.isPending || deleteImageMutation.isPending

  return {
    activeClinicId,
    searchQuery,
    setSearchQuery,
    filteredPatients,
    activePatient,
    setActivePatientId: () => undefined,
    selectedVisitIndex,
    setSelectedVisitIndex,
    activeVisit,
    activeTab,
    setActiveTab,
    openTreatmentTab,
    visitModalMode,
    visitForm,
    setVisitForm,
    openAddVisitModal,
    openEditVisitModal,
    previousVisit,
    copyFromPreviousVisit,
    closeVisitModal,
    handleVisitSubmit,
    isSubmittingVisit: visitMutation.isPending,
    visitSubmitError,
    handleClinicalImageUpload,
    handleClinicalImageDelete,
    isClinicalImageBusy,
    clinicalImageError,
    printRequested,
    setPrintRequested,
    isLoading,
    isError,
    error,
    refetch,
    patientId,
  }
}

export type MedicalRecordContextValue = ReturnType<typeof useMedicalRecords>
