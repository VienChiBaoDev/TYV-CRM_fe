import { Loader2, Printer, RotateCcw, Save } from "lucide-react"

import { useMedicalRecordContext } from "@/app/medical-records/hooks/use-medical-record-context"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ExamSlipDocument } from "./ExamSlipDocument"
import { useExamSlip, type ExamSlipSavedInfo } from "./use-exam-slip"

function formatSavedAt(iso: string): string {
  return new Date(iso).toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

function SaveStatus({
  isDirty,
  savedInfo,
}: {
  isDirty: boolean
  savedInfo: ExamSlipSavedInfo | null
}) {
  if (isDirty) {
    return (
      <span className="text-xs font-medium text-amber-600">
        Có thay đổi chưa lưu
      </span>
    )
  }
  if (!savedInfo) {
    return (
      <span className="text-xs text-slate-500">
        Chưa lưu: phiếu đang điền sẵn từ lần khám
      </span>
    )
  }
  return (
    <span className="text-xs text-slate-500">
      Đã lưu {formatSavedAt(savedInfo.updatedAt)}
      {savedInfo.updatedByName ? ` · ${savedInfo.updatedByName}` : ""}
    </span>
  )
}

/** Tab "Phiếu khám bệnh": sửa tay trên phiếu, lưu theo từng lần khám và in. */
export function ExamSlipTab() {
  const { activePatient, activeVisit, setSelectedVisitIndex } =
    useMedicalRecordContext()
  const {
    data,
    set,
    canSave,
    isLoading,
    isSaving,
    isDirty,
    savedInfo,
    handleSave,
    handleRefill,
  } = useExamSlip()

  const visits = activePatient.visits
  // Chỉ số đã được giới hạn trong danh sách, khớp với lần khám đang hiển thị
  const activeIndex = activeVisit ? visits.indexOf(activeVisit) : 0

  const changeVisit = (value: string) => {
    if (
      isDirty &&
      !confirm("Phiếu có thay đổi chưa lưu. Chuyển lần khám và bỏ thay đổi?")
    ) {
      return
    }
    setSelectedVisitIndex(Number(value))
  }

  return (
    <div className="space-y-3">
      <div className="mx-auto flex w-[210mm] max-w-full flex-wrap items-center gap-2">
        {visits.length > 0 ? (
          <Select value={String(activeIndex)} onValueChange={changeVisit}>
            <SelectTrigger
              aria-label="Chọn lần khám"
              className="h-9 w-64 bg-white text-sm"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {visits.map((visit, index) => (
                <SelectItem key={visit.id} value={String(index)}>
                  Lần {visit.visitNumber} · {visit.date} · {visit.status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <p className="text-sm text-slate-500">
            Khách chưa có lần khám nào: phiếu chỉ in được, chưa lưu được.
          </p>
        )}

        {canSave && !isLoading && (
          <SaveStatus isDirty={isDirty} savedInfo={savedInfo} />
        )}

        <div className="ml-auto flex gap-2">
          <Button
            variant="outline"
            onClick={handleRefill}
            disabled={isLoading || isSaving}
            className="h-9 gap-1.5 text-xs font-bold text-orange-600 hover:text-orange-700"
          >
            <RotateCcw className="h-4 w-4" />
            Điền lại từ lần khám
          </Button>
          <Button
            variant="outline"
            onClick={() => window.print()}
            disabled={isLoading}
            className="h-9 gap-1.5 text-xs font-bold"
          >
            <Printer className="h-4 w-4" />
            In phiếu
          </Button>
          {canSave && (
            <Button
              onClick={handleSave}
              disabled={isLoading || isSaving || !isDirty}
              className="h-9 gap-1.5 bg-emerald-800 text-xs font-bold text-white hover:bg-primary"
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {isSaving ? "Đang lưu..." : "Lưu phiếu"}
            </Button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="flex min-h-[300px] items-center justify-center gap-3 text-slate-500">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-700" />
          Đang tải phiếu khám bệnh...
        </div>
      ) : (
        /* Tờ A4 với lề giống bản in */
        <div className="overflow-x-auto pb-2">
          <div className="exam-slip-sheet mx-auto min-h-[297mm] w-[210mm] border border-slate-200 bg-white px-[17mm] py-[15mm] shadow-sm">
            <ExamSlipDocument data={data} set={set} />
          </div>
        </div>
      )}
    </div>
  )
}
