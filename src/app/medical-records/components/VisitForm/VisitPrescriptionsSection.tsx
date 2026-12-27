import { Plus, Sparkles } from "lucide-react"
import { useCallback, useRef } from "react"

import { VisitPrescriptionBlock } from "@/app/medical-records/components/VisitPrescriptionBlock"
import type { VisitPrescription } from "@/app/medical-records/interfaces/types"

import type { useVisitAiTools } from "./use-visit-ai-tools"

interface Props {
  prescriptions: VisitPrescription[]
  onChange: (prescriptions: VisitPrescription[]) => void
  onAdd: () => void
  isSubmittingVisit: boolean
  aiTools: ReturnType<typeof useVisitAiTools>
  isPregnant?: boolean
  onPendingHerbDraftsChange?: (herbNames: string[]) => void
}

export function VisitPrescriptionsSection({
  prescriptions,
  onChange,
  onAdd,
  isSubmittingVisit,
  aiTools,
  isPregnant,
  onPendingHerbDraftsChange,
}: Props) {
  const { isSuggestingAi, aiRationale, handleAiSuggest } = aiTools
  const pendingByIndexRef = useRef<Map<number, string>>(new Map())

  const reportPendingDraft = useCallback(
    (blockIndex: number, herbName: string | null) => {
      if (herbName) pendingByIndexRef.current.set(blockIndex, herbName)
      else pendingByIndexRef.current.delete(blockIndex)
      onPendingHerbDraftsChange?.([...pendingByIndexRef.current.values()])
    },
    [onPendingHerbDraftsChange]
  )

  return (
    <>
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => {
            void handleAiSuggest()
          }}
          disabled={isSuggestingAi || isSubmittingVisit}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          <Sparkles className="h-4 w-4" />
          {isSuggestingAi
            ? "Đang chẩn đoán..."
            : "AI chẩn đoán và kê đơn thuốc"}
        </button>
        {aiRationale && (
          <p className="rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-[11px] leading-relaxed whitespace-pre-wrap text-amber-950">
            <span className="font-semibold">Gợi ý AI: </span>
            {aiRationale}
          </p>
        )}
      </div>

      <div className="space-y-3">
        {prescriptions.map((prescription, index) => (
          <VisitPrescriptionBlock
            key={index}
            index={index}
            value={prescription}
            allPrescriptions={prescriptions}
            canRemove={prescriptions.length > 1}
            isPregnant={isPregnant}
            onChange={(next) =>
              onChange(
                prescriptions.map((item, i) => (i === index ? next : item))
              )
            }
            onRemove={() =>
              onChange(prescriptions.filter((_, i) => i !== index))
            }
            onPendingHerbDraftChange={(herbName) =>
              reportPendingDraft(index, herbName)
            }
          />
        ))}

        <button
          type="button"
          onClick={onAdd}
          className="flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <Plus className="h-4 w-4" />
          Thêm bài thuốc
        </button>
      </div>
    </>
  )
}
