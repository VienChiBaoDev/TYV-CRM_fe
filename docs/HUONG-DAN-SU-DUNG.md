# Hướng dẫn sử dụng — Thượng Y Viên CRM

Hệ thống quản trị phòng khám Đông Y: khách hàng, hồ sơ bệnh án, lịch hẹn, điều trị, thanh toán, kho thuốc và danh mục dịch vụ.

---

## Mục lục

1. [Đăng nhập & đăng xuất](#1-đăng-nhập--đăng-xuất)
2. [Giao diện chung](#2-giao-diện-chung)
3. [Khách hàng & hồ sơ bệnh án](#3-khách-hàng--hồ-sơ-bệnh-án)
4. [Lịch hẹn](#4-lịch-hẹn)
5. [Lịch làm việc](#5-lịch-làm-việc)
6. [Bệnh án chuẩn](#6-bệnh-án-chuẩn)
7. [Dịch vụ điều trị](#7-dịch-vụ-điều-trị)
8. [Vật tư tiêu hao](#8-vật-tư-tiêu-hao)
9. [Dược liệu & sản phẩm](#9-dược-liệu--sản-phẩm)
10. [Công thức đơn](#10-công-thức-đơn)
11. [Cài đặt (Quản trị viên)](#11-cài-đặt-quản-trị-viên)
12. [Vai trò người dùng](#12-vai-trò-người-dùng)
13. [Các mục đang phát triển](#13-các-mục-đang-phát-triển)
14. [Thuật ngữ thường dùng](#14-thuật-ngữ-thường-dùng)

---

## 1. Đăng nhập & đăng xuất

### Đăng nhập

1. Mở trang web → màn hình **Đăng nhập**.
2. Nhập **Email** và **Mật khẩu**.
3. Bấm **Đăng nhập**.
4. Sau khi thành công, hệ thống đưa bạn vào **Danh sách khách hàng**.

> Nếu sai thông tin hoặc hết phiên, bạn sẽ được đưa về trang đăng nhập.

### Đăng xuất

Ở thanh menu bên trái (sidebar), bấm **Đăng xuất** ở cuối danh sách.

---

## 2. Giao diện chung

### Thanh menu bên trái (Sidebar)

Menu chia theo nhóm:

| Nhóm              | Mục menu                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------ |
| **Vận hành**      | Dashboard, Lịch hẹn, Lịch làm việc, Khách hàng, Bệnh án chuẩn, Dịch vụ điều trị, Vật tư tiêu hao |
| **Nhân sự & KPI** | Doanh thu & KPI, Hoa hồng & Lương                                                                |
| **Bán hàng**      | Danh mục trong kho, Bài thuốc mẫu, Đơn thuốc                                                     |
| **Quản trị**      | Cài đặt _(chỉ Quản trị viên)_                                                                    |

### Chọn cơ sở (chi nhánh)

Ở sidebar có ô **Cơ sở**:

- **Quản trị viên**: chọn bất kỳ cơ sở nào (hoặc tất cả nếu được hỗ trợ).
- Nhân viên khác: chỉ thấy cơ sở được gán; nếu có nhiều cơ sở thì có thể đổi.

> Hầu hết danh sách (khách hàng, lịch hẹn…) theo **cơ sở đang chọn**. Hãy kiểm tra cơ sở trước khi thao tác.

### Thông tin tài khoản

Sidebar hiển thị tên người dùng và vai trò (Quản trị viên / Bác sĩ / Trợ lý / Nhân viên).

---

## 3. Khách hàng & hồ sơ bệnh án

Đây là quy trình làm việc chính hàng ngày.

### 3.1. Danh sách khách hàng

**Menu:** Vận hành → **Khách hàng**

Bạn có thể:

- Xem bảng: Khách hàng, SĐT, Nguồn, Người giới thiệu
- Lọc theo **cơ sở**
- Bấm **Tạo mới hồ sơ** để thêm khách
- Bấm một dòng để mở **hồ sơ bệnh án**
- Bấm **Sửa** để chỉnh thông tin khách (tên, giới tính, SĐT, ngày sinh, địa chỉ, nguồn, bác sĩ / trợ lý phụ trách)

### 3.2. Tạo hồ sơ mới

1. Bấm **Tạo mới hồ sơ**.
2. Điền tab **Thông tin chung**:
   - Giới tính (Nam / Nữ), họ tên, SĐT, ngày sinh, địa chỉ
   - **Nguồn**: Khách vãng lai, BN giới thiệu, Facebook, Zalo…
   - Gán **bác sĩ** / **trợ lý**
3. (Tuỳ chọn) Tạo luôn **lịch hẹn** kèm hồ sơ.
4. Tab **Khách**: thông tin bổ sung (CMND/CC, thỏa thuận…) nếu có.
5. Bấm **Lưu**.

### 3.3. Hồ sơ bệnh án

Mở từ danh sách khách hàng. Trang gồm thông tin tổng quan và các tab chức năng.

**Phần đầu trang**

- Mã hồ sơ, thông tin nhân khẩu, thẻ/kiêng kỵ
- Chỉ số: Lần khám, Ngày điều trị, Tái khám
- **Đặt lịch** — tạo lịch hẹn cho khách
- **Thêm lần khám** — thêm buổi khám mới
- **Xuất BA** — in / xuất bệnh án

#### Tab Lần khám

- Xem timeline các lần khám
- Xem/sửa: sinh hiệu (HA, mạch), triệu chứng, mạch chẩn, đơn thuốc & dược liệu, ảnh lâm sàng
- **Báo đơn cho dược sĩ**: tạo phiếu đóng gói; nếu kho chưa đủ vị thì cảnh báo (vẫn báo được)
- **Thêm vị**: chặn nếu kho cơ sở không đủ (hết hàng, không đủ số lượng, hoặc lô đã hết hạn dùng)
- Trạng thái lần khám: Khám đầu, Tái khám, Online, Cần TD, Kế hoạch
- Chế độ: Online / Trực tiếp
- Cách sắc thuốc: Sắc trước / thường / sau; Sắc sẵn / Không sắc
- Lưu công thức đơn khi kê đơn; tải lên / xóa ảnh lâm sàng

#### Tab Dịch vụ

- Thêm / sửa / hủy dịch vụ gắn với khách
- Theo dõi tiến độ buổi điều trị (thanh tiến trình)
- Giá, VAT, giảm giá

#### Tab Thanh toán

- Xem tổng hợp: Tổng tiền, Đã thanh toán, Còn lại, Tiền cọc, Sản phẩm, Dịch vụ, Hoàn trả
- Thêm **thanh toán** hoặc **hoàn tiền**
- **Tiền cọc**: bấm **+** để nhận cọc, **−** để trả lại cọc chưa dùng. Mỗi khách có một số dư cọc chung
- Dùng cọc khi thu: chọn dịch vụ, bấm **Dùng cọc** (hoặc nhập ô **Trừ cọc** từng dịch vụ); phần còn lại là tiền thu của khách
- Hoàn tiền dịch vụ có thể tick **Chuyển vào tiền cọc** để dùng cho dịch vụ khác, không trả tiền ra
- **Lịch sử cọc**: chỉ hiện các phiếu nhận, trừ, hoàn vào và trả cọc
- Trang Doanh thu tính tiền cọc vào **ngày nhận cọc**; khi trừ cọc không tính thêm lần nữa
- Hình thức: **Tiền mặt** / **Chuyển khoản** / **Quẹt thẻ**

#### Tab Điều trị

- Xem lịch sử điều trị
- Bấm **Điều trị** để ghi buổi: chọn dịch vụ đã thanh toán, điền form buổi, vật tư tiêu hao, ảnh, nhân viên thực hiện
- Lọc: Đang điều trị / Hoàn thành

#### Tab Bệnh án

- Form bệnh án chính thức (YHCT + YHHD)
- **Lưu**, **In**, làm mới form
- Dùng khi **Xuất BA**

---

## 4. Lịch hẹn

**Menu:** Vận hành → **Lịch hẹn**

### Xem lịch

- Lịch theo **tuần**; chuyển tuần bằng nút điều hướng
- Lọc theo **bác sĩ**

### Tạo / sửa lịch

1. Bấm ô trống trên lịch hoặc nút tạo lịch.
2. Chọn: khách hàng, bác sĩ, trợ lý, thời gian, ghi chú, trạng thái.
3. Lưu.

### Tiếp nhận & hủy

- **Tiếp nhận**: khách đã đến (check-in)
- **Hủy lịch**: hủy cuộc hẹn

### Trạng thái lịch hẹn

| Trạng thái | Ý nghĩa      |
| ---------- | ------------ |
| Đã đặt     | Mới tạo      |
| Xác nhận   | Đã xác nhận  |
| Đã đến     | Đã tiếp nhận |
| Hoàn tất   | Xong buổi    |
| Không đến  | Vắng mặt     |
| Đã hủy     | Đã hủy       |

Từ thẻ lịch hẹn có thể mở nhanh hồ sơ bệnh án của khách.

---

## 5. Lịch làm việc

**Menu:** Vận hành → **Lịch làm việc**

1. Chọn **nhân viên**.
2. Xem lưới lịch theo tuần.
3. Tạo / sửa ca: loại **Ca làm** hoặc **Nghỉ**.
4. **Nghỉ hôm nay** — đánh dấu OFF nhanh trong ngày.

---

## 6. Bệnh án chuẩn

**Menu:** Vận hành → **Bệnh án chuẩn**

### Bệnh nhân sắp đến hạn tái khám (7 ngày)

- Danh sách khách cần tái khám trong 7 ngày tới
- **Đặt nhanh** hoặc **Đổi lịch**
- Trạng thái: Đã đặt lịch / Chưa đặt lịch

### Đánh giá lâm sàng

- Danh sách chờ đánh giá
- Gửi kết quả: Tiến triển tốt, Bình thường, Cần hội chẩn, Hủy lịch (+ ghi chú)

---

## 7. Dịch vụ điều trị

**Menu:** Vận hành → **Dịch vụ điều trị**

Quản lý **danh mục** dịch vụ / sản phẩm dùng khi bán và gắn vào hồ sơ khách.

Bạn có thể:

- Quản lý **nhóm dịch vụ** (thêm / sửa nhóm) ở cột bên trái
- Tìm kiếm, lọc theo trạng thái (Hoạt động / Ngưng), đơn vị, loại (Dịch vụ / Sản phẩm)
- Thêm / sửa mục và giá

---

## 8. Vật tư tiêu hao

**Menu:** Vận hành → **Vật tư tiêu hao**

### Tab Danh mục

- Tìm kiếm, thêm / sửa vật tư
- **Nhập kho**
- Trạng thái, định mức cho 1 buổi điều trị

### Tab Lịch sử tiêu hao

- Xem lịch sử dùng vật tư
- Lọc theo từ khóa, khoảng ngày; phân trang

---

## 9. Dược liệu & sản phẩm

**Menu:** Bán hàng → **Danh mục trong kho**

Trang **Quản lý kho thuốc**:

- Tìm kiếm, lọc đơn vị, phân trang
- Thêm / sửa thuốc – dược liệu dùng khi kê đơn trong lần khám
- **Phân loại kho**: Vị thuốc / Nguyên liệu / Thành phẩm / Vật tư tiêu hao. Vật tư ở đây là của phòng dược, không hiện khi kê đơn và khác với mục **Vật tư tiêu hao** dùng khi điều trị
- **Tồn tối thiểu**: tổng tồn xuống tới mức này thì báo "Sắp hết hàng"

### Quản lý kho dược

**Menu:** Bán hàng → **Quản lý kho dược** (kho riêng từng cơ sở, theo cơ sở đang chọn)

- Đầu trang: số đơn chưa làm, lô sắp hết hạn / hết hạn, mặt hàng sắp hết / hết hàng
- **Nhập kho**: chọn phân loại, điền form rồi bấm Nhập kho; danh sách đã nhập ở bên dưới. Nhập nhầm thì xoá lô (khi chưa xuất) và nhập lại
- **Tồn kho**: tồn từng lô và tổng tồn. Lô kiểm nghiệm "Không đạt" không tính vào tồn. "Sắp hết hạn" là còn 1 tháng tới HSD
- **Nhiệt độ - độ ẩm**: ghi số đo; đạt khi ≤ 30°C và ≤ 75%
- Tồn kho **chưa tự trừ** khi bốc thuốc
- **Cảnh báo thiếu hàng** lúc báo đơn và trên phiếu dược: so lượng cần (số lượng vị × số thang) với tổng tồn lô đạt kiểm nghiệm, chưa hết HSD, tại cơ sở của phiếu. Không chặn báo đơn; vị kê tay (không gắn danh mục) không kiểm tra

---

## 10. Công thức đơn

**Menu:** Bán hàng → **Bài thuốc mẫu**

- Tìm kiếm công thức
- Thêm / xem / sửa / xóa công thức (thành phần dược liệu)
- Dùng lại khi kê đơn trong hồ sơ bệnh án

---

## 11. Cài đặt (Quản trị viên)

**Menu:** Quản trị → **Cài đặt** — chỉ tài khoản **ADMIN**.

Người dùng khác không thấy menu này; nếu mở URL trực tiếp sẽ bị chuyển về danh sách khách hàng.

### Tab Tài khoản nhân sự

- Thêm / sửa nhân viên
- Gán vai trò, cơ sở
- Bật / tắt hoạt động

### Tab Cơ sở

- Thêm / sửa chi nhánh phòng khám
- Bật / tắt hoạt động

### Tab Tài khoản ngân hàng

- Thêm / sửa tài khoản ngân hàng (dùng cho chuyển khoản / hoàn tiền)
- Bật / tắt hoạt động

---

## 12. Vai trò người dùng

| Vai trò           | Mô tả ngắn                                                |
| ----------------- | --------------------------------------------------------- |
| **Quản trị viên** | Toàn quyền vận hành + **Cài đặt**; đổi mọi cơ sở          |
| **Bác sĩ**        | Làm việc vận hành (khám, lịch, điều trị…); cơ sở được gán |
| **Trợ lý**        | Hỗ trợ vận hành; cơ sở được gán                           |
| **Nhân viên**     | Vận hành theo phân quyền cơ sở                            |

> Trên giao diện, hầu hết màn hình vận hành mở được cho mọi role đã đăng nhập. **Cài đặt** chỉ dành cho Quản trị viên.

---

## 13. Các mục đang phát triển

Các trang sau hiện là **Coming soon** (chưa dùng được):

- Dashboard
- Doanh thu & KPI
- Hoa hồng & Lương

Khi mở, hệ thống hiển thị thông báo đang phát triển và có thể dẫn về danh sách khách hàng.

---

## 14. Thuật ngữ thường dùng

| Thuật ngữ                         | Giải thích                                            |
| --------------------------------- | ----------------------------------------------------- |
| Khách hàng / Bệnh nhân            | Người đến khám / điều trị                             |
| Hồ sơ bệnh án                     | Toàn bộ thông tin khám, dịch vụ, thanh toán, điều trị |
| Cơ sở / Chi nhánh                 | Phòng khám đang làm việc                              |
| Lần khám                          | Một buổi khám / tái khám                              |
| Lịch hẹn                          | Cuộc hẹn theo lịch                                    |
| Tiếp nhận                         | Check-in khi khách đến                                |
| Người giới thiệu                  | Người giới thiệu khách                                |
| Nguồn khách hàng                  | Nơi khách biết đến phòng khám                         |
| Dịch vụ / Sản phẩm                | Mục trong danh mục bán / điều trị                     |
| Buổi điều trị                     | Một session trong gói dịch vụ                         |
| Đơn thuốc / Dược liệu             | Thuốc kê trong lần khám                               |
| Công thức đơn                     | Bộ vị thuốc dùng lại                                  |
| Sắc (trước / thường / sau)        | Thứ tự sắc thuốc                                      |
| Thanh toán / Tiền cọc / Hoàn tiền | Ghi nhận tiền vào / cọc / trả lại                     |
| Vật tư tiêu hao                   | Vật tư dùng trong điều trị                            |
| Xuất BA                           | In / xuất bệnh án                                     |
| Tái khám                          | Lịch khám lại                                         |
| Mạch chẩn / Tứ chẩn / YHCT / YHHD | Chẩn đoán Đông y / kết hợp YHHĐ                       |
| Ca làm / Nghỉ                     | Lịch làm việc nhân sự                                 |

---

## Quy trình gợi ý hàng ngày

```
Đăng nhập → Chọn đúng Cơ sở
    → Xem Lịch hẹn → Tiếp nhận khách
    → Mở Hồ sơ bệnh án
        → Thêm / sửa Lần khám (kê đơn nếu cần)
        → Gắn Dịch vụ → Thanh toán
        → Ghi Điều trị + vật tư
    → Cập nhật Bệnh án chuẩn (tái khám / đánh giá)
Đăng xuất khi hết ca
```

---

_Tài liệu dành cho người dùng cuối hệ thống Thượng Y Viên CRM. Cập nhật theo phiên bản giao diện hiện tại._
