import type { AdvisorPatientRow } from "../../types/dashboard"

export function Dash() {
  return <span className="text-muted-foreground">—</span>
}

/**
 * Gói đang chạy, nối sau mã khách ở dòng hai của ô "Khách": gói đầu ("{dịch vụ} {còn}/{tổng}") rồi "+n gói" nếu còn gói khác.
 * Tên dịch vụ cắt "…" khi hẹp, còn số buổi và "+n gói" luôn hiện; `title` liệt kê mọi gói.
 */
export function PackagesDetail({
  packages,
}: {
  packages: AdvisorPatientRow["packages"]
}) {
  const [first, ...others] = packages
  if (!first) return null
  return (
    <span
      className="flex min-w-0 flex-1 items-baseline gap-1"
      title={packages
        .map(
          (pkg) =>
            `${pkg.serviceName} ${pkg.remainingSessions}/${pkg.totalSessions}`
        )
        .join("\n")}
    >
      <span aria-hidden="true">·</span>
      <span className="truncate">{first.serviceName}</span>
      <span className="shrink-0 tabular-nums">
        {first.remainingSessions}/{first.totalSessions}
      </span>
      {others.length > 0 ? (
        <span className="shrink-0">+{others.length} gói</span>
      ) : null}
    </span>
  )
}

/** Một dòng của ô hai dòng: nhãn mờ rồi giá trị (hoặc "—" khi chưa có). */
export function LabeledLine({
  label,
  value,
}: {
  label: string
  value: string | null
}) {
  return (
    <p className="truncate" title={value ? `${label} ${value}` : undefined}>
      <span className="text-muted-foreground">{label} </span>
      {value ?? <Dash />}
    </p>
  )
}
