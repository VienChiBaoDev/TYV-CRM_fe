import { SectionCard } from "../../components/ui/SectionCard"
import type { WidgetInput } from "../types"
import { CompactPharmacyCard } from "./CompactPharmacyCard"
import { PharmacyBoard } from "./PharmacyBoard"
import { isCompact, pharmacyData } from "./pharmacy-input"

export function ClinicPharmacyBody({ input }: { input: WidgetInput }) {
  const data = pharmacyData(input)
  if (!data) {
    return (
      <SectionCard title="Phiếu đóng gói thuốc" className="h-full">
        <p className="text-sm text-muted-foreground">
          Chưa có dữ liệu phiếu thuốc.
        </p>
      </SectionCard>
    )
  }
  return isCompact(input) ? (
    <CompactPharmacyCard data={data} />
  ) : (
    <PharmacyBoard data={data} />
  )
}
