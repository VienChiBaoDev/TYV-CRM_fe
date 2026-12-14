import { useCallback, useState } from "react"

import type { Herb } from "@/app/medical-records/interfaces/types"
import {
  DEFAULT_HERB_DECOCTION_ORDER,
  type HerbDecoctionOrder,
} from "@/app/medical-records/constants/herb-decoction"
import {
  buildHerbFromMedicine,
  getDefaultPrescribeUnit,
} from "@/app/medical-records/utils/herb-pricing"
import type { Medicine } from "@/app/medicines/types/medicine"

/**
 * Hook để quản lý bản nháp của công thức dược liệu
 * phục vụ cho việc hiển thị và thao tác trên công thức dược liệu
 */
export function useFormulaHerbDraft() {
  const [herbs, setHerbs] = useState<Herb[]>([])
  const [selectedMedicine, setSelectedMedicineState] =
    useState<Medicine | null>(null)
  const [tempUnit, setTempUnit] = useState("")
  const [tempQuantity, setTempQuantity] = useState<number | "">("")
  const [decoctionOrder, setDecoctionOrder] = useState<HerbDecoctionOrder>(
    DEFAULT_HERB_DECOCTION_ORDER
  )
  const [decoctionPrep, setDecoctionPrep] = useState("")

  // Chọn vị mới thì đơn vị kê về mặc định (g với vị tính theo khối lượng)
  const setSelectedMedicine = useCallback((medicine: Medicine | null) => {
    setSelectedMedicineState(medicine)
    setTempUnit(medicine ? getDefaultPrescribeUnit(medicine.unit) : "")
  }, [])

  const resetDraft = useCallback(() => {
    setSelectedMedicine(null)
    setTempQuantity("")
    setDecoctionOrder(DEFAULT_HERB_DECOCTION_ORDER)
    setDecoctionPrep("")
  }, [setSelectedMedicine])

  const resetAll = useCallback(
    (nextHerbs: Herb[] = []) => {
      setHerbs(nextHerbs)
      resetDraft()
    },
    [resetDraft]
  )

  const quantityNumber = Number(tempQuantity)
  const canAdd =
    !!selectedMedicine && Number.isFinite(quantityNumber) && quantityNumber > 0

  const addHerb = useCallback(() => {
    if (!selectedMedicine || !canAdd) return
    const herb = buildHerbFromMedicine(selectedMedicine, quantityNumber, {
      unit: tempUnit,
      decoctionOrder,
      decoctionPrep,
    })
    setHerbs((prev) => [...prev, herb])
    resetDraft()
  }, [
    selectedMedicine,
    canAdd,
    quantityNumber,
    tempUnit,
    decoctionOrder,
    decoctionPrep,
    resetDraft,
  ])

  const removeHerb = useCallback((index: number) => {
    setHerbs((prev) => prev.filter((_, i) => i !== index))
  }, [])

  return {
    herbs,
    selectedMedicine,
    setSelectedMedicine,
    tempQuantity,
    setTempQuantity,
    tempUnit,
    setTempUnit,
    decoctionOrder,
    setDecoctionOrder,
    decoctionPrep,
    setDecoctionPrep,
    canAdd,
    addHerb,
    removeHerb,
    resetAll,
  }
}
