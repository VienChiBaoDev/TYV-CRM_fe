import { useState, type ReactNode } from "react"
import { useQuery } from "@tanstack/react-query"
import { Search } from "lucide-react"

import { DatePickerFieldIso } from "@/components/FieldCustom/DatePickerField"
import { MoneyInput } from "@/components/FieldCustom/MoneyInput"
import { SelectField } from "@/components/FieldCustom/SelectField"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useStaffPickerOptions } from "@/hooks/use-staff-picker-options"
import { bankAccountOptionsQueryOptions } from "@/queries/bank-account-query"
import { clinicOptionsQueryOptions } from "@/queries/clinic-query"
import type { RevenueParams } from "../types/revenue"

const PRESETS = [
  { id: "today", label: "Hôm nay" },
  { id: "thisWeek", label: "Tuần này" },
  { id: "thisMonth", label: "Tháng này" },
  { id: "lastMonth", label: "Tháng trước" },
] as const

const TYPE_OPTIONS = [
  { value: "collect", label: "Phiếu thu" },
  { value: "refund", label: "Phiếu hoàn" },
]

const METHOD_OPTIONS = [
  { value: "CASH", label: "Tiền mặt" },
  { value: "BANK_TRANSFER", label: "Chuyển khoản" },
]

interface RevenueFiltersBarProps {
  /** Bộ lọc đã áp dụng (trên URL). Cha đặt `key` theo giá trị này để bản nháp về lại khi URL đổi. */
  params: RevenueParams
  /** Khoảng ngày BE đã áp dụng — hiển thị khi đang dùng preset hoặc mặc định. */
  appliedRange?: { from: string; to: string }
  onApply: (next: RevenueParams) => void
  onReset: () => void
  actions?: ReactNode
}

/** Chỉ gom lựa chọn rồi gửi nguyên cho BE; FE không tự tính ngày hay kiểm hợp lệ. */
export function RevenueFiltersBar({
  params,
  appliedRange,
  onApply,
  onReset,
  actions,
}: RevenueFiltersBarProps) {
  const [draft, setDraft] = useState<RevenueParams>(params)
  const { data: clinics = [] } = useQuery(clinicOptionsQueryOptions())
  const { data: bankAccounts = [] } = useQuery(bankAccountOptionsQueryOptions())
  const { staffOptions } = useStaffPickerOptions()

  const patch = (next: RevenueParams) => setDraft((prev) => ({ ...prev, ...next }))
  const activePreset =
    params.preset ?? (!params.from && !params.to ? "thisMonth" : undefined)
  const shownFrom = draft.from ?? appliedRange?.from ?? ""
  const shownTo = draft.to ?? appliedRange?.to ?? ""

  const setDate = (edge: "from" | "to", value: string) =>
    patch({
      preset: undefined,
      from: edge === "from" ? value : shownFrom,
      to: edge === "to" ? value : shownTo,
    })

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        {PRESETS.map((preset) => (
          <Button
            key={preset.id}
            type="button"
            size="sm"
            className="h-9"
            variant={activePreset === preset.id ? "default" : "outline"}
            onClick={() =>
              onApply({ ...draft, preset: preset.id, from: undefined, to: undefined })
            }
          >
            {preset.label}
          </Button>
        ))}
        <DatePickerFieldIso
          value={shownFrom}
          onChange={(value) => setDate("from", value)}
          placeholder="Từ ngày"
          className="h-9 w-[150px] text-sm"
        />
        <DatePickerFieldIso
          value={shownTo}
          onChange={(value) => setDate("to", value)}
          placeholder="Đến ngày"
          className="h-9 w-[150px] text-sm"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <SelectField
          value={draft.clinicId ?? "all"}
          onChange={(value) => patch({ clinicId: value || "all" })}
          options={[
            { value: "all", label: "Tất cả cơ sở" },
            ...clinics.map((clinic) => ({ value: clinic.id, label: clinic.name })),
          ]}
          className="h-9 w-[160px] text-sm"
        />
        <SelectField
          value={draft.type ?? ""}
          onChange={(value) => patch({ type: value || undefined })}
          options={TYPE_OPTIONS}
          emptyLabel="Tất cả loại phiếu"
          className="h-9 w-[160px] text-sm"
        />
        <SelectField
          value={draft.paymentMethod ?? ""}
          onChange={(value) =>
            patch({
              paymentMethod: value || undefined,
              bankAccountId:
                value === "BANK_TRANSFER" ? draft.bankAccountId : undefined,
            })
          }
          options={METHOD_OPTIONS}
          emptyLabel="Tất cả phương thức"
          className="h-9 w-[170px] text-sm"
        />
        {draft.paymentMethod === "BANK_TRANSFER" && (
          <SelectField
            value={draft.bankAccountId ?? ""}
            onChange={(value) => patch({ bankAccountId: value || undefined })}
            options={bankAccounts.map((account) => ({
              value: account.id,
              label: `${account.bankName} · ${account.accountNumber}`,
            }))}
            emptyLabel="Tất cả tài khoản"
            className="h-9 w-[220px] text-sm"
          />
        )}
        <SelectField
          value={draft.processedById ?? ""}
          onChange={(value) => patch({ processedById: value || undefined })}
          options={staffOptions.map((staff) => ({
            value: staff.id,
            label: staff.fullName,
          }))}
          emptyLabel="Tất cả người thu"
          className="h-9 w-[180px] text-sm"
        />
        <MoneyInput
          value={Number(draft.minAmount) || 0}
          onChange={(value) => patch({ minAmount: value ? String(value) : undefined })}
          placeholder="Số tiền từ"
          className="h-9 w-[130px] text-sm"
        />
        <MoneyInput
          value={Number(draft.maxAmount) || 0}
          onChange={(value) => patch({ maxAmount: value ? String(value) : undefined })}
          placeholder="Số tiền đến"
          className="h-9 w-[130px] text-sm"
        />
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={draft.search ?? ""}
            onChange={(event) => patch({ search: event.target.value || undefined })}
            onKeyDown={(event) => {
              if (event.key === "Enter") onApply(draft)
            }}
            placeholder="Tìm theo tên, SĐT, mã KH, mã phiếu"
            className="h-9 bg-white pl-8 text-sm"
          />
        </div>
        <Button type="button" className="h-9" onClick={() => onApply(draft)}>
          Áp dụng
        </Button>
        <Button type="button" variant="outline" className="h-9" onClick={onReset}>
          Xoá lọc
        </Button>
        {actions}
      </div>
    </div>
  )
}
