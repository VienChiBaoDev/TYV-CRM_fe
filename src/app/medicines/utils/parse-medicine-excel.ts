import * as XLSX from "xlsx"
import type { MedicineKind } from "../data/medicine-kinds"
import { MEDICINE_UNIT_FORM_OPTIONS } from "../data/medicine-units"
import type { MedicineImportParseResult } from "../types/medicine-import"

const TEMPLATE_FILENAME_SLUG: Record<MedicineKind, string> = {
  HERB: "vi-thuoc",
  MATERIAL: "nguyen-lieu",
  PRODUCT: "thanh-pham",
  SUPPLY: "vat-tu",
}

interface ParsedColumns {
  name?: string
  unit?: string
  unitPrice?: string | number
  category?: string
  scientificName?: string
  natureFlavor?: string
  meridians?: string
  minDose?: string | number
  maxDose?: string | number
  incompatibilities?: string
  interactions?: string
  cautions?: string
  preparation?: string
}

const DETAIL_TEXT_KEYS = [
  "scientificName",
  "natureFlavor",
  "meridians",
  "incompatibilities",
  "interactions",
  "cautions",
  "preparation",
] as const

const VALID_UNITS = new Set<string>(
  MEDICINE_UNIT_FORM_OPTIONS.map((option) => option.value)
)

export const HEADER_ALIASES: Record<string, keyof ParsedColumns> = {
  "tên thuốc": "name",
  "tên vị thuốc": "name",
  "ten vi thuoc": "name",
  "ten thuoc": "name",
  name: "name",
  "đơn vị": "unit",
  "don vi": "unit",
  unit: "unit",
  "giá / đơn vị": "unitPrice",
  "gia / don vi": "unitPrice",
  "giá 1 đơn vị": "unitPrice",
  "đơn giá": "unitPrice",
  "don gia": "unitPrice",
  unit_price: "unitPrice",
  "loại thuốc": "category",
  "loai thuoc": "category",
  category: "category",
  "tên khoa học": "scientificName",
  "ten khoa hoc": "scientificName",
  "tính vị": "natureFlavor",
  "tinh vi": "natureFlavor",
  "quy kinh": "meridians",
  "liều min (g)": "minDose",
  "liều min": "minDose",
  "lieu min (g)": "minDose",
  "lieu min": "minDose",
  "liều max (g)": "maxDose",
  "liều max": "maxDose",
  "lieu max (g)": "maxDose",
  "lieu max": "maxDose",
  "tương kỵ": "incompatibilities",
  "tuong ky": "incompatibilities",
  "tương tác": "interactions",
  "tuong tac": "interactions",
  "thận trọng": "cautions",
  "than trong": "cautions",
  "bào chế": "preparation",
  "bao che": "preparation",
}

// shortcut: đoán "thận trọng PNCT" từ chữ trong cột Thận trọng, sửa tay trong form nếu đoán sai
const PREGNANCY_CAUTION_PATTERN = /pnct|có thai|mang thai|thai phụ/i

// Danh mục ghi "Không" nghĩa là không có (tránh bị hiểu là tên vị tương kỵ)
function toOptionalText(value: unknown): string | undefined {
  const text = String(value ?? "").trim()
  return text && text.toLowerCase() !== "không" ? text : undefined
}

/** Ô trống -> undefined; chữ không phải số -> null (báo lỗi). Liều dùng dấu , hoặc . thập phân */
function parseDose(value: unknown): number | undefined | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null
  const raw = String(value ?? "").trim()
  if (!raw) return undefined
  const parsed = Number(raw.replace(",", "."))
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null
}

function normalizeHeader(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
}

function parseUnitPrice(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value
  const raw = String(value ?? "")
    .trim()
    .replace(/[^\d.,-]/g, "")
    .replace(/\./g, "")
    .replace(",", ".")
  const parsed = Number(raw)
  return Number.isFinite(parsed) ? parsed : null
}

