import { Check } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  PHARMACY_STEP_LABEL,
  PHARMACY_STEP_STATE_LABEL,
  type PharmacyStepState,
} from "../constants/pharmacy-steps"
import type { PharmacyItemDetail } from "../services/pharmacy-order-api"

const STATE_DOT: Record<PharmacyStepState, string> = {
  DONE: "border-emerald-600 bg-emerald-600 text-white",
  TODO: "border-sky-600 bg-white text-sky-700 ring-4 ring-sky-100",
  LOCKED: "border-slate-300 bg-white text-slate-400",
}

interface PharmacyStepperProps {
  item: PharmacyItemDetail
  selected: number
  onSelect: (index: number) => void
}

function StepIcon({
  state,
  index,
}: {
  state: PharmacyStepState
  index: number
}) {
  if (state === "DONE") return <Check className="h-3.5 w-3.5" />
  return <span className="text-[11px] font-bold">{index + 1}</span>
}

export function PharmacyStepper({
  item,
  selected,
  onSelect,
}: PharmacyStepperProps) {
  return (
    <ol className="flex items-start overflow-x-auto pb-1">
      {item.steps.map((step, index) => (
        <li key={step.code} className="flex min-w-[88px] flex-1 items-start">
          <button
            type="button"
            disabled={step.state === "LOCKED"}
            onClick={() => onSelect(index)}
            aria-current={selected === index ? "step" : undefined}
            aria-label={`${PHARMACY_STEP_LABEL[step.code]}: ${PHARMACY_STEP_STATE_LABEL[step.state]}`}
            className="group flex w-full flex-col items-center gap-1 disabled:cursor-not-allowed"
          >
            <span className="flex w-full items-center">
              <span
                className={cn(
                  "h-0.5 flex-1",
                  index === 0 ? "invisible" : "bg-slate-200",
                  index > 0 &&
                    item.steps[index - 1].state === "DONE" &&
                    "bg-emerald-500"
                )}
              />
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2",
                  STATE_DOT[step.state],
                  selected === index &&
                    "outline outline-2 outline-offset-2 outline-slate-400"
                )}
              >
                <StepIcon state={step.state} index={index} />
              </span>
              <span
                className={cn(
                  "h-0.5 flex-1",
                  index === item.steps.length - 1
                    ? "invisible"
                    : "bg-slate-200",
                  step.state === "DONE" && "bg-emerald-500"
                )}
              />
            </span>
            <span
              className={cn(
                "text-center text-[11px] leading-tight font-semibold",
                step.state === "LOCKED" ? "text-slate-400" : "text-slate-700"
              )}
            >
              {PHARMACY_STEP_LABEL[step.code]}
            </span>
            <span className="text-[10px] text-slate-500">
              {PHARMACY_STEP_STATE_LABEL[step.state]}
            </span>
          </button>
        </li>
      ))}
    </ol>
  )
}
