export const INFO_TABS = {
  INFO: "info",
  OTHER: "other",
} as const

/** Checklist trước thủ thuật; lưu theo key nên đổi chữ hiển thị không ảnh hưởng buổi cũ */
export const PRE_PROCEDURE_CHECKLIST = [
  { key: "identity", label: "Xác nhận đúng người bệnh (họ tên + năm sinh)" },
  { key: "indication", label: "Đối chiếu chỉ định của bác sĩ khám" },
  { key: "not_hungry", label: "Không đói (đã ăn trong vòng vài giờ)" },
  { key: "not_exhausted", label: "Không quá mệt / mất ngủ nặng hôm nay" },
  { key: "pregnancy_asked", label: "Đã hỏi lại thai kỳ" },
  { key: "anticoagulant_asked", label: "Đã hỏi lại thuốc chống đông" },
  {
    key: "no_skin_infection",
    label: "Không nhiễm trùng / tổn thương da vùng thủ thuật",
  },
  { key: "no_alcohol", label: "Không uống rượu bia trước thủ thuật" },
  { key: "hygiene", label: "Vệ sinh tay, sát khuẩn vùng thủ thuật" },
  {
    key: "sterile_needle",
    label: "Kim vô khuẩn dùng một lần, còn hạn sử dụng",
  },
  { key: "safe_position", label: "Tư thế an toàn, giữ ấm, che chắn kín đáo" },
] as const

export const STATUS_FILTER = {
  IN_PROGRESS: "in-progress",
  COMPLETED: "completed",
} as const

export const filterInputClassName =
  "border-slate-250 w-full rounded-lg border bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"

export const labelClassName = "text-xs font-bold text-slate-700"
export const fieldClassName = "text-xs"
