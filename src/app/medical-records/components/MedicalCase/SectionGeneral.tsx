import type { MedicalCaseData } from "./medical-case-types"
import { Field } from "./medical-case-fields"

interface Props {
  data: MedicalCaseData
  set: <K extends keyof MedicalCaseData>(
    key: K,
    value: MedicalCaseData[K]
  ) => void
}

export function SectionGeneral({ data, set }: Props) {
  return (
    <>
      {/* ======================================================== */}
      {/* PHẦN I: PHẦN CHUNG                                       */}
      {/* ======================================================== */}
      <div className="mc-section-title">PHẦN I: PHẦN CHUNG</div>
      <div className="mc-subsection-title">I. KHOA KHÁM BỆNH</div>

      {/* 1. Họ và tên / 2. Sinh ngày */}
      <div className="mc-row">
        <strong>1.</strong>
        <label>
          Họ và tên <em>(In hoa)</em>:
        </label>
        <Field
          value={data.hoTen}
          onChange={(v) => set("hoTen", v)}
          className="mc-field-lg"
        />
        <strong style={{ marginLeft: 12 }}>2.</strong>
        <label>Sinh ngày:</label>
        <Field
          value={data.sinhNgay}
          onChange={(v) => set("sinhNgay", v)}
          className="mc-field-lg"
        />
        <label>Tuổi</label>
        <Field
          value={data.tuoi}
          onChange={(v) => set("tuoi", v)}
          className="mc-field-sm"
        />
      </div>

      {/* 3. Giới tính / 4. Nghề nghiệp */}
      <div className="mc-row">
        <strong>3.</strong>
        <label>Giới tính</label>
        <span className="mc-checkbox-group">
          <label className="mc-checkbox-item">
            <input
              type="checkbox"
              checked={data.gioiTinh === "Nam"}
              onChange={() =>
                set("gioiTinh", data.gioiTinh === "Nam" ? "" : "Nam")
              }
            />
            Nam
          </label>
          <label className="mc-checkbox-item">
            <input
              type="checkbox"
              checked={data.gioiTinh === "Nữ"}
              onChange={() =>
                set("gioiTinh", data.gioiTinh === "Nữ" ? "" : "Nữ")
              }
            />
            Nữ
          </label>
        </span>
        <strong style={{ marginLeft: 20 }}>4.</strong>
        <label>Nghề nghiệp:</label>
        <Field
          value={data.ngheNghiep}
          onChange={(v) => set("ngheNghiep", v)}
          className="mc-field-lg"
        />
      </div>

      {/* 5. Dân tộc / 6. Quốc tịch */}
      <div className="mc-row">
        <strong>5.</strong>
        <label>Dân tộc:</label>
        <Field
          value={data.danToc}
          onChange={(v) => set("danToc", v)}
          className="mc-field-md"
        />
        <strong style={{ marginLeft: 20 }}>6.</strong>
        <label>Quốc tịch:</label>
        <Field
          value={data.quocTich}
          onChange={(v) => set("quocTich", v)}
          className="mc-field-md"
        />
      </div>

      {/* 7. Địa chỉ */}
      <div className="mc-row">
        <strong>7.</strong>
        <label>Địa chỉ: Số nhà:</label>
        <Field
          value={data.soNha}
          onChange={(v) => set("soNha", v)}
          className="mc-field-md"
        />
        <label>Thôn, phố:</label>
        <Field
          value={data.thonPho}
          onChange={(v) => set("thonPho", v)}
          className="mc-field-md"
        />
        <label>Xã, phường:</label>
        <Field
          value={data.xaPhuong}
          onChange={(v) => set("xaPhuong", v)}
          className="mc-field-md"
        />
      </div>
      <div className="mc-row" style={{ paddingLeft: 16 }}>
        <label>Huyện (Q,Tx):</label>
        <Field
          value={data.huyenQuan}
          onChange={(v) => set("huyenQuan", v)}
          className="mc-field-lg"
        />
        <label>Tỉnh, thành phố:</label>
        <Field
          value={data.tinhTP}
          onChange={(v) => set("tinhTP", v)}
          className="mc-field-lg"
        />
      </div>

      {/* 8. Nơi làm việc / 9. Đối tượng */}
      <div className="mc-row">
        <strong>8.</strong>
        <label>Nơi làm việc:</label>
        <Field
          value={data.noiLamViec}
          onChange={(v) => set("noiLamViec", v)}
          className="mc-field-lg"
        />
        <strong style={{ marginLeft: 12 }}>9.</strong>
        <label>Đối tượng:</label>
        <span className="mc-checkbox-group">
          {["BHYT", "Thu phí", "Miễn", "Khác"].map((opt) => (
            <label key={opt} className="mc-checkbox-item">
              <input
                type="radio"
                name="doiTuong"
                checked={data.doiTuong === opt}
                onChange={() => set("doiTuong", opt)}
              />
              {opt}
            </label>
          ))}
        </span>
      </div>

      {/* 10. Số thẻ BHYT */}
      <div className="mc-row">
        <strong>10.</strong>
        <label>Số thẻ BHYT:</label>
        <Field
          value={data.soTheBHYT}
          onChange={(v) => set("soTheBHYT", v)}
          className="mc-field-lg"
        />
      </div>

      {/* 11. Thân nhân */}
      <div className="mc-row">
        <strong>11.</strong>
        <label>Họ và tên thân nhân của NB khi cần báo tin:</label>
        <Field
          value={data.tenThanNhan}
          onChange={(v) => set("tenThanNhan", v)}
          className="mc-field-lg"
        />
        <label>Điện thoại số:</label>
        <Field
          value={data.dienThoaiThanNhan}
          onChange={(v) => set("dienThoaiThanNhan", v)}
          className="mc-field-md"
        />
      </div>

      {/* 12. Đến khám bệnh lúc */}
      <div className="mc-row">
        <strong>12.</strong>
        <label>Đến khám bệnh lúc:</label>
        <Field
          value={data.gioKham}
          onChange={(v) => set("gioKham", v)}
          className="mc-field-sm"
          placeholder="giờ"
        />
        <label>giờ</label>
        <Field
          value={data.phutKham}
          onChange={(v) => set("phutKham", v)}
          className="mc-field-sm"
          placeholder="phút"
        />
        <label>phút</label>
        <label style={{ marginLeft: 6 }}>ngày</label>
        <Field
          value={data.ngayKham}
          onChange={(v) => set("ngayKham", v)}
          className="mc-field-sm"
        />
        <label>tháng</label>
        <Field
          value={data.thangKham}
          onChange={(v) => set("thangKham", v)}
          className="mc-field-sm"
        />
        <label>năm</label>
        <Field
          value={data.namKham}
          onChange={(v) => set("namKham", v)}
          className="mc-field-sm"
        />
      </div>

      {/* 13. Nơi giới thiệu */}
      <div className="mc-row">
        <strong>13.</strong>
        <label>Nơi giới thiệu:</label>
        <span className="mc-checkbox-group">
          {["1. Cơ quan Y tế", "2. Tự đến", "3. Khác"].map((opt) => (
            <label key={opt} className="mc-checkbox-item">
              <input
                type="radio"
                name="noiGioiThieu"
                checked={data.noiGioiThieu === opt}
                onChange={() => set("noiGioiThieu", opt)}
              />
              {opt}
            </label>
          ))}
        </span>
      </div>

      {/* 15. Chẩn đoán khoa khám bệnh */}
      <div style={{ marginTop: 6 }}>
        <div className="mc-sub-heading">15. Chẩn đoán của khoa khám bệnh:</div>
        <div className="mc-indent">
          <div className="mc-row">
            <label>- Theo YHCT:</label>
            <Field
              value={data.chanDoanKKB_YHCT}
              onChange={(v) => set("chanDoanKKB_YHCT", v)}
              className="mc-field-xl"
            />
          </div>
          <div className="mc-row">
            <label>- Theo YHHĐ:</label>
            <Field
              value={data.chanDoanKKB_YHHD}
              onChange={(v) => set("chanDoanKKB_YHHD", v)}
              className="mc-field-xl"
            />
          </div>
        </div>
      </div>

      <div style={{ textAlign: "right", marginTop: 10 }}>
        <strong>THẦY THUỐC KHÁM BỆNH</strong>
        <br />
        <em style={{ fontSize: 12, color: "#64748b" }}>
          (Ký tên, ghi rõ họ tên)
        </em>
      </div>

      {/* ======================================================== */}
      {/* II. CHẨN ĐOÁN - Bảng 2 cột YHHĐ / YHCT                 */}
      {/* ======================================================== */}
      <div className="mc-subsection-title" style={{ marginTop: 16 }}>
        II. CHẨN ĐOÁN:
      </div>
      <table className="mc-diag-table">
        <tbody>
          <tr>
            <td style={{ width: "50%" }}>
              <strong>1 Chẩn đoán theo YHHĐ:</strong>
              <div className="mc-row" style={{ marginTop: 4 }}>
                <label>1.2 Nơi điều trị:</label>
                <Field
                  value={data.chanDoan_YHHD_noiDieuTri}
                  onChange={(v) => set("chanDoan_YHHD_noiDieuTri", v)}
                  className="mc-field-xl"
                />
              </div>
            </td>
            <td style={{ width: "50%" }}>
              <strong>2 CHẨN ĐOÁN THEO YHCT</strong>
              <div className="mc-row" style={{ marginTop: 4 }}>
                <label>2.2 Nơi điều trị:</label>
                <Field
                  value={data.chanDoan_YHCT_noiDieuTri}
                  onChange={(v) => set("chanDoan_YHCT_noiDieuTri", v)}
                  className="mc-field-xl"
                />
              </div>
              <div className="mc-row">
                <label>
                  <strong>2.2.1 Bệnh danh:</strong>
                </label>
                <Field
                  value={data.chanDoan_YHCT_benhDanh}
                  onChange={(v) => set("chanDoan_YHCT_benhDanh", v)}
                  className="mc-field-xl"
                />
              </div>
              <div className="mc-row">
                <label>
                  <strong>2.2.2 Bát cương:</strong>
                </label>
                <Field
                  value={data.chanDoan_YHCT_batCuong}
                  onChange={(v) => set("chanDoan_YHCT_batCuong", v)}
                  className="mc-field-xl"
                />
              </div>
              <div className="mc-row">
                <label>
                  <strong>2.2.3 Tạng phủ:</strong>
                </label>
                <Field
                  value={data.chanDoan_YHCT_tangPhu}
                  onChange={(v) => set("chanDoan_YHCT_tangPhu", v)}
                  className="mc-field-xl"
                />
              </div>
              <div className="mc-row">
                <label>
                  <strong>2.2.4 Kinh mạch:</strong>
                </label>
                <Field
                  value={data.chanDoan_YHCT_kinhMach}
                  onChange={(v) => set("chanDoan_YHCT_kinhMach", v)}
                  className="mc-field-xl"
                />
              </div>
              <div className="mc-row">
                <label>
                  <strong>2.2.5 Nguyên nhân:</strong>
                </label>
                <Field
                  value={data.chanDoan_YHCT_nguyenNhan}
                  onChange={(v) => set("chanDoan_YHCT_nguyenNhan", v)}
                  className="mc-field-xl"
                />
              </div>
              <div className="mc-row">
                <label>
                  <strong>2.2.6 Chẩn đoán ra viện:</strong>
                </label>
                <Field
                  value={data.chanDoan_YHCT_chanDoanRaVien}
                  onChange={(v) => set("chanDoan_YHCT_chanDoanRaVien", v)}
                  className="mc-field-xl"
                />
              </div>
            </td>
          </tr>
          <tr>
            <td>
              <div className="mc-row">
                <label>1.3 Ra viện:</label>
              </div>
              <div className="mc-row">
                <label>- Bệnh chính:</label>
                <Field
                  value={data.chanDoan_YHHD_raVien_benhChinh}
                  onChange={(v) => set("chanDoan_YHHD_raVien_benhChinh", v)}
                  className="mc-field-xl"
                />
              </div>
              <div className="mc-row">
                <label>- Bệnh kèm theo:</label>
                <Field
                  value={data.chanDoan_YHHD_raVien_benhKemTheo}
                  onChange={(v) => set("chanDoan_YHHD_raVien_benhKemTheo", v)}
                  className="mc-field-xl"
                />
              </div>
            </td>
            <td></td>
          </tr>
        </tbody>
      </table>

      {/* ======================================================== */}
      {/* III. KẾT QUẢ ĐIỀU TRỊ                                   */}
      {/* ======================================================== */}
      <div className="mc-subsection-title">III. KẾT QUẢ ĐIỀU TRỊ:</div>
      <div className="mc-result-row" style={{ paddingLeft: 16 }}>
        {[
          "1. Khỏi",
          "2. Đỡ",
          "3. Nặng hơn",
          "4. Chuyển viện",
          "5. Tử vong",
        ].map((opt) => (
          <label key={opt} className="mc-result-item">
            <input
              type="radio"
              name="ketQuaDieuTri_p1"
              checked={data.ketQuaDieuTri === opt}
              onChange={() => set("ketQuaDieuTri", opt)}
            />
            {opt}
          </label>
        ))}
        <span style={{ marginLeft: 8 }}>
          6. Tiên lượng nặng gia đình xin về
        </span>
      </div>
      <div className="mc-row" style={{ paddingLeft: 32, marginTop: 4 }}>
        <label>Ngày</label>
        <Field value="" onChange={() => {}} className="mc-field-sm" />
        <label>tháng</label>
        <Field value="" onChange={() => {}} className="mc-field-sm" />
        <label>năm</label>
        <Field value="" onChange={() => {}} className="mc-field-sm" />
      </div>

      {/* Signatures */}
      <div className="mc-signatures">
        <div className="mc-signature-box">
          <div className="title">Giám đốc BV</div>
          <div style={{ height: 50 }} />
        </div>
        <div className="mc-signature-box">
          <div className="title">Trưởng phòng KHTH</div>
          <div style={{ height: 50 }} />
        </div>
        <div className="mc-signature-box">
          <div className="title">Trưởng khoa</div>
          <div style={{ height: 50 }} />
        </div>
        <div className="mc-signature-box">
          <div className="title">Thầy thuốc điều trị</div>
          <div style={{ height: 50 }} />
        </div>
      </div>
    </>
  )
}
