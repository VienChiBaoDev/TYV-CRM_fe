/**
 * Bố cục bảng "Khách tôi đang chăm sóc" (xem `MyPatientsTable`), gom một chỗ để cột và bề rộng tối thiểu đổi cùng nhau.
 *
 * Bảng có 4 cột chia theo % (tổng 100%), mỗi ô tối đa hai dòng trong dòng cao 56px, nên từ 1280px đủ mọi thông tin của spec 5.5
 * mà không ẩn cột nào và không cuộn ngang: khách (tên, mã, gói đang chạy), SĐT, khám gần nhất cùng hẹn kế tiếp,
 * nhãn tái khám cùng đơn thuốc gần nhất. Vì chia theo % nên màn rộng thì mọi cột cùng nở, không cột nào để lại khoảng trống lớn.
 *
 * Thẻ ở 1280px rộng 598px: ở đó SĐT 108px (vừa số quốc tế 12 ký tự), khám/hẹn 132px, tái khám/thuốc 153px (vừa dòng thuốc dài nhất, 129px) đều đủ chỗ, còn cột khách khoảng 206px (vừa tên dài 184px).
 * `MY_PATIENTS_MIN_WIDTH_CLASS` thấp hơn 598px để vừa thẻ ở 1280px; điện thoại hẹp hơn thì bảng cuộn ngang trong thẻ.
 */
export const MY_PATIENTS_MIN_WIDTH_CLASS = "min-w-[580px]"

/** Class bề rộng từng cột (tổng 100%). */
export const MY_PATIENTS_COLUMNS = {
  patient: "w-[34.5%]",
  phone: "w-[18%]",
  visits: "w-[22%]",
  status: "w-[25.5%]",
} as const
