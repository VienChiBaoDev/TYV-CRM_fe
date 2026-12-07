import type { MedicalCaseData } from "./medical-case-types"
import { Field, TextArea } from "./medical-case-fields"

interface Props {
  data: MedicalCaseData
  set: <K extends keyof MedicalCaseData>(
    key: K,
    value: MedicalCaseData[K]
  ) => void
}

export function SectionCase({ data, set }: Props) {
  return (
    <>
      {/* ======================================================== */}
      {/* PHẦN II: BỆNH ÁN                                        */}
      {/* ======================================================== */}
      <div className="mc-section-title">PHẦN II: BỆNH ÁN</div>

      {/* A/ Y HỌC HIỆN ĐẠI */}
      <div className="mc-subsection-title">A/ Y HỌC HIỆN ĐẠI:</div>

      <div className="mc-sub-heading">I. LÝ DO VÀO VIỆN</div>
      <TextArea
        value={data.lyDoVaoVien}
        onChange={(v) => set("lyDoVaoVien", v)}
      />

      <div className="mc-sub-heading">II. BỆNH SỬ</div>
      <TextArea
        value={data.benhSu}
        onChange={(v) => set("benhSu", v)}
        rows={3}
      />

      <div className="mc-sub-heading">III. TIỀN SỬ:</div>
      <div className="mc-indent">
        <div className="mc-row">
          <label>+ Bản thân:</label>
          <Field
            value={data.tienSuBanThan}
            onChange={(v) => set("tienSuBanThan", v)}
            className="mc-field-xl"
          />
        </div>
        <div className="mc-row">
          <label>+ Gia đình:</label>
          <Field
            value={data.tienSuGiaDinh}
            onChange={(v) => set("tienSuGiaDinh", v)}
            className="mc-field-xl"
          />
        </div>
      </div>

      <div className="mc-sub-heading">IV. KHÁM BỆNH:</div>

      {/* 1. Toàn thân + Vitals box */}
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        <div style={{ flex: 1 }}>
          <div className="mc-row">
            <label>
              <strong>1. Toàn thân:</strong>
            </label>
            <Field
              value={data.khamToanThan}
              onChange={(v) => set("khamToanThan", v)}
              className="mc-field-xl"
            />
          </div>
          <div className="mc-row" style={{ marginTop: 4 }}>
            <label>
              <strong>2. Các bộ phận:</strong>
            </label>
            <Field
              value={data.cacBoPhan}
              onChange={(v) => set("cacBoPhan", v)}
              className="mc-field-xl"
            />
          </div>
          <TextArea
            value=""
            onChange={() => {}}
            rows={4}
            placeholder=".........................................."
          />
        </div>
        <div className="mc-vitals-box">
          <div className="mc-row">
            <label>Mạch</label>
            <Field
              value={data.mach}
              onChange={(v) => set("mach", v)}
              className="mc-field-sm"
            />
            <span>lần/phút</span>
          </div>
          <div className="mc-row">
            <label>Nhiệt độ</label>
            <Field
              value={data.nhietDo}
              onChange={(v) => set("nhietDo", v)}
              className="mc-field-sm"
            />
            <span>°C</span>
          </div>
          <div className="mc-row">
            <label>Huyết áp</label>
            <Field
              value={data.huyetAp}
              onChange={(v) => set("huyetAp", v)}
              className="mc-field-sm"
            />
            <span>mmHg</span>
          </div>
          <div className="mc-row">
            <label>Nhịp thở</label>
            <Field
              value={data.nhipTho}
              onChange={(v) => set("nhipTho", v)}
              className="mc-field-sm"
            />
            <span>lần/phút</span>
          </div>
          <div className="mc-row">
            <label>Cân nặng:</label>
            <Field
              value={data.canNang}
              onChange={(v) => set("canNang", v)}
              className="mc-field-sm"
            />
            <span>Kg</span>
          </div>
        </div>
      </div>

      {/* 3. Tóm tắt kết quả CLS */}
      <div className="mc-row" style={{ marginTop: 6 }}>
        <label>
          <strong>3. Tóm tắt kết quả cận lâm sàng:</strong>
        </label>
      </div>
      <TextArea value={data.tomTatCLS} onChange={(v) => set("tomTatCLS", v)} />

      {/* 4. Chẩn đoán */}
      <div className="mc-sub-heading">4. CHẨN ĐOÁN:</div>
      <div className="mc-indent">
        <div className="mc-row">
          <label>- Chuẩn đoán bệnh chính:</label>
          <Field
            value={data.chanDoan_benhChinh}
            onChange={(v) => set("chanDoan_benhChinh", v)}
            className="mc-field-xl"
          />
        </div>
        <div className="mc-row">
          <label>- Bệnh kèm theo:</label>
          <Field
            value={data.chanDoan_benhKemTheo}
            onChange={(v) => set("chanDoan_benhKemTheo", v)}
            className="mc-field-xl"
          />
        </div>
        <div className="mc-row">
          <label>- Chẩn đoán phân biệt:</label>
          <Field
            value={data.chanDoan_phanBiet}
            onChange={(v) => set("chanDoan_phanBiet", v)}
            className="mc-field-xl"
          />
        </div>
      </div>

      {/* ======================================================== */}
      {/* B/ Y HỌC CỔ TRUYỀN                                      */}
      {/* ======================================================== */}
      <div className="mc-subsection-title" style={{ marginTop: 12 }}>
        B/ Y HỌC CỔ TRUYỀN:
      </div>

      <div className="mc-sub-heading">I/ Vọng chẩn:</div>
      <div className="mc-indent">
        <div className="mc-row">
          <label>Mô tả:</label>
          <Field
            value={data.vongChan}
            onChange={(v) => set("vongChan", v)}
            className="mc-field-xl"
          />
        </div>
        <TextArea
          value=""
          onChange={() => {}}
          rows={1}
          placeholder=".........................................."
        />
      </div>

      <div className="mc-sub-heading">II/ Văn chẩn:</div>
      <div className="mc-indent">
        <div className="mc-row">
          <label>Mô tả:</label>
          <Field
            value={data.vanChan}
            onChange={(v) => set("vanChan", v)}
            className="mc-field-xl"
          />
        </div>
        <TextArea
          value=""
          onChange={() => {}}
          rows={1}
          placeholder=".........................................."
        />
      </div>

      <div className="mc-sub-heading">III/ Vấn chẩn:</div>
      <div className="mc-indent">
        <TextArea
          value={data.vanChanDetail}
          onChange={(v) => set("vanChanDetail", v)}
          rows={2}
        />
      </div>

      <div className="mc-sub-heading">IV/ Thiết chẩn:</div>
      <div className="mc-indent">
        <div className="mc-sub-heading">1. Xúc chẩn:</div>
        <div className="mc-indent">
          <div className="mc-row">
            <label>Mô tả:</label>
            <Field
              value={data.thietChan_xucChan}
              onChange={(v) => set("thietChan_xucChan", v)}
              className="mc-field-xl"
            />
          </div>
        </div>
        <div className="mc-sub-heading" style={{ marginTop: 4 }}>
          2. Mạch chẩn:
        </div>
        <div className="mc-indent">
          <div className="mc-row">
            <label>+ Mạch tay trái:</label>
            <Field
              value={data.machTayTrai}
              onChange={(v) => set("machTayTrai", v)}
              className="mc-field-xl"
            />
          </div>
          <div className="mc-row">
            <label>+ Mạch tay phải:</label>
            <Field
              value={data.machTayPhai}
              onChange={(v) => set("machTayPhai", v)}
              className="mc-field-xl"
            />
          </div>
        </div>
      </div>

      <div className="mc-sub-heading">V. TÓM TẮT TỨ CHẨN :</div>
      <TextArea
        value={data.tomTatTuChan}
        onChange={(v) => set("tomTatTuChan", v)}
        rows={2}
      />

      <div className="mc-sub-heading">VI. CHẨN ĐOÁN:</div>
      <div className="mc-indent">
        <div className="mc-row">
          <label>- Bệnh danh:</label>
          <Field
            value={data.yhct_benhDanh}
            onChange={(v) => set("yhct_benhDanh", v)}
            className="mc-field-xl"
          />
        </div>
        <div className="mc-row">
          <label>- Bát cương:</label>
          <Field
            value={data.yhct_batCuong}
            onChange={(v) => set("yhct_batCuong", v)}
            className="mc-field-xl"
          />
        </div>
        <div className="mc-row">
          <label>- Tạng phủ - Kinh lạc:</label>
          <Field
            value={data.yhct_tangPhuKinhLac}
            onChange={(v) => set("yhct_tangPhuKinhLac", v)}
            className="mc-field-xl"
          />
        </div>
        <div className="mc-row">
          <label>- Nguyên nhân:</label>
          <Field
            value={data.yhct_nguyenNhan}
            onChange={(v) => set("yhct_nguyenNhan", v)}
            className="mc-field-xl"
          />
        </div>
      </div>

      {/* ======================================================== */}
      {/* C. ĐIỀU TRỊ                                               */}
      {/* ======================================================== */}
      <div className="mc-subsection-title" style={{ marginTop: 12 }}>
        C. ĐIỀU TRỊ:
      </div>

      <div className="mc-row">
        <strong>I. Điều trị đơn thuần YHCT</strong>
        <label className="mc-checkbox-item" style={{ marginLeft: 6 }}>
          <input
            type="checkbox"
            checked={data.dieuTriYHCT}
            onChange={() => set("dieuTriYHCT", !data.dieuTriYHCT)}
          />
        </label>
      </div>
      <div className="mc-indent">
        <div className="mc-row">
          <label>1. Pháp điều trị:</label>
          <Field
            value={data.phapDieuTri}
            onChange={(v) => set("phapDieuTri", v)}
            className="mc-field-xl"
          />
        </div>
        <div className="mc-row">
          <label>2. Phương thuốc:</label>
          <Field
            value={data.phuongThuoc}
            onChange={(v) => set("phuongThuoc", v)}
            className="mc-field-xl"
          />
        </div>
        <div className="mc-row">
          <label>3. Phương huyệt:</label>
          <Field
            value={data.phuongHuyet}
            onChange={(v) => set("phuongHuyet", v)}
            className="mc-field-xl"
          />
        </div>
      </div>

      <div className="mc-row" style={{ marginTop: 6 }}>
        <strong>II. Điều trị kết hợp với YHHĐ</strong>
        <label className="mc-checkbox-item" style={{ marginLeft: 6 }}>
          <input
            type="checkbox"
            checked={data.dieuTriYHHD}
            onChange={() => set("dieuTriYHHD", !data.dieuTriYHHD)}
          />
        </label>
      </div>
      <div className="mc-indent">
        <TextArea
          value={data.dieuTriKetHop}
          onChange={(v) => set("dieuTriKetHop", v)}
          rows={2}
        />
      </div>

      <div className="mc-sub-heading">III. Chế độ dinh dưỡng tại nhà</div>
      <Field
        value={data.cheDoDinhDuong}
        onChange={(v) => set("cheDoDinhDuong", v)}
        className="mc-field-xl"
      />

      <div className="mc-sub-heading">IV. Chế độ hộ lý tại nhà</div>
      <Field
        value={data.cheDoHoLy}
        onChange={(v) => set("cheDoHoLy", v)}
        className="mc-field-xl"
      />

      <div className="mc-sub-heading">D. TIÊN LƯỢNG</div>
      <TextArea value={data.tienLuong} onChange={(v) => set("tienLuong", v)} />

      <div style={{ textAlign: "right", marginTop: 12 }}>
        <span style={{ marginRight: 40 }}>
          ......giờ......ngày......tháng......năm......
        </span>
        <br />
        <strong>Thầy thuốc làm bệnh án</strong>
        <br />
        <em style={{ fontSize: 12, color: "#64748b" }}>(Ký, ghi rõ họ tên)</em>
      </div>
    </>
  )
}