export function parseMedicineExcel(
  file: File
): Promise<MedicineImportParseResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (event) => {
      try {
        const buffer = event.target?.result
        if (!(buffer instanceof ArrayBuffer)) {
          reject(new Error("Không đọc được file"))
          return
        }

        const workbook = XLSX.read(buffer, { type: "array" })
        const sheet = workbook.Sheets[workbook.SheetNames[0]]
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
          defval: "",
        })

        const validRows: MedicineImportParseResult["validRows"] = []
        const errors: MedicineImportParseResult["errors"] = []

        // Dùng để lặp qua từng dòng của file Excel
        rows.forEach((row, index) => {
          const rowNumber = index + 2 // dòng 1 là header
          const mapped: ParsedColumns = {}

          // Map headers to columns
          Object.entries(row).forEach(([header, value]) => {
            // Map header to columns key
            const key = HEADER_ALIASES[normalizeHeader(header)]
            // Map value to columns key
            if (key) {
              mapped[key] = value as never
            }
          })

          const name = String(mapped.name ?? "").trim()
          // Danh mục vị thuốc không có cột đơn vị; đơn giá trong danh mục tính theo kg
          const unit = String(mapped.unit ?? "").trim() || "kg"
          const unitPrice = parseUnitPrice(mapped.unitPrice)
          const category = String(mapped.category ?? "").trim()

          if (!name && unitPrice == null && !category) return

          if (!name) {
            errors.push({ row: rowNumber, message: "Thiếu tên thuốc" })
            return
          }
          if (!VALID_UNITS.has(unit)) {
            errors.push({
              row: rowNumber,
              message: `Đơn vị không hợp lệ: "${unit}"`,
            })
            return
          }
          if (unitPrice == null || unitPrice < 0) {
            errors.push({ row: rowNumber, message: "Giá không hợp lệ" })
            return
          }
          const minDose = parseDose(mapped.minDose)
          const maxDose = parseDose(mapped.maxDose)
          if (minDose === null || maxDose === null) {
            errors.push({ row: rowNumber, message: "Liều min/max không hợp lệ" })
            return
          }
          if (minDose != null && maxDose != null && minDose > maxDose) {
            errors.push({
              row: rowNumber,
              message: "Liều min lớn hơn liều max",
            })
            return
          }
          const details = Object.fromEntries(
            DETAIL_TEXT_KEYS.map((key) => [
              key,
              toOptionalText(mapped[key]),
            ])
          ) as Pick<ParsedColumns, (typeof DETAIL_TEXT_KEYS)[number]>

          // Thêm dòng vào danh sách hợp lệ
          validRows.push({
            rowNumber,
            name,
            unit,
            unitPrice,
            category: category || undefined,
            // Phân loại kho: dialog Import ghi đè trước khi gọi API
            kind: "HERB",
            minStock: 0,
            ...details,
            minDose,
            maxDose,
            pregnancyCaution: PREGNANCY_CAUTION_PATTERN.test(
              details.cautions ?? ""
            ),
          })
        })
        // Trả về kết quả phân tích
        resolve({ validRows, errors })
      } catch {
        reject(new Error("File Excel không hợp lệ"))
      }
    }
    // Xử lý lỗi khi đọc file
    reader.onerror = () => reject(new Error("Không đọc được file"))
    // Đọc file sao lại đặt ở cuối cùng để tránh lỗi khi đọc file
    // vì khi đọc file sẽ gọi đến onload
    // nếu đọc file thành công thì onload sẽ được gọi
    // nếu đọc file thất bại thì onerror sẽ được gọi
    reader.readAsArrayBuffer(file)
  })
}

export function downloadMedicineImportTemplate(
  kind: MedicineKind = "HERB"
): void {
  const worksheet = XLSX.utils.aoa_to_sheet([
    [
      "Tên vị thuốc",
      "Tên khoa học",
      "Đơn vị",
      "Đơn giá",
      "Loại thuốc",
      "Tính vị",
      "Quy kinh",
      "Liều min (g)",
      "Liều max (g)",
      "Tương kỵ",
      "Tương tác",
      "Thận trọng",
      "Bào chế",
    ],
    [
      "Sài hồ",
      "Radix Bupleuri",
      "g",
      500,
      "Thảo dược",
      "Đắng, hơi hàn",
      "Can, Đởm",
      3,
      12,
      "",
      "",
      "",
      "",
    ],
    [
      "Phụ tử chế",
      "Radix Aconiti lateralis praeparata",
      "g",
      1200,
      "",
      "Cay, ngọt, đại nhiệt",
      "Tâm, Thận, Tỳ",
      3,
      15,
      "Bán hạ, Qua lâu, Bối mẫu",
      "",
      "Thận trọng PNCT",
      "Chế với nước muối",
    ],
  ])
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, "Thuoc")
  XLSX.writeFile(workbook, `mau-import-${TEMPLATE_FILENAME_SLUG[kind]}.xlsx`)
}
