import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import {
  applyComboToPatient,
  cancelPatientService,
  createPatientServices,
  deletePatientService,
  updatePatientService,
} from "@/app/medical-records/services/patient-service-api"
import {
  mapPatientServiceFormToCreatePayload,
  mapPatientServiceFormToUpdatePayload,
} from "@/app/medical-records/mappers/map-patient-service-request"
import { patientServiceKeys } from "@/app/medical-records/queries/patient-service-query"
import type { PatientServiceFormValues } from "@/app/medical-records/schemas/patient-service-form"
import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"
import { patientPaymentKeys } from "../queries/patient-payment-query"
import { medicalRecordKeys } from "../queries/patient-medical-record-query"
import { visitIndicationKeys } from "@/app/consultant-queue/queries/consultant-queue-query"
import type { QueryClient } from "@tanstack/react-query"

/** Chốt chỉ định: làm mới hàng chờ và trạng thái chỉ định trong lần khám */
function invalidateIndications(queryClient: QueryClient, patientId: string) {
  void queryClient.invalidateQueries({ queryKey: visitIndicationKeys.all })
  void queryClient.invalidateQueries({
    queryKey: medicalRecordKeys.detail(patientId),
  })
}

export function useCreatePatientServiceMutation(
  patientId: string,
  indicationIds?: string[]
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (items: PatientServiceFormValues[]) =>
      createPatientServices(
        patientId,
        items.map(mapPatientServiceFormToCreatePayload),
        indicationIds
      ),
    onSuccess: (created) => {
      if (indicationIds?.length) invalidateIndications(queryClient, patientId)
      queryClient.invalidateQueries({
        queryKey: patientServiceKeys.list(patientId),
        refetchType: "all",
      })
      queryClient.invalidateQueries({
        queryKey: patientPaymentKeys.byPatient(patientId),
        refetchType: "all",
      })
      toast.success(
        created.length > 1
          ? `Đã thêm ${created.length} dịch vụ`
          : "Thêm dịch vụ thành công"
      )
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })
}

export function useApplyComboMutation(
  patientId: string,
  indicationIds?: string[]
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (values: PatientServiceFormValues) =>
      applyComboToPatient(patientId, {
        comboId: values.comboId,
        consultantId: values.consultantId,
        telesaleId: values.telesaleId || undefined,
        note: values.note.trim() || undefined,
        items: values.comboItems,
        indicationIds,
      }),
    onSuccess: () => {
      if (indicationIds?.length) invalidateIndications(queryClient, patientId)
      queryClient.invalidateQueries({
        queryKey: patientServiceKeys.list(patientId),
        refetchType: "all",
      })
      queryClient.invalidateQueries({
        queryKey: patientPaymentKeys.byPatient(patientId),
        refetchType: "all",
      })
      toast.success("Đã thêm combo dịch vụ")
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })
}

export function useDeletePatientServiceMutation(patientId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (serviceId: string) =>
      deletePatientService(patientId, serviceId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: patientServiceKeys.list(patientId),
        refetchType: "all",
      })
      queryClient.invalidateQueries({
        queryKey: patientPaymentKeys.byPatient(patientId),
        refetchType: "all",
      })
      toast.success("Đã xóa dịch vụ")
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })
}

export function useCancelPatientServiceMutation(patientId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (serviceId: string) =>
      cancelPatientService(patientId, serviceId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: patientServiceKeys.list(patientId),
        refetchType: "all",
      })
      queryClient.invalidateQueries({
        queryKey: patientPaymentKeys.byPatient(patientId),
        refetchType: "all",
      })
      toast.success("Đã hủy dịch vụ")
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })
}

export function useUpdatePatientServiceMutation(patientId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      serviceId,
      values,
    }: {
      serviceId: string
      values: PatientServiceFormValues
    }) =>
      updatePatientService(
        patientId,
        serviceId,
        mapPatientServiceFormToUpdatePayload(values)
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: patientServiceKeys.list(patientId),
        refetchType: "all",
      })
      queryClient.invalidateQueries({
        queryKey: patientPaymentKeys.byPatient(patientId),
        refetchType: "all",
      })
      toast.success("Cập nhật dịch vụ thành công")
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })
}
