import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import { useState } from "react"
import { useForm } from "react-hook-form"

import { DataTable } from "@/components/data-table/data-table"
import { FormInput } from "@/components/FieldCustom/FormInput"
import { FormSelect } from "@/components/FieldCustom/FormSelect"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { PERMISSIONS } from "@/constants/permissions"
import { useStaffPickerOptions } from "@/hooks/use-staff-picker-options"
import { formatDatetimeVi } from "@/lib/date-vi"
import { useCan } from "@/lib/permissions"
import { useAuthStore } from "@/stores/auth-store"
import { DEFAULT_LIMIT } from "@/types/pagination"
import { useCreateClimateLogMutation } from "../hooks/use-inventory-mutations"
import { climateLogsQueryOptions } from "../queries/inventory-query"
import {
  climateFormSchema,
  type ClimateFormInput,
  type ClimateFormValues,
} from "../schemas/inventory-form"
import type { ClimateLog } from "../services/inventory-api"
import { StatusBadge } from "./StatusBadge"

const columns: ColumnDef<ClimateLog>[] = [
  {
    id: "recordedAt",
    header: "Thời điểm",
    cell: ({ row }) => formatDatetimeVi(row.original.recordedAt),
  },
  {
    id: "temperature",
    header: "Nhiệt độ",
    cell: ({ row }) => `${row.original.temperature.toLocaleString("vi-VN")} °C`,
  },
  {
    id: "humidity",
    header: "Độ ẩm",
    cell: ({ row }) => `${row.original.humidity.toLocaleString("vi-VN")} %`,
  },
  { accessorKey: "measuredByName", header: "Người đo" },
  {
    id: "passed",
    header: "Kết quả",
    cell: ({ row }) =>
      row.original.passed ? (
        <StatusBadge tone="ok">Đạt</StatusBadge>
      ) : (
        <StatusBadge tone="danger">Không đạt</StatusBadge>
      ),
  },
]

function ClimateForm({ clinicId }: { clinicId: string }) {
  const currentUserId = useAuthStore((state) => state.user?.id) ?? ""
  const { staffOptions } = useStaffPickerOptions()
  const mutation = useCreateClimateLogMutation()
  const form = useForm<ClimateFormInput, unknown, ClimateFormValues>({
    resolver: zodResolver(climateFormSchema),
    defaultValues: {
      temperature: "",
      humidity: "",
      measuredById: currentUserId,
    },
  })

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit((values) =>
          mutation.mutate(
            { clinicId, ...values },
            { onSuccess: () => form.reset() }
          )
        )}
        className="rounded-lg border border-slate-200 bg-white p-4"
      >
        <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-4">
          <FormInput
            control={form.control}
            name="temperature"
            type="number"
            label="Nhiệt độ (°C)"
            required
          />
          <FormInput
            control={form.control}
            name="humidity"
            type="number"
            label="Độ ẩm (%)"
            required
          />
          <FormSelect
            control={form.control}
            name="measuredById"
            label="Người đo"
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
            Lưu
          </Button>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Đạt khi nhiệt độ ≤ 30°C và độ ẩm ≤ 75%.
        </p>
      </form>
    </Form>
  )
}

/** Đặt key theo cơ sở để đổi là về trang 1 */
export function ClimateTab({ clinicId }: { clinicId: string }) {
  const canWrite = useCan(PERMISSIONS.INVENTORY_WRITE)
  const [page, setPage] = useState(1)
  const { data, isLoading, isError } = useQuery(
    climateLogsQueryOptions({ clinicId, page, limit: DEFAULT_LIMIT })
  )

  return (
    <div className="space-y-4">
      {canWrite ? <ClimateForm clinicId={clinicId} /> : null}
      {isError ? (
        <p className="text-sm text-red-600">Không tải được nhật ký.</p>
      ) : (
        <DataTable
          columns={columns}
          data={data?.data ?? []}
          loading={isLoading}
          classNameTable="!space-y-0 border-0 !p-0 shadow-none"
          pageIndex={page - 1}
          pageCount={Math.max(data?.meta.totalPages ?? 0, 1)}
          onPageChange={(next) => setPage(next + 1)}
        />
      )}
    </div>
  )
}
