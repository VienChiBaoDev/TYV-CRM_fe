import { createPortal } from "react-dom"

import logoUrl from "../ExamSlip/logo.png"
import type { PrescriptionSlipData } from "./build-prescription-slip"
import "./prescription-slip-print.css"

function Fill({ value, className }: { value?: string; className?: string }) {
  return (
    <span className={className ? `fill ${className}` : "fill"}>
      {value || "\u00a0"}
    </span>
  )
}

function Check({ on, children }: { on: boolean; children: string }) {
  return (
    <span className="check">
      <i className={on ? "on" : ""} />
      {children}
    </span>
  )
}

/** Tờ ĐƠN THUỐC theo mẫu in — chỉ hiển thị, không sửa / không lưu. */
export function PrescriptionSlipDocument({
  data,
}: {
  data: PrescriptionSlipData
}) {
  const rows =
    data.herbs.length > 0
      ? data.herbs
      : [
          {
            name: "",
            lot: "",
            totalQuantity: "",
            decoctionOrder: "",
            note: "",
          },
          {
            name: "",
            lot: "",
            totalQuantity: "",
            decoctionOrder: "",
            note: "",
          },
        ]

  return (
    <div className="rx-slip">
      <header className="head">
        <img src={logoUrl} alt="" className="logo" />
        <div className="clinic">
          <b>PHÒNG KHÁM CHUYÊN KHOA YHCT</b>
          <strong>HOÀ Y VIÊN</strong>
        </div>
      </header>

      <h1 className="title">ĐƠN THUỐC</h1>

      <p className="row">
        Họ tên: <Fill value={data.patientName} />
      </p>
      <p className="row">
        Số CCCD: <Fill value={data.nationalId} className="short" />
      </p>
      <p className="row">
        Ngày sinh: <Fill value={data.birthDate} className="short" />
        Giới tính:
        <Check on={data.gender === "Nam"}>Nam</Check>
        <Check on={data.gender === "Nữ"}>Nữ</Check>
      </p>
      <p className="row">
        Nơi thường trú/ nơi tạm trú/nơi ở hiện tại:{" "}
        <Fill value={data.address} />
      </p>
      <p className="row">
        Số điện thoại liên hệ: <Fill value={data.phone} className="short" />
      </p>
      <p className="row">
        Chẩn đoán: <Fill value={data.diagnosis} />
      </p>
      <p className="row">
        Kê đơn: <Fill value={data.formula} />
      </p>
      <p className="row">
        Liều lượng uống: <Fill value={data.dosage} className="short" />
      </p>
      <p className="row">
        Sản phẩm: <Fill value={data.product} className="short" />
      </p>

      <table>
        <thead>
          <tr>
            <th>TT</th>
            <th>Tên vị thuốc</th>
            <th>Lô</th>
            <th>Tổng SL</th>
            <th>Thứ tự sắc</th>
            <th>Ghi chú</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((herb, index) => (
            <tr key={`${herb.name}-${index}`}>
              <td className="num">{data.herbs.length ? index + 1 : ""}</td>
              <td>{herb.name}</td>
              <td className="lot">{herb.lot}</td>
              <td className="qty">{herb.totalQuantity}</td>
              <td className="order">{herb.decoctionOrder}</td>
              <td>{herb.note}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="sign">
        <div>
          <b>Người bệnh</b>
          <i>(ký và ghi rõ họ tên)</i>
        </div>
        <div>
          <b>Người cấp phát</b>
          <i>(ký và ghi rõ họ tên)</i>
        </div>
        <div>
          <span className="when">
            …, ngày {data.issueDay || "……"} tháng {data.issueMonth || "……"} năm{" "}
            {data.issueYear || "20……"}
          </span>
          <b>Người kê đơn</b>
          <i>(ký và ghi rõ họ tên)</i>
          {data.doctorName ? <b>{data.doctorName}</b> : null}
        </div>
      </div>
    </div>
  )
}

/** Bản in gắn cuối <body>: ẩn trên màn hình, chỉ hiện khi in. */
export function PrescriptionSlipPrintSheet({
  data,
}: {
  data: PrescriptionSlipData | null
}) {
  if (!data) return null
  return createPortal(
    <div id="prescription-slip-print">
      <PrescriptionSlipDocument data={data} />
    </div>,
    document.body
  )
}
