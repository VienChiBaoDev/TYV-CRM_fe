import { FollowUpBadge } from "@/app/dashboard/components/ui/StatusBadge"
import { formatIsoDateToVi } from "@/app/medical-records/constants/visit-form"
import { DataTable } from "@/components/data-table/data-table"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FOLLOW_UP_SCHEDULE_STATUS } from "@/constants/common"
import { urlPaths } from "@/constants/urlPaths"
import { useActiveClinic } from "@/hooks/use-active-clinic"
import { DEFAULT_LIMIT } from "@/types/pagination"
import { useQuery } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import type { FollowUpSchedule } from "../interfaces/StandardMedicalRecord"
import {
  overdueFollowUpsQueryOptions,
  upcomingFollowUpsQueryOptions,
} from "../queries/follow-up-query"
import type { FollowUpListTab } from "../types/follow-up-tab"
import { QuickScheduleDialog } from "./QuickScheduleDialog"
import { RescheduleFollowUpDialog } from "./RescheduleFollowUpDialog"

export const UPCOMING_DAYS_AHEAD = 7

function useFollowUpListQuery(
  tab: FollowUpListTab,
  clinicId: string | undefined,
  page: number
) {
  const listParams = {
    clinicId,
    page,
    limit: DEFAULT_LIMIT,
  }

  const upcoming = useQuery({
    ...upcomingFollowUpsQueryOptions({
      ...listParams,
      daysAhead: UPCOMING_DAYS_AHEAD,
    }),
    enabled: tab === "upcoming" && Boolean(clinicId),
  })

  const overdue = useQuery({
    ...overdueFollowUpsQueryOptions(listParams),
    enabled: tab === "overdue" && Boolean(clinicId),
  })

  return tab === "upcoming" ? upcoming : overdue
}

function buildColumns(
  tab: FollowUpListTab,
  onReschedule: (row: FollowUpSchedule) => void,
  onQuickSchedule: (row: FollowUpSchedule) => void
): ColumnDef<FollowUpSchedule>[] {
  return [
    {
      accessorKey: "name",
      header: "Tên bệnh nhân",
      cell: ({ row }) => (
        <Link to={urlPaths.medicalRecords(row.original.patientId)}>
          {row.original.name}
        </Link>
      ),
    },
    {
      accessorKey: "followUpAppointmentDate",
      header: "Hạn tái khám",
      cell: ({ row }) => {
        const dateLabel = formatIsoDateToVi(
          row.original.effectiveFollowUpDate ||
            row.original.followUpAppointmentDate
        )
        if (tab === "overdue" && row.original.overdueDays > 0) {
          return (
            <div className="flex flex-col items-start gap-1">
              <span>{dateLabel}</span>
              <FollowUpBadge overdueDays={row.original.overdueDays} />
            </div>
          )
        }
        return dateLabel
      },
    },
    {
      accessorKey: "rescheduledFollowUpDate",
      header: "Lịch đổi",
      cell: ({ row }) =>
        row.original.rescheduledFollowUpDate
          ? formatIsoDateToVi(row.original.rescheduledFollowUpDate)
          : "—",
    },
    {
      accessorKey: "rescheduleNote",
      header: "Ghi chú đổi lịch",
      cell: ({ row }) => row.original.rescheduleNote ?? "—",
    },
    { accessorKey: "physicianInCharge", header: "Bác sĩ phụ trách" },
    { accessorKey: "facility", header: "Cơ sở" },
    {
      accessorKey: "status",
      header: "Trạng thái",
      cell: ({ row }) => {
        const status =
          FOLLOW_UP_SCHEDULE_STATUS[
            row.original.status as keyof typeof FOLLOW_UP_SCHEDULE_STATUS
          ]
        return status ? (
          <span className={status.className}>{status.name}</span>
        ) : null
      },
    },
    {
      id: "actions",
      header: "Thao tác",
      cell: ({ row }) => {
        const isScheduled = row.original.status === 1

        return (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={isScheduled}
              title={
                isScheduled
                  ? "Đã đặt lịch — hủy lịch hẹn trên lịch trước"
                  : undefined
              }
              onClick={() => onReschedule(row.original)}
            >
              Đổi lịch
            </Button>
            <Button
              size="sm"
              disabled={isScheduled}
              onClick={() => onQuickSchedule(row.original)}
            >
              Đặt nhanh
            </Button>
          </div>
        )
      },
    },
  ]
}

interface FollowUpScheduleProps {
  tab: FollowUpListTab
  onTabChange: (tab: FollowUpListTab) => void
}

export function FollowUpSchedule({ tab, onTabChange }: FollowUpScheduleProps) {
  const { activeClinicId } = useActiveClinic()
  const [page, setPage] = useState(1)
  const [selectedRow, setSelectedRow] = useState<FollowUpSchedule | null>(null)
  const [rescheduleRow, setRescheduleRow] = useState<FollowUpSchedule | null>(
    null
  )

  const [prevClinicId, setPrevClinicId] = useState(activeClinicId)
  if (prevClinicId !== activeClinicId) {
    setPrevClinicId(activeClinicId)
    setPage(1)
  }

  const { data, isLoading } = useFollowUpListQuery(
    tab,
    activeClinicId ?? undefined,
    page
  )

  const rows = data?.data ?? []
  const pageCount = Math.max(data?.meta.totalPages ?? 0, 1)

  const columns = useMemo(
    () => buildColumns(tab, setRescheduleRow, setSelectedRow),
    [tab]
  )

  return (
    <>
      <Tabs
        value={tab}
        onValueChange={(value) => {
          onTabChange(value as FollowUpListTab)
          setPage(1)
        }}
        className="mb-4"
      >
        <TabsList>
          <TabsTrigger value="upcoming">Sắp đến hạn</TabsTrigger>
          <TabsTrigger value="overdue">Quá hạn</TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming" className="mt-4">
          <FollowUpTable
            title={`Bệnh nhân sắp đến hạn tái khám (${UPCOMING_DAYS_AHEAD} ngày tới)`}
            columns={columns}
            rows={rows}
            loading={isLoading}
            page={page}
            pageCount={pageCount}
            onPageChange={setPage}
          />
        </TabsContent>
        <TabsContent value="overdue" className="mt-4">
          <FollowUpTable
            title="Bệnh nhân quá hạn tái khám"
            columns={columns}
            rows={rows}
            loading={isLoading}
            page={page}
            pageCount={pageCount}
            onPageChange={setPage}
          />
        </TabsContent>
      </Tabs>

      {selectedRow && (
        <QuickScheduleDialog
          open={Boolean(selectedRow)}
          onOpenChange={(open) => !open && setSelectedRow(null)}
          row={selectedRow}
        />
      )}

      {rescheduleRow && (
        <RescheduleFollowUpDialog
          open={Boolean(rescheduleRow)}
          onOpenChange={(open) => !open && setRescheduleRow(null)}
          row={rescheduleRow}
        />
      )}
    </>
  )
}

function FollowUpTable({
  title,
  columns,
  rows,
  loading,
  page,
  pageCount,
  onPageChange,
}: {
  title: string
  columns: ColumnDef<FollowUpSchedule>[]
  rows: FollowUpSchedule[]
  loading: boolean
  page: number
  pageCount: number
  onPageChange: (page: number) => void
}) {
  return (
    <DataTable
      title={title}
      columns={columns}
      data={rows}
      loading={loading}
      pageIndex={page - 1}
      pageCount={pageCount}
      onPageChange={(nextPageIndex) => onPageChange(nextPageIndex + 1)}
      classNameTable="shadow-xl"
    />
  )
}
