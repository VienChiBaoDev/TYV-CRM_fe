import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"

import type { MedicineKind } from "@/app/medicines/data/medicine-kinds"
import { DataTable } from "@/components/data-table/data-table"
import { FormInput } from "@/components/FieldCustom/FormInput"
import { FormSelect } from "@/components/FieldCustom/FormSelect"
import { FormTextarea } from "@/components/FieldCustom/FormTextarea"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { PERMISSIONS } from "@/constants/permissions"
import { useStaffPickerOptions } from "@/hooks/use-staff-picker-options"
import { formatDatetimeVi } from "@/lib/date-vi"
import { useCan } from "@/lib/permissions"
import { useAuthStore } from "@/stores/auth-store"
import { DEFAULT_LIMIT } from "@/types/pagination"
import { useCreateStocktakeMutation } from "../hooks/use-inventory-mutations"
import {
  stocktakeLotsQueryOptions,
  stocktakesQueryOptions,
} from "../queries/inventory-query"
import {
  stocktakeFormSchema,
  type StocktakeFormInput,
  type StocktakeFormValues,
} from "../schemas/inventory-form"
import type { Stocktake, StocktakeLot } from "../services/inventory-api"

const formatNumber = (value: number) => value.toLocaleString("vi-VN")

const columns: ColumnDef<Stocktake>[] = [
  {
    id: "createdAt",
    header: "Thời điểm",
    cell: ({ row }) => formatDatetimeVi(row.original.createdAt),
  },
  { accessorKey: "name", header: "Tên" },
  { accessorKey: "lotNumber", header: "Số lô" },
  {
    id: "theoretical",
    header: "Lý thuyết",
    cell: ({ row }) =>
      `${formatNumber(row.original.theoretical)} ${row.original.unit}`,
  },
  {
    id: "actual",
    header: "Thực tế",
    cell: ({ row }) =>
      `${formatNumber(row.original.actual)} ${row.original.unit}`,
  },
  {
    id: "difference",
    header: "Chênh lệch",
    cell: ({ row }) => {
      const value = row.original.difference
      const sign = value > 0 ? "+" : ""
      return `${sign}${formatNumber(value)} ${row.original.unit}`
    },
  },
  { accessorKey: "reason", header: "Lý do" },
  { accessorKey: "performedByName", header: "Người kiểm kê" },
]

function lotLabel(lot: StocktakeLot) {
  const inspection = lot.passedInspection ? "" : " · không đạt kiểm nghiệm"
  return `${lot.name} · ${lot.lotNumber} · còn ${formatNumber(lot.remainingQuantity)} ${lot.unit}${inspection}`
}

function StocktakeForm({
  clinicId,
  kind,
}: {
  clinicId: string
  kind?: MedicineKind
}) {
  const currentUserId = useAuthStore((state) => state.user?.id) ?? ""
  const { staffOptions } = useStaffPickerOptions()
  const mutation = useCreateStocktakeMutation()
  const { data: lots = [] } = useQuery(
    stocktakeLotsQueryOptions({ clinicId, kind })
  )
  const form = useForm<StocktakeFormInput, unknown, StocktakeFormValues>({
    resolver: zodResolver(stocktakeFormSchema),
    defaultValues: {
      lotId: "",
      actual: "",
      reason: "",
      performedById: currentUserId,
    },
  })
  const lotId = useWatch({ control: form.control, name: "lotId" })
  const actual = useWatch({ control: form.control, name: "actual" })
  const selected = lots.find((lot) => lot.lotId === lotId)
  const counted = actual === "" || actual == null ? null : Number(actual)
  const difference =
    selected && counted != null && Number.isFinite(counted)
      ? counted - selected.remainingQuantity
      : null

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit((values) =>
          mutation.mutate(
            { clinicId, ...values },
            {
              onSuccess: () =>
                form.reset({
                  lotId: "",
                  actual: "",
                  reason: "",
                  performedById: values.performedById,
                }),
            }
          )
        )}
        className="rounded-lg border border-slate-200 bg-white p-4"
      >
        <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <FormSelect
            control={form.control}
            name="lotId"
            label="Lô"
            placeholder="Chọn lô"
            options={lots.map((lot) => ({
              value: lot.lotId,
              label: lotLabel(lot),
            }))}
            required
          />
          <FormInput
            control={form.control}
            name="actual"
            type="number"
            label="Tồn thực tế"
            required
          />
          <FormSelect
            control={form.control}
            name="performedById"
            label="Người kiểm kê"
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
        <div className="mt-3">
          <FormTextarea
            control={form.control}
            name="reason"
            label="Lý do"
            placeholder="Vì sao tồn thực tế khác tồn lý thuyết"
            rows={2}
            required
          />
        </div>
        {selected ? (
          <p className="mt-2 text-xs text-slate-600">
            Tồn lý thuyết {formatNumber(selected.remainingQuantity)}{" "}
            {selected.unit}
            {difference != null
              ? ` · Chênh lệch ${difference > 0 ? "+" : ""}${formatNumber(difference)} ${selected.unit}`
              : ""}
          </p>
        ) : (
          <p className="mt-2 text-xs text-slate-500">
            Chênh lệch = tồn thực tế − tồn lý thuyết. Lưu xong, tồn lô thành số
            vừa đếm.
          </p>
        )}
      </form>
    </Form>
  )
}

export function StocktakeTab({
  clinicId,
  kind,
  search,
}: {
  clinicId: string
  kind?: MedicineKind
  search?: string
}) {
  const canWrite = useCan(PERMISSIONS.INVENTORY_WRITE)
  const [page, setPage] = useState(1)
  const { data, isLoading, isError } = useQuery(
    stocktakesQueryOptions({
      clinicId,
      kind,
      search,
      page,
      limit: DEFAULT_LIMIT,
    })
  )

  return (
    <div className="space-y-4">
      {canWrite ? <StocktakeForm clinicId={clinicId} kind={kind} /> : null}
      {isError ? (
        <p className="text-sm text-red-600">Không tải được lịch sử kiểm kê.</p>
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
