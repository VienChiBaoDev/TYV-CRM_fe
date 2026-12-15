import { useQuery } from "@tanstack/react-query"
import type { ColumnDef } from "@tanstack/react-table"
import { useMemo, useState } from "react"
import { Link } from "react-router-dom"

import { DataTable } from "@/components/data-table/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { urlPaths } from "@/constants/urlPaths"
import { formatIsoDateToVi } from "@/lib/date-vi"
import { DEFAULT_LIMIT } from "@/types/pagination"
import { pendingIndicationsQueryOptions } from "../queries/consultant-queue-query"
import type { PendingIndicationVisit } from "../services/consultant-queue-api"
import { AcceptIndicationDialog } from "./AcceptIndicationDialog"
import { DeclineIndicationDialog } from "./DeclineIndicationDialog"

type Action = { kind: "accept" | "decline"; visit: PendingIndicationVisit }

export function PendingIndicationsTab({
  clinicId,
}: {
  clinicId: string | null
}) {
  const [page, setPage] = useState(1)
  const [searchDraft, setSearchDraft] = useState("")
  const [search, setSearch] = useState("")
  const [action, setAction] = useState<Action | null>(null)

  const { data, isLoading } = useQuery(
    pendingIndicationsQueryOptions({
      clinicId: clinicId ?? "",
      page,
      limit: DEFAULT_LIMIT,
      search: search || undefined,
    })
  )
  const rowOffset = (page - 1) * DEFAULT_LIMIT

  const columns = useMemo<ColumnDef<PendingIndicationVisit>[]>(
    () => [
      {
        id: "index",
        header: "#",
        cell: ({ row }) => (
          <span className="text-slate-500">{rowOffset + row.index + 1}</span>
        ),
      },
      {
        id: "visit",
        header: "Lần khám",
        cell: ({ row }) => (
          <div className="text-sm">
            <div className="font-medium text-slate-700">
              {formatIsoDateToVi(row.original.visitDate)}
            </div>
            <div className="text-xs text-slate-400">
              Lần {row.original.visitNumber} · {row.original.doctorName}
            </div>
          </div>
        ),
      },
      {
        id: "patient",
        header: "Khách hàng",
        cell: ({ row }) => (
          <Link
            to={urlPaths.medicalRecords(row.original.patientId)}
            className="block hover:underline"
          >
            <div className="font-medium text-slate-700">
              {row.original.patientName}
            </div>
            <div className="text-xs text-slate-400">
              {row.original.patientCode} · {row.original.patientPhone}
            </div>
          </Link>
        ),
      },
      {
        id: "items",
        header: "Chỉ định",
        cell: ({ row }) => (
          <ul className="space-y-0.5 text-sm">
            {row.original.items.map((item) => (
              <li key={item.id}>
                <span className="font-medium text-slate-700">
                  {item.serviceName}
                </span>
                <span className="text-slate-500">
                  {" "}
                  · {item.sessionCount} buổi
                  {item.minutes ? ` · ${item.minutes} phút` : ""}
                  {item.acupoints ? ` · ${item.acupoints}` : ""}
                </span>
              </li>
            ))}
          </ul>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              onClick={() => setAction({ kind: "accept", visit: row.original })}
            >
              Chốt
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                setAction({ kind: "decline", visit: row.original })
              }
            >
              Không chốt
            </Button>
          </div>
        ),
      },
    ],
    [rowOffset]
  )

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <form
        className="flex max-w-md gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          setSearch(searchDraft.trim())
          setPage(1)
        }}
      >
        <Input
          value={searchDraft}
          onChange={(e) => setSearchDraft(e.target.value)}
          placeholder="Tên, mã KH hoặc SĐT"
          aria-label="Tìm khách hàng"
        />
        <Button type="submit" variant="outline">
          Tìm
        </Button>
      </form>

      <div className="mt-1 min-h-0 flex-1 overflow-auto">
        <DataTable
          columns={columns}
          data={data?.data ?? []}
          loading={isLoading || !clinicId}
          classNameTable="border-0 !p-0 shadow-none"
          pageIndex={page - 1}
          pageCount={Math.max(data?.meta.totalPages ?? 0, 1)}
          onPageChange={(next) => setPage(next + 1)}
        />
      </div>

      {action?.kind === "accept" && (
        <AcceptIndicationDialog
          key={action.visit.visitId}
          visit={action.visit}
          onClose={() => setAction(null)}
        />
      )}
      {action?.kind === "decline" && (
        <DeclineIndicationDialog
          key={action.visit.visitId}
          visit={action.visit}
          onClose={() => setAction(null)}
        />
      )}
    </div>
  )
}
