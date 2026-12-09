/** Danh mục và ngưỡng cảnh báo cho phiếu sàng lọc lâm sàng (tham khảo mẫu 01/PK). */

export const SAFETY_ANSWERS = ["Có", "Không", "Không rõ"] as const

export interface SafetyQuestion {
  key: string
  label: string
  /** Cảnh báo hiện ra khi trả lời "Có" (bỏ trống = không cảnh báo) */
  warning?: { level: "warn" | "info"; text: string }
}

export const SAFETY_QUESTIONS: SafetyQuestion[] = [
  { key: "htn", label: "Tăng huyết áp" },
  { key: "dtd", label: "Đái tháo đường" },
  {
    key: "tim",
    label: "Bệnh tim, đang đặt máy tạo nhịp tim hoặc thiết bị điện trong người",
    warning: {
      level: "warn",
      text: "Máy tạo nhịp / kim loại cấy ghép: thận trọng điện châm",
    },
  },
  {
    key: "chongdong",
    label: "Đang dùng thuốc chống đông, dễ chảy máu, bầm tím",
    warning: {
      level: "warn",
      text: "Rối loạn đông máu / thuốc chống đông: nguy cơ chảy máu khi châm, giác hơi",
    },
  },
  {
    key: "dongkinh",
    label: "Động kinh, từng co giật",
    warning: { level: "warn", text: "Tiền sử động kinh" },
  },
  {
    key: "ngat",
    label: "Từng ngất, choáng khi tiêm, lấy máu hoặc châm cứu",
    warning: {
      level: "warn",
      text: "Từng ngất/choáng khi châm: nguy cơ vựng châm, cho nằm, châm nhẹ, theo dõi sát",
    },
  },
  {
    key: "nepvit",
    label: "Có nẹp vít, khớp nhân tạo, phẫu thuật trong 6 tháng gần đây",
    warning: {
      level: "warn",
      text: "Nẹp vít / khớp nhân tạo / phẫu thuật gần đây: tránh vùng mổ, thận trọng điện châm",
    },
  },
  {
    key: "da",
    label: "Bệnh da tại vùng cần điều trị (viêm, loét, nấm…)",
    warning: {
      level: "warn",
      text: "Bệnh da tại vùng điều trị: không thủ thuật trên vùng da tổn thương",
    },
  },
  {
    key: "ungthu",
    label: "Đang điều trị ung thư",
    warning: {
      level: "warn",
      text: "Đang điều trị ung thư: bác sĩ khám quyết định thủ thuật",
    },
  },
  {
    key: "khac",
    label: "Bệnh khác đang điều trị",
    warning: { level: "info", text: "Có bệnh khác đang điều trị" },
  },
]

export const PREGNANCY_OPTIONS = [
  "Không áp dụng",
  "Không mang thai",
  "Đang mang thai",
  "Nghi ngờ có thai",
  "Đang cho con bú",
] as const

export const ONSET_TYPE_OPTIONS = ["Đột ngột", "Từ từ"] as const

export interface LifeGroup {
  key: string
  label: string
  options: string[]
  femaleOnly?: boolean
}

export const LIFE_GROUPS: LifeGroup[] = [
  {
    key: "sleep",
    label: "Giấc ngủ",
    options: ["Bình thường", "Khó ngủ", "Hay tỉnh giấc", "Mơ nhiều"],
  },
  {
    key: "eat",
    label: "Ăn uống",
    options: [
      "Bình thường",
      "Ăn kém",
      "Đầy bụng",
      "Thích đồ nóng",
      "Thích đồ mát",
    ],
  },
  {
    key: "stool",
    label: "Đại tiện",
    options: ["Bình thường", "Táo", "Lỏng"],
  },
  {
    key: "urine",
    label: "Tiểu tiện",
    options: ["Bình thường", "Tiểu đêm", "Khác"],
  },
  {
    key: "body",
    label: "Cảm giác cơ thể",
    options: ["Hay lạnh tay chân", "Hay nóng trong", "Ra nhiều mồ hôi"],
  },
  {
    key: "mens",
    label: "Kinh nguyệt",
    options: ["Đều", "Không đều", "Đau bụng kinh", "Đã mãn kinh"],
    femaleOnly: true,
  },
]

export const TIME_PREFERENCES = ["Sáng", "Chiều", "Tối", "Cuối tuần"]

/** Kiểm soát nhiễm khuẩn khi tư vấn / đo sinh hiệu. */
export const INFECTION_CONTROL_ITEMS = [
  {
    key: "handHygiene",
    label: "Vệ sinh tay trước và sau tiếp xúc người bệnh",
  },
  {
    key: "disinfectDevices",
    label: "Khử khuẩn thiết bị đo (máy HA, kẹp SpO2, nhiệt kế) sau khi dùng",
  },
]

export const SPINE_FIELDS = [
  { key: "shoulder", label: "Lệch vai (mm)" },
  { key: "pelvis", label: "Lệch chậu (mm)" },
  { key: "cerv", label: "Đường cong cổ (°)" },
  { key: "thor", label: "Đường cong ngực (°)" },
  { key: "lumb", label: "Đường cong thắt lưng (°)" },
  { key: "cobb", label: "Góc vẹo ước tính (°)" },
] as const

/** Ngưỡng mặc định, bác sĩ có thể chỉnh sau khi dùng thực tế. */
export const ALERT_THRESHOLDS = {
  sysHigh: 160,
  diaHigh: 100,
  sysCrit: 180,
  diaCrit: 110,
  sysLow: 90,
  pulseHigh: 110,
  pulseLow: 50,
  tempHigh: 37.8,
  spo2Low: 94,
  spo2Crit: 90,
  painHigh: 8,
  cobbHigh: 20,
  elderlyAge: 65,
} as const
