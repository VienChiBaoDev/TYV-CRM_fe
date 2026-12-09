import type { MedicalCaseData } from "./medical-case-types"
import { Field, TextArea } from "./medical-case-fields"

interface Props {
  data: MedicalCaseData
  set: <K extends keyof MedicalCaseData>(
    key: K,
    value: MedicalCaseData[K]
  ) => void
}

export function SectionSummary({ data, set }: Props) {
  return (
    <>
      {/* ======================================================== */}
      {/* PHẦN III: TỔNG KẾT BỆNH ÁN RA VIỆN                     */}
      {/* ======================================================== */}
      <div className="mc-bordered-section">
        <div className="mc-section-title" style={{ marginTop: 0 }}>
          PHẦN III: TỔNG KẾT BỆNH
          <br />
          ÁN RA VIỆN
        </div>

        <div className="mc-row">
          <label>
            <strong>1. Lý do vào viện:</strong>
          </label>
          <Field
            value={data.tk_lyDoVaoVien}
            onChange={(v) => set("tk_lyDoVaoVien", v)}
            className="mc-field-xl"
          />
        </div>

        <div className="mc-row" style={{ marginTop: 4 }}>
          <label>
            <strong>2. Quá trình bệnh lý và diễn biến lâm sàng:</strong>
          </label>
        </div>
        <TextArea
          value={data.tk_quaTrinhBenhLy}
          onChange={(v) => set("tk_quaTrinhBenhLy", v)}
          rows={3}
        />

        <div className="mc-row" style={{ marginTop: 4 }}>
          <label>
            <strong>
              3. Kết quả xét nghiệm cận lâm sàng có giá trị chẩn đoán:
            </strong>
          </label>
        </div>
        <TextArea
          value={data.tk_ketQuaXetNghiem}
          onChange={(v) => set("tk_ketQuaXetNghiem", v)}
          rows={2}
        />

        <div className="mc-row" style={{ marginTop: 4 }}>
          <label>
            <strong>4. Chẩn đoán vào viện:</strong>
          </label>
        </div>
        <div className="mc-indent">
          <div className="mc-row">
            <label>- Theo YHHĐ:</label>
            <Field
              value={data.tk_chanDoanVaoVien_YHHD}
              onChange={(v) => set("tk_chanDoanVaoVien_YHHD", v)}
              className="mc-field-xl"
            />
          </div>
          <div className="mc-row">
            <label>- Theo YHCT:</label>
            <Field
              value={data.tk_chanDoanVaoVien_YHCT}
              onChange={(v) => set("tk_chanDoanVaoVien_YHCT", v)}
              className="mc-field-xl"
            />
          </div>
        </div>

        <div className="mc-row" style={{ marginTop: 4 }}>
          <label>
            <strong>5. Phương pháp điều trị:</strong>
          </label>
        </div>
        <div className="mc-indent">
          <div className="mc-row">
            <label>- Theo YHHĐ:</label>
            <Field
              value={data.tk_phuongPhap_YHHD}
              onChange={(v) => set("tk_phuongPhap_YHHD", v)}
              className="mc-field-xl"
            />
          </div>
          <div className="mc-row">
            <label>- Theo YHCT:</label>
            <Field
              value={data.tk_phuongPhap_YHCT}
              onChange={(v) => set("tk_phuongPhap_YHCT", v)}
              className="mc-field-xl"
            />
          </div>
        </div>

        {/* 6. Kết quả điều trị */}
        <div className="mc-row" style={{ marginTop: 4 }}>
          <label>
            <strong>6. Kết quả điều trị:</strong>
          </label>
          <span className="mc-checkbox-group">
            {[
              "1. Khỏi",
              "2. Đỡ",
              "3. Không đỡ",
              "4. Chuyển viện",
              "5. Tử vong",
            ].map((opt) => (
              <label key={opt} className="mc-result-item">
                <input
                  type="radio"
                  name="tk_ketQuaDieuTri"
                  checked={data.tk_ketQuaDieuTri === opt}
                  onChange={() => set("tk_ketQuaDieuTri", opt)}
                />
                {opt}
              </label>
            ))}
          </span>
        </div>

        {/* 7. Chẩn đoán ra viện */}
        <div className="mc-row" style={{ marginTop: 4 }}>
          <label>
            <strong>7. Chẩn đoán ra viện:</strong>
          </label>
        </div>
        <div className="mc-indent">
          <div className="mc-row">
            <label>- Theo YHHĐ:</label>
            <Field
              value={data.tk_chanDoanRaVien_YHHD}
              onChange={(v) => set("tk_chanDoanRaVien_YHHD", v)}
              className="mc-field-xl"
            />
          </div>
          <div className="mc-row">
            <label>- Theo YHCT:</label>
            <Field
              value={data.tk_chanDoanRaVien_YHCT}
              onChange={(v) => set("tk_chanDoanRaVien_YHCT", v)}
              className="mc-field-xl"
            />
          </div>
        </div>

        {/* 8. Tình trạng người bệnh khi ra viện */}
        <div className="mc-row" style={{ marginTop: 4 }}>
          <label>
            <strong>8. Tình trạng người bệnh khi ra viện:</strong>
          </label>
        </div>
        <TextArea
          value={data.tk_tinhTrangRaVien}
          onChange={(v) => set("tk_tinhTrangRaVien", v)}
          rows={2}
        />

        {/* 9. Thời gian điều trị */}
        <div className="mc-row" style={{ marginTop: 4 }}>
          <label>
            <strong>9. Thời gian điều trị:</strong> Tổng số:
          </label>
          <Field
            value={data.tk_thoiGianDieuTri}
            onChange={(v) => set("tk_thoiGianDieuTri", v)}
            className="mc-field-md"
          />
          <label>ngày; "từ</label>
          <Field
            value={data.tk_tuNgay}
            onChange={(v) => set("tk_tuNgay", v)}
            className="mc-field-lg"
          />
          <label>đến</label>
          <Field
            value={data.tk_denNgay}
            onChange={(v) => set("tk_denNgay", v)}
            className="mc-field-lg"
          />
          <label>"</label>
        </div>

        {/* 10. Hướng điều trị */}
        <div className="mc-row" style={{ marginTop: 4 }}>
          <label>
            <strong>10. Hướng điều trị và các chế độ tiếp:</strong>
          </label>
        </div>
        <TextArea
          value={data.tk_huongDieuTriTiep}
          onChange={(v) => set("tk_huongDieuTriTiep", v)}
          rows={3}
        />
      </div>

      {/* ======================================================== */}
      {/* HỒ SƠ, PHIM, ẢNH + Chữ ký                              */}
      {/* ======================================================== */}
      <div className="mc-doc-signature-layout">
        {/* Bảng hồ sơ bên trái */}
        <div>
          <table className="mc-doc-table" style={{ border: "none" }}>
            <thead>
              <tr>
                <th colSpan={2}>Hồ sơ, phim, ảnh</th>
              </tr>
              <tr>
                <th>Loại</th>
                <th>Số tờ</th>
              </tr>
            </thead>
            <tbody>
              {[
                "X - quang",
                "CT Scanner",
                "Siêu âm",
                "Xét nghiệm",
                "Khác",
                "Toàn bộ hồ sơ",
              ].map((item) => (
                <tr key={item}>
                  <td>- {item}</td>
                  <td>
                    <input
                      type="text"
                      className="mc-field"
                      style={{ width: "100%", borderBottom: "none" }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Chữ ký bên phải */}
        <div className="mc-doc-signature-right">
          <div className="mc-sig-block">
            <div className="sig-title">Người giao hồ sơ:</div>
            <div style={{ height: 40 }} />
            <div className="sig-name-label">
              Họ tên:{" "}
              <Field value="" onChange={() => {}} className="mc-field-md" />
            </div>
          </div>
          <div className="mc-sig-block">
            <div className="sig-title">Người nhận hồ sơ:</div>
            <div style={{ height: 40 }} />
            <div className="sig-name-label">
              Họ tên:{" "}
              <Field value="" onChange={() => {}} className="mc-field-md" />
            </div>
          </div>
          <div className="mc-sig-block">
            <div className="sig-title">Thầy thuốc điều trị:</div>
            <div style={{ height: 50 }} />
            <div className="sig-name-label">
              Họ tên:{" "}
              <Field value="" onChange={() => {}} className="mc-field-md" />
            </div>
          </div>
        </div>
      </div>

      <hr className="mc-separator" />

      {/* ======================================================== */}
      {/* PHIẾU ĐIỀU TRỊ                                          */}
      {/* ======================================================== */}
      <div style={{ marginBottom: 8 }}>
        <div className="mc-row" style={{ justifyContent: "space-between" }}>
          <span>
            <strong>SỞ Y TẾ</strong>
          </span>
          <span style={{ fontSize: 16, fontWeight: 700 }}>PHIẾU ĐIỀU TRỊ</span>
          <span>
            Số vào viện:{" "}
            <Field value="" onChange={() => {}} className="mc-field-md" />
          </span>
        </div>
        <div className="mc-row" style={{ marginTop: 2 }}>
          <strong>BỆNH VIỆN</strong>
          <Field
            value={data.phieu_benhVien}
            onChange={(v) => set("phieu_benhVien", v)}
            className="mc-field-lg"
          />
          <span style={{ marginLeft: 12 }}>Số:</span>
          <Field
            value={data.phieu_so}
            onChange={(v) => set("phieu_so", v)}
            className="mc-field-md"
          />
        </div>
        <div className="mc-row" style={{ marginTop: 2 }}>
          <label>Họ tên người bệnh:</label>
          <Field
            value={data.hoTen}
            onChange={(v) => set("hoTen", v)}
            className="mc-field-lg"
          />
          <label style={{ marginLeft: 12 }}>Tuổi:</label>
          <Field
            value={data.tuoi}
            onChange={(v) => set("tuoi", v)}
            className="mc-field-sm"
          />
          <label style={{ marginLeft: 12 }}>Giới:</label>
          <Field
            value={data.gioiTinh}
            onChange={() => {}}
            className="mc-field-sm"
          />
        </div>
        <div className="mc-row" style={{ marginTop: 2 }}>
          <label>Khoa:</label>
          <Field
            value={data.khoa}
            onChange={(v) => set("khoa", v)}
            className="mc-field-md"
          />
          <label style={{ marginLeft: 12 }}>Phòng:</label>
          <Field
            value={data.phieu_phong}
            onChange={(v) => set("phieu_phong", v)}
            className="mc-field-md"
          />
          <label style={{ marginLeft: 12 }}>Chẩn đoán bệnh:</label>
          <Field
            value={data.phieu_chanDoan}
            onChange={(v) => set("phieu_chanDoan", v)}
            className="mc-field-lg"
          />
        </div>
      </div>

      <table className="mc-treatment-table">
        <thead>
          <tr>
            <th rowSpan={2} style={{ width: "14%" }}>
              NGÀY GIỜ
            </th>
            <th rowSpan={2} style={{ width: "28%" }}>
              DIỄN BIẾN BỆNH
            </th>
            <th colSpan={2}>Y LỆNH ĐIỀU TRỊ</th>
          </tr>
          <tr>
            <th style={{ width: "32%" }}>THUỐC VÀ PHƯƠNG PHÁP ĐIỀU TRỊ KHÁC</th>
            <th style={{ width: "26%" }}>CHẾ ĐỘ DD, CHĂM SÓC</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 10 }).map((_, i) => (
            <tr key={i}>
              <td>
                <input
                  type="text"
                  className="mc-field"
                  style={{ width: "100%", borderBottom: "none" }}
                />
              </td>
              <td>
                <input
                  type="text"
                  className="mc-field"
                  style={{ width: "100%", borderBottom: "none" }}
                />
              </td>
              <td>
                <input
                  type="text"
                  className="mc-field"
                  style={{ width: "100%", borderBottom: "none" }}
                />
              </td>
              <td>
                <input
                  type="text"
                  className="mc-field"
                  style={{ width: "100%", borderBottom: "none" }}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
