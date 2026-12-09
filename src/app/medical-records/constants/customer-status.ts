export type CustomerStatus =
  | "LEAD"
  | "EXAMINING"
  | "IN_TREATMENT"
  | "COMPLETED"
  | "INACTIVE"

interface CustomerStatusMeta {
  label: string
  /** Tailwind classes cho Badge (nền, chữ, viền). */
  className: string
}

export const CUSTOMER_STATUS_META: Record<CustomerStatus, CustomerStatusMeta> =
  {
    LEAD: {
      label: "Khách mới",
      className: "border-sky-200 bg-sky-50 text-sky-700",
    },
    EXAMINING: {
      label: "Đang khám",
      className: "border-amber-200 bg-amber-50 text-amber-700",
    },
    IN_TREATMENT: {
      label: "Đang điều trị",
      className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    },
    COMPLETED: {
      label: "Hoàn thành",
      className: "border-slate-200 bg-slate-100 text-slate-600",
    },
    INACTIVE: {
      label: "Ngừng theo dõi",
      className: "border-slate-200 bg-slate-50 text-slate-500",
    },
  }

const FALLBACK_META: CustomerStatusMeta = {
  label: "Không rõ",
  className: "border-slate-200 bg-slate-50 text-slate-500",
}

export function getCustomerStatusMeta(status: string): CustomerStatusMeta {
  return CUSTOMER_STATUS_META[status as CustomerStatus] ?? FALLBACK_META
}
