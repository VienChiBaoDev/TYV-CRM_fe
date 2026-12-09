/* ---------- Types ---------- */
export interface MedicalCaseData {
  // Header
  soYTe: string
  benhVien: string
  khoa: string
  buong: string
  giuong: string
  soNhapVien: string
  soLuuTru: string
  maSoBenhTat: string

  // Phần I - I. KHOA KHÁM BỆNH
  hoTen: string
  sinhNgay: string
  tuoi: string
  gioiTinh: "Nam" | "Nữ" | ""
  ngheNghiep: string
  danToc: string
  quocTich: string
  soNha: string
  thonPho: string
  xaPhuong: string
  huyenQuan: string
  tinhTP: string
  noiLamViec: string
  doiTuong: string
  soTheBHYT: string
  tenThanNhan: string
  dienThoaiThanNhan: string
  gioKham: string
  phutKham: string
  ngayKham: string
  thangKham: string
  namKham: string
  noiGioiThieu: string
  chanDoanKKB_YHCT: string
  chanDoanKKB_YHHD: string

  // II. CHẨN ĐOÁN (bảng 2 cột)
  chanDoan_YHHD_noiDieuTri: string
  chanDoan_YHHD_raVien_benhChinh: string
  chanDoan_YHHD_raVien_benhKemTheo: string
  chanDoan_YHCT_noiDieuTri: string
  chanDoan_YHCT_benhDanh: string
  chanDoan_YHCT_batCuong: string
  chanDoan_YHCT_tangPhu: string
  chanDoan_YHCT_kinhMach: string
  chanDoan_YHCT_nguyenNhan: string
  chanDoan_YHCT_chanDoanRaVien: string

  // III. KẾT QUẢ ĐIỀU TRỊ
  ketQuaDieuTri: string

  // PHẦN II - BỆNH ÁN
  // A/ Y HỌC HIỆN ĐẠI
  lyDoVaoVien: string
  benhSu: string
  tienSuBanThan: string
  tienSuGiaDinh: string
  khamToanThan: string
  mach: string
  nhietDo: string
  huyetAp: string
  nhipTho: string
  canNang: string
  cacBoPhan: string
  tomTatCLS: string
  chanDoan_benhChinh: string
  chanDoan_benhKemTheo: string
  chanDoan_phanBiet: string

  // B/ Y HỌC CỔ TRUYỀN
  vongChan: string
  vanChan: string
  vanChanDetail: string
  thietChan_xucChan: string
  machTayTrai: string
  machTayPhai: string
  tomTatTuChan: string
  yhct_benhDanh: string
  yhct_batCuong: string
  yhct_tangPhuKinhLac: string
  yhct_nguyenNhan: string

  // C. ĐIỀU TRỊ
  dieuTriYHCT: boolean
  phapDieuTri: string
  phuongThuoc: string
  phuongHuyet: string
  dieuTriYHHD: boolean
  dieuTriKetHop: string
  cheDoDinhDuong: string
  cheDoHoLy: string

  // D. TIÊN LƯỢNG
  tienLuong: string

  // PHẦN III - TỔNG KẾT BỆNH ÁN RA VIỆN
  tk_lyDoVaoVien: string
  tk_quaTrinhBenhLy: string
  tk_ketQuaXetNghiem: string
  tk_chanDoanVaoVien_YHHD: string
  tk_chanDoanVaoVien_YHCT: string
  tk_phuongPhap_YHHD: string
  tk_phuongPhap_YHCT: string
  tk_ketQuaDieuTri: string
  tk_chanDoanRaVien_YHHD: string
  tk_chanDoanRaVien_YHCT: string
  tk_tinhTrangRaVien: string
  tk_thoiGianDieuTri: string
  tk_tuNgay: string
  tk_denNgay: string
  tk_huongDieuTriTiep: string

  // PHIẾU ĐIỀU TRỊ
  phieu_benhVien: string
  phieu_so: string
  phieu_phong: string
  phieu_chanDoan: string
}

export const defaultData: MedicalCaseData = {
  soYTe: "",
  benhVien: "",
  khoa: "",
  buong: "",
  giuong: "",
  soNhapVien: "",
  soLuuTru: "",
  maSoBenhTat: "",
  hoTen: "",
  sinhNgay: "",
  tuoi: "",
  gioiTinh: "",
  ngheNghiep: "",
  danToc: "Kinh",
  quocTich: "Việt Nam",
  soNha: "",
  thonPho: "",
  xaPhuong: "",
  huyenQuan: "",
  tinhTP: "",
  noiLamViec: "",
  doiTuong: "",
  soTheBHYT: "",
  tenThanNhan: "",
  dienThoaiThanNhan: "",
  gioKham: "",
  phutKham: "",
  ngayKham: "",
  thangKham: "",
  namKham: "",
  noiGioiThieu: "",
  chanDoanKKB_YHCT: "",
  chanDoanKKB_YHHD: "",

  chanDoan_YHHD_noiDieuTri: "",
  chanDoan_YHHD_raVien_benhChinh: "",
  chanDoan_YHHD_raVien_benhKemTheo: "",
  chanDoan_YHCT_noiDieuTri: "",
  chanDoan_YHCT_benhDanh: "",
  chanDoan_YHCT_batCuong: "",
  chanDoan_YHCT_tangPhu: "",
  chanDoan_YHCT_kinhMach: "",
  chanDoan_YHCT_nguyenNhan: "",
  chanDoan_YHCT_chanDoanRaVien: "",
  ketQuaDieuTri: "",

  lyDoVaoVien: "",
  benhSu: "",
  tienSuBanThan: "",
  tienSuGiaDinh: "",
  khamToanThan: "",
  mach: "",
  nhietDo: "",
  huyetAp: "",
  nhipTho: "",
  canNang: "",
  cacBoPhan: "",
  tomTatCLS: "",
  chanDoan_benhChinh: "",
  chanDoan_benhKemTheo: "",
  chanDoan_phanBiet: "",

  vongChan: "",
  vanChan: "",
  vanChanDetail: "",
  thietChan_xucChan: "",
  machTayTrai: "",
  machTayPhai: "",
  tomTatTuChan: "",
  yhct_benhDanh: "",
  yhct_batCuong: "",
  yhct_tangPhuKinhLac: "",
  yhct_nguyenNhan: "",

  dieuTriYHCT: false,
  phapDieuTri: "",
  phuongThuoc: "",
  phuongHuyet: "",
  dieuTriYHHD: false,
  dieuTriKetHop: "",
  cheDoDinhDuong: "",
  cheDoHoLy: "",
  tienLuong: "",

  tk_lyDoVaoVien: "",
  tk_quaTrinhBenhLy: "",
  tk_ketQuaXetNghiem: "",
  tk_chanDoanVaoVien_YHHD: "",
  tk_chanDoanVaoVien_YHCT: "",
  tk_phuongPhap_YHHD: "",
  tk_phuongPhap_YHCT: "",
  tk_ketQuaDieuTri: "",
  tk_chanDoanRaVien_YHHD: "",
  tk_chanDoanRaVien_YHCT: "",
  tk_tinhTrangRaVien: "",
  tk_thoiGianDieuTri: "",
  tk_tuNgay: "",
  tk_denNgay: "",
  tk_huongDieuTriTiep: "",

  phieu_benhVien: "",
  phieu_so: "",
  phieu_phong: "",
  phieu_chanDoan: "",
}
