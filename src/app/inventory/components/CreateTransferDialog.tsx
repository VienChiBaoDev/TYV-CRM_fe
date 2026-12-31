import { useQuery } from "@tanstack/react-query"
import { useState } from "react"

import { DialogCommon } from "@/components/UiCustom/DialogCommon"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"

import {
  canTransferToCabinet,
  isCabinetLocation,
} from "../data/warehouse-locations"
import { useCreateStockTransferMutation } from "../hooks/use-inventory-mutations"
import {
  stockQueryOptions,
  warehouseLocationsQueryOptions,
} from "../queries/inventory-query"

interface CreateTransferDialogProps {
  clinicId: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: (id: string) => void
}

export function CreateTransferDialog({
  clinicId,
  open,
  onOpenChange,
  onCreated,
}: CreateTransferDialogProps) {
  const { data: locations } = useQuery({
    ...warehouseLocationsQueryOptions(clinicId),
    enabled: open,
  })
  const { data: mainStock } = useQuery({
    ...stockQueryOptions({ clinicId, locationCode: "MAIN" }),
    enabled: open,
  })
  const mutation = useCreateStockTransferMutation()
  const cabinets = (locations ?? []).filter((row) =>
    isCabinetLocation(row.code)
  )
  const [toLocationId, setToLocationId] = useState("")
  const [note, setNote] = useState("")
  const [lotId, setLotId] = useState("")
  const [qty, setQty] = useState("")
  const [lines, setLines] = useState<
    { sourceLotId: string; quantity: number; label: string }[]
  >([])

  const destCode = cabinets.find((row) => row.id === toLocationId)?.code
  const lots =
    destCode == null
      ? []
      : (mainStock ?? []).filter(
          (row) =>
            row.availableQuantity > 0 &&
            canTransferToCabinet(row.kind, destCode)
        )

  const reset = () => {
    setToLocationId("")
    setNote("")
    setLotId("")
    setQty("")
    setLines([])
  }

  const selectedLot = lots.find((row) => row.lotId === lotId)
  const addLine = () => {
    const quantity = Number(qty)
    if (!selectedLot || !(quantity > 0)) return
    if (lines.some((line) => line.sourceLotId === selectedLot.lotId)) return
    setLines((prev) => [
      ...prev,
      {
        sourceLotId: selectedLot.lotId,
        quantity,
        label: `${selectedLot.name} · ${selectedLot.lotNumber} · ${quantity.toLocaleString("vi-VN")} ${selectedLot.unit}`,
      },
    ])
    setLotId("")
    setQty("")
  }

  return (
    <DialogCommon
      open={open}
      onOpenChange={(next) => {
        if (!next) reset()
        onOpenChange(next)
      }}
      title="Tạo phiếu xuất kho"
      description="Chuyển từ kho chính sang tủ. Ký/scan rồi mới bấm xuất."
      submitText="Tạo phiếu"
      loading={mutation.isPending}
      onSubmit={() => {
        if (!toLocationId || lines.length === 0) {
          toast.error("Chọn tủ đích và thêm ít nhất một dòng.")
          return
        }
        mutation.mutate(
          {
            clinicId,
            toLocationId,
            note: note.trim() || undefined,
            lines: lines.map(({ sourceLotId, quantity }) => ({
              sourceLotId,
              quantity,
            })),
          },
          {
            onSuccess: (row) => {
              reset()
              onOpenChange(false)
              onCreated(row.id)
            },
          }
        )
      }}
    >
      <div className="space-y-3">
        <div className="space-y-1">
          <Label>Tủ đích</Label>
          <Select
            value={toLocationId}
            onValueChange={(id) => {
              setToLocationId(id)
              setLines([])
              setLotId("")
              setQty("")
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Chọn tủ" />
            </SelectTrigger>
            <SelectContent>
              {cabinets.map((row) => (
                <SelectItem key={row.id} value={row.id}>
                  {row.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_7rem_auto]">
          <Select
            value={lotId}
            onValueChange={setLotId}
            disabled={!toLocationId}
          >
            <SelectTrigger>
              <SelectValue
                placeholder={
                  toLocationId ? "Lô kho chính" : "Chọn tủ đích trước"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {lots.map((row) => (
                <SelectItem key={row.lotId} value={row.lotId}>
                  {row.name} · {row.lotNumber} · còn{" "}
                  {row.availableQuantity.toLocaleString("vi-VN")} {row.unit}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            type="number"
            min={0.001}
            step="any"
            value={qty}
            onChange={(event) => setQty(event.target.value)}
            placeholder={
              selectedLot ? `Tối đa ${selectedLot.availableQuantity}` : "SL"
            }
          />
          <Button type="button" variant="outline" onClick={addLine}>
            Thêm dòng
          </Button>
        </div>
        {lines.length > 0 ? (
          <ul className="space-y-1 text-sm">
            {lines.map((line) => (
              <li
                key={line.sourceLotId}
                className="flex items-center justify-between gap-2"
              >
                <span>{line.label}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setLines((prev) =>
                      prev.filter((row) => row.sourceLotId !== line.sourceLotId)
                    )
                  }
                >
                  Xoá
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">Chưa có dòng xuất.</p>
        )}
        <div className="space-y-1">
          <Label htmlFor="transfer-note">Ghi chú</Label>
          <Textarea
            id="transfer-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={2}
          />
        </div>
      </div>
    </DialogCommon>
  )
}
