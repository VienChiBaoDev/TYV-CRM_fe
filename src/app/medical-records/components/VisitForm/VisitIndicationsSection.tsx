import { useQuery } from "@tanstack/react-query"
import { Plus, X } from "lucide-react"
import { useMemo } from "react"

import type { VisitIndication } from "@/app/medical-records/interfaces/types"
import { PHARMACY_SERVICE_CODE } from "@/app/medical-records/mappers/map-patient-service-to-treatment-item"
import { mapCatalogServiceFromApi } from "@/app/treatment-services/mappers/map-service-catalog"
import { catalogServicesQueryOptions } from "@/app/treatment-services/queries/treatment-service-query"
import {
  CATALOG_SERVICE_STATUS,
  SERVICE_ITEM_TYPE,
} from "@/app/treatment-services/types/treatment-service"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { ServiceCatalogCombobox } from "../Services/ServiceCatalogCombobox"
import { fieldLabelClassName } from "./visit-form-config"

const DEFAULT_MINUTES = 30
const GRID =
  "grid grid-cols-[minmax(180px,2fr)_minmax(160px,3fr)_72px_72px_minmax(140px,3fr)_36px] items-center gap-2"

function emptyVisitIndication(): VisitIndication {
  return {
    catalogServiceId: "",
    acupoints: "",
    minutes: DEFAULT_MINUTES,
    sessionCount: 1,
    note: "",
  }
}

const isLocked = (item: VisitIndication) =>
  item.status === "ACCEPTED" || item.status === "DECLINED"

interface Props {
  indications: VisitIndication[]
  onChange: (next: VisitIndication[]) => void
}

/** Bác sĩ chỉ định thủ thuật (dịch vụ lẻ); cố vấn chốt thành dịch vụ / combo ở trang Cố vấn */
export function VisitIndicationsSection({ indications, onChange }: Props) {
  const { data: servicesApi = [] } = useQuery(
    catalogServicesQueryOptions({
      status: CATALOG_SERVICE_STATUS.ACTIVE,
      itemType: SERVICE_ITEM_TYPE.SERVICE,
    })
  )
  const services = useMemo(
    () =>
      servicesApi
        .map(mapCatalogServiceFromApi)
        .filter((service) => service.code !== PHARMACY_SERVICE_CODE),
    [servicesApi]
  )

  const update = (index: number, patch: Partial<VisitIndication>) =>
    onChange(
      indications.map((item, i) => (i === index ? { ...item, ...patch } : item))
    )

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <span className={cn(fieldLabelClassName, "mb-2 text-emerald-800")}>
        Chỉ định trị liệu
      </span>

      {indications.length > 0 && (
        <div className="overflow-x-auto">
          <div className="min-w-[760px] space-y-2">
            <div className={cn(GRID, "text-[11px] text-slate-500")}>
              <span>Thủ thuật</span>
              <span>Huyệt / vùng</span>
              <span>Phút</span>
              <span>Số buổi</span>
              <span>Ghi chú</span>
              <span />
            </div>

            {indications.map((item, index) => {
              if (isLocked(item)) {
                return (
                  <div
                    key={item.id ?? index}
                    className={cn(
                      GRID,
                      "rounded-md bg-white px-2 py-1.5 text-xs"
                    )}
                  >
                    <span className="truncate font-medium">
                      {item.serviceName}
                    </span>
                    <span className="truncate">{item.acupoints || "—"}</span>
                    <span>{item.minutes ?? "—"}</span>
                    <span>{item.sessionCount}</span>
                    <span className="truncate text-slate-500">
                      {item.status === "DECLINED" && item.declineReason
                        ? `Lý do: ${item.declineReason}`
                        : item.note}
                    </span>
                    <Badge
                      variant={
                        item.status === "ACCEPTED" ? "default" : "secondary"
                      }
                      className="justify-self-end px-1.5 text-[10px]"
                    >
                      {item.status === "ACCEPTED" ? "Đã chốt" : "Không chốt"}
                    </Badge>
                  </div>
                )
              }

              return (
                <div key={item.id ?? index} className={GRID}>
                  <ServiceCatalogCombobox
                    services={services}
                    value={item.catalogServiceId}
                    placeholder="Chọn thủ thuật"
                    clearable={false}
                    onChange={(catalogServiceId) =>
                      update(index, { catalogServiceId })
                    }
                    onSelectService={(service) =>
                      update(index, {
                        catalogServiceId: service.id,
                        serviceName: service.name,
                        sessionCount: Math.max(1, service.treatmentCount ?? 1),
                      })
                    }
                  />
                  <Input
                    value={item.acupoints}
                    placeholder="Huyệt / vùng"
                    className="h-9 bg-white"
                    onChange={(e) =>
                      update(index, { acupoints: e.target.value })
                    }
                  />
                  <Input
                    type="number"
                    min={1}
                    aria-label="Số phút"
                    className="h-9 bg-white"
                    value={item.minutes ?? ""}
                    onChange={(e) =>
                      update(index, {
                        minutes: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                  />
                  <Input
                    type="number"
                    min={1}
                    aria-label="Số buổi"
                    className="h-9 bg-white"
                    value={item.sessionCount || ""}
                    onChange={(e) =>
                      update(index, { sessionCount: Number(e.target.value) })
                    }
                  />
                  <Input
                    value={item.note}
                    aria-label="Ghi chú chỉ định"
                    className="h-9 bg-white"
                    onChange={(e) => update(index, { note: e.target.value })}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    aria-label="Bỏ chỉ định"
                    onClick={() =>
                      onChange(indications.filter((_, i) => i !== index))
                    }
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-2 bg-white"
        onClick={() => onChange([...indications, emptyVisitIndication()])}
      >
        <Plus className="size-4" />
        Thêm chỉ định
      </Button>
    </div>
  )
}
