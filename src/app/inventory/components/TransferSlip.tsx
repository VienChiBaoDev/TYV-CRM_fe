import { createPortal } from "react-dom"

import { formatDateVi, formatIsoDateToVi } from "@/lib/date-vi"
import {
  CABINET_LOCATION_OPTIONS,
  WAREHOUSE_LOCATION_LABEL,
} from "../data/warehouse-locations"
import type { StockTransfer } from "../services/inventory-api"
import "./transfer-slip-print.css"

const MIN_ROWS = 5
const SIGNERS = ["Người tạo phiếu", "Người giao (kho chính)", "Người nhận (tủ)"]

/** Bản in gắn cuối <body>: ẩn trên màn hình, chỉ hiện khi in. */
export function TransferSlipPrintSheet({
  transfer,
}: {
  transfer: StockTransfer
}) {
  // Phiếu nháp chưa có ngày xuất nên lấy ngày in; in lại phiếu đã xuất thì giữ ngày xuất thật.
  const issuedOn = formatDateVi(
    transfer.postedAt ? new Date(transfer.postedAt) : new Date()
  )
  const blankRows = Math.max(MIN_ROWS - transfer.lines.length, 0)

  return createPortal(
    <div id="transfer-slip-print">
      <h1>PHIẾU XUẤT KHO</h1>

      <table>
        <tbody>
          <tr className="head">
            <td className="label">Số phiếu</td>
            <td>{issuedOn.slice(-2)} - ............</td>
            <td className="label">Ngày xuất</td>
            <td>{issuedOn}</td>
          </tr>
          <tr>
            <td>Nơi xuất</td>
            <td>{WAREHOUSE_LOCATION_LABEL[transfer.fromLocation.code]}</td>
            <td>Nơi nhận</td>
            <td>
              {CABINET_LOCATION_OPTIONS.map(({ value, label }) => (
                <div key={value}>
                  {value === transfer.toLocation.code ? "☑" : "☐"} {label}
                </div>
              ))}
            </td>
          </tr>
        </tbody>
      </table>

      <table>
        <thead>
          <tr className="head">
            <th className="no">TT</th>
            <th>Tên</th>
            <th className="col">Lô</th>
            <th className="col">HSD</th>
            <th className="col">Số lượng</th>
          </tr>
        </thead>
        <tbody>
          {transfer.lines.map((line, index) => (
            <tr key={line.id}>
              <td>{index + 1}</td>
              <td>{line.medicineName}</td>
              <td>{line.lotNumber}</td>
              <td>{line.expiresAt ? formatIsoDateToVi(line.expiresAt) : ""}</td>
              <td>
                {line.quantity.toLocaleString("vi-VN")} {line.unit}
              </td>
            </tr>
          ))}
          {Array.from({ length: blankRows }, (_, index) => (
            <tr key={index}>
              <td>{transfer.lines.length + index + 1}</td>
              <td />
              <td />
              <td />
              <td />
            </tr>
          ))}
        </tbody>
      </table>

      <table className="sign">
        <thead>
          <tr className="head">
            {SIGNERS.map((signer) => (
              <th key={signer}>{signer}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {SIGNERS.map((signer) => (
              <td key={signer}>Ký, họ tên</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>,
    document.body
  )
}
