import { Loader2, Printer, RotateCcw, Save } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { MedicalCaseSaveMessage } from "./use-medical-case"

interface Props {
  isSaving: boolean
  saveMessage: MedicalCaseSaveMessage | null
  onSave: () => void
  onReset: () => void
}

export function MedicalCaseActionBar({
  isSaving,
  saveMessage,
  onSave,
  onReset,
}: Props) {
  return (
    <>
      {/* ============ ACTION BAR ============ */}
      <div
        className="mc-action-bar"
        style={{ maxWidth: 860, margin: "0 auto", padding: "12px 0" }}
      >
        <Button
          variant="outline"
          onClick={() => window.print()}
          className="gap-2"
          disabled={isSaving}
        >
          <Printer className="h-4 w-4" />
          In bệnh án
        </Button>
        <Button
          variant="outline"
          onClick={onReset}
          className="gap-2 text-orange-600 hover:text-orange-700"
          disabled={isSaving}
        >
          <RotateCcw className="h-4 w-4" />
          Đặt lại
        </Button>
        <Button
          onClick={onSave}
          className="gap-2 bg-emerald-800 text-white hover:bg-primary"
          disabled={isSaving}
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {isSaving ? "Đang lưu..." : "Lưu bệnh án"}
        </Button>
      </div>
      {saveMessage && (
        <div
          style={{
            maxWidth: 860,
            margin: "0 auto",
            padding: "8px 16px",
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 500,
            textAlign: "center",
            backgroundColor:
              saveMessage.type === "success" ? "#ecfdf5" : "#fef2f2",
            color: saveMessage.type === "success" ? "#065f46" : "#991b1b",
            border: `1px solid ${saveMessage.type === "success" ? "#a7f3d0" : "#fecaca"}`,
          }}
        >
          {saveMessage.text}
        </div>
      )}
    </>
  )
}
