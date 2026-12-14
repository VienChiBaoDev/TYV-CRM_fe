import { useQuery } from "@tanstack/react-query"
import { useState, type ErrorInfo } from "react"
import { ErrorBoundary } from "react-error-boundary"

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { DASHBOARD_WIDGET_KEYS } from "@/constants/dashboard-widgets"
import { ROLE_LABEL } from "@/interfaces/auth"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import { formatWeekdayDateVi } from "@/app/dashboard/widgets/format"
import { cn } from "@/lib/utils"
import { clinicOptionsQueryOptions } from "@/queries/clinic-query"
import { useAuthStore } from "@/stores/auth-store"
import { useClinicDashboardData } from "../hooks/use-clinic-dashboard-data"
import { useNow } from "../hooks/use-now"
import { myDashboardQueryOptions } from "../queries/dashboard-query"
import type { DashboardPeriod } from "../types/dashboard"
import { WIDGET_VIEWS } from "../widgets/registry"
import {
  resolveWidgetSize,
  type WidgetInput,
  type WidgetSize,
} from "../widgets/types"
import { bodySpans, SPAN_CLASS } from "./body-spans"
import { DashboardSkeleton } from "./DashboardSkeleton"
import { DashboardHeader } from "./ui/DashboardHeader"
import { KpiTile, type KpiTileProps } from "./ui/KpiTile"

/** Thẻ thay cho một ô vẽ lỗi: chỉ ô đó hỏng, cả dashboard vẫn dùng được. */
const WIDGET_ERROR_FALLBACK = (
  <Alert className="h-full">
    <AlertDescription>Không hiển thị được ô này.</AlertDescription>
  </Alert>
)

function logWidgetError(error: unknown, info: ErrorInfo) {
  console.error("Dashboard widget render failed", error, info.componentStack)
}

/** Chạy hàm của một ô; ô lỗi thì bỏ qua phần đó (ghi log) để một ô hỏng không làm vỡ cả trang. */
function guard<T>(key: string, fallback: T, run: () => T): T {
  try {
    return run()
  } catch (error) {
    console.error(`Dashboard widget "${key}" failed`, error)
    return fallback
  }
}

export function DashboardPage() {
  const user = useAuthStore((state) => state.user)
  const { activeClinicId, activeClinic } = useActiveClinic()
  const clinicOptions = useQuery(clinicOptionsQueryOptions())
  const hasNoClinics =
    clinicOptions.isSuccess && clinicOptions.data.length === 0
  const now = useNow()
  const [period, setPeriod] = useState<DashboardPeriod>("today")
  const [shownPeriod, setShownPeriod] = useState(period)

  const me = useQuery(
    myDashboardQueryOptions({ clinicId: activeClinicId ?? "", period })
  )
  if (me.data && !me.isPlaceholderData && shownPeriod !== period) {
    setShownPeriod(period)
  }

  const widgets = me.data?.widgets ?? []
  const clinic = useClinicDashboardData({ widgets, clinicId: activeClinicId })

  // Ô theo thứ tự danh mục; khoá lạ (BE mới hơn FE) thì bỏ qua.
  const visible = DASHBOARD_WIDGET_KEYS.filter(
    (key) => widgets.includes(key) && WIDGET_VIEWS[key]
  )
  const input: WidgetInput | null =
    me.data && activeClinicId
      ? {
          me: me.data,
          clinic,
          clinicId: activeClinicId,
          period: shownPeriod,
          widgets,
        }
      : null

  const roleLabel = user ? (user.roleName ?? ROLE_LABEL[user.role]) : null
  const eyebrow = roleLabel ? `Dashboard · ${roleLabel}` : "Dashboard"
  const subtitle = [formatWeekdayDateVi(now), activeClinic?.name]
    .filter(Boolean)
    .join(" · ")

  const title = input
    ? (visible
        .map((key) =>
          guard<string | null>(
            key,
            null,
            () => WIDGET_VIEWS[key].headline?.(input) ?? null
          )
        )
        .find((text): text is string => typeof text === "string") ??
      "Dashboard")
    : "Dashboard"
  const hasPeriodic = visible.some((key) => WIDGET_VIEWS[key].periodic)
  // Khoá của ô số gồm khoá ô dashboard, vì hai ô khác nhau có thể có cùng nhãn.
  const tiles: { id: string; props: KpiTileProps }[] = input
    ? visible.flatMap((key) =>
        guard<KpiTileProps[]>(
          key,
          [],
          () => WIDGET_VIEWS[key].tiles?.(input) ?? []
        ).map((props) => ({ id: `${key}:${props.label}`, props }))
      )
    : []
  const bodies = input
    ? visible.flatMap((key) => {
        const view = WIDGET_VIEWS[key]
        return view.Body
          ? [
              {
                key,
                Body: view.Body,
                size: guard<WidgetSize>(key, "full", () =>
                  resolveWidgetSize(view, input)
                ),
              },
            ]
          : []
      })
    : []
  // Lưới 6 cột từ `xl` (1280px): `full` 6, `wide` 4, `narrow` 2 (tỉ lệ 2:1); thân lẻ trong hàng thì giãn cho kín hàng.
  const spans = bodySpans(bodies.map((body) => body.size))
  // Đang tải kỳ hoặc cơ sở mới: số đang hiện là của lần trước.
  const dim = cn("transition-opacity", me.isPlaceholderData && "opacity-60")

  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[2400px] flex-col gap-5 px-4 py-4 md:px-6 md:py-8">
        <DashboardHeader
          eyebrow={eyebrow}
          title={title}
          subtitle={subtitle}
          period={period}
          onPeriodChange={hasPeriodic ? setPeriod : undefined}
        />

        {hasNoClinics ? (
          <p className="text-sm text-muted-foreground">
            Tài khoản chưa được gán cơ sở nào. Liên hệ quản trị viên để được gán
            cơ sở.
          </p>
        ) : me.isError && !me.data ? (
          <Alert className="min-h-14 content-center">
            <AlertTitle>Không tải được dashboard.</AlertTitle>
            <AlertAction className="top-1/2 -translate-y-1/2">
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => void me.refetch()}
              >
                Thử lại
              </Button>
            </AlertAction>
          </Alert>
        ) : !input ? (
          <DashboardSkeleton />
        ) : widgets.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Vai trò của bạn chưa có ô dashboard.
          </p>
        ) : (
          <>
            {tiles.length > 0 ? (
              <div
                aria-busy={me.isPlaceholderData}
                className={cn(
                  "grid [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))] gap-4",
                  dim
                )}
              >
                {tiles.map((tile) => (
                  <KpiTile key={tile.id} {...tile.props} />
                ))}
              </div>
            ) : null}

            {bodies.length > 0 ? (
              <div
                aria-busy={me.isPlaceholderData}
                className={cn(
                  "grid grid-cols-1 items-stretch gap-4 xl:grid-cols-6",
                  dim
                )}
              >
                {bodies.map(({ key, Body }, index) => (
                  <div
                    key={key}
                    className={cn(
                      "min-w-0 [&>*]:h-full",
                      SPAN_CLASS[spans[index]]
                    )}
                  >
                    {/* Dữ liệu mới về (đổi kỳ hoặc tải lại) thì thử vẽ lại ô đã lỗi. */}
                    <ErrorBoundary
                      fallback={WIDGET_ERROR_FALLBACK}
                      onError={logWidgetError}
                      resetKeys={[period, me.dataUpdatedAt]}
                    >
                      <Body input={input} />
                    </ErrorBoundary>
                  </div>
                ))}
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}
