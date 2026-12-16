import { Printer } from "lucide-react"

import { useMedicalRecordContext } from "@/app/medical-records/hooks/use-medical-record-context"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ExamSlipDocument } from "./ExamSlipPrintSheet"
import { printExamSlip } from "./print-exam-slip"

/** Tab "Phiếu khám bệnh": xem trước phiếu của lần khám đang chọn, in ngay tại tab. */
export function ExamSlipTab() {
  const { activePatient, activeVisit, setSelectedVisitIndex } =
    useMedicalRecordContext()

  const visits = activePatient.visits
  // Chỉ số đã được giới hạn trong danh sách, khớp với lần khám đang hiển thị
  const activeIndex = activeVisit ? visits.indexOf(activeVisit) : 0

  return (
    <div className="exam-slip-preview space-y-3">
      <div className="mx-auto flex w-[210mm] max-w-full flex-wrap items-center justify-between gap-2">
        {visits.length > 0 ? (
          <Select
            value={String(activeIndex)}
            onValueChange={(value) => setSelectedVisitIndex(Number(value))}
          >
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
            Khách chưa có lần khám nào, phiếu để trống phần khám.
          </p>
        )}

        <Button
          variant="outline"
          onClick={printExamSlip}
          className="h-9 gap-1.5 text-xs font-bold"
        >
          <Printer className="h-4 w-4" />
          In phiếu khám bệnh
        </Button>
      </div>

      {/* Tờ A4 với lề giống bản in */}
      <div className="overflow-x-auto pb-2">
        <div className="mx-auto min-h-[297mm] w-[210mm] border border-slate-200 bg-white px-[17mm] py-[15mm] shadow-sm">
          <ExamSlipDocument patient={activePatient} visit={activeVisit} />
        </div>
      </div>
    </div>
  )
}
