---
id: PRD-011
type: prd
status: draft
project: loyalty
owner: "@BA-Role"
tags: [admin, configuration, settings, brand]
created: 2026-03-11
updated: 2026-03-11
---
# PRD: Admin Configuration

## Mục lục

1. [Giới Thiệu](#1-giới-thiệu)
2. [Các Tính Năng Cấu Hình Chính (Global Settings)](#2-các-tính-năng-cấu-hình-chính-global-settings)
   - [2.1 General Settings (Cấu hình chung)](#21-general-settings-cấu-hình-chung)
   - [2.2 Levels (Hạng Thành Viên)](#22-levels-hạng-thành-viên)
   - [2.3 Points Rule (Luật Tích Điểm)](#23-points-rule-luật-tích-điểm)
   - [2.4 Referral Program (Chương Trình Giới Thiệu)](#24-referral-program-chương-trình-giới-thiệu)
   - [2.5 Integrations (Tích Hợp)](#25-integrations-tích-hợp)
3. [Tài Liệu Tham Khảo](#tài-liệu-tham-khảo)

---

## 1. Giới Thiệu

Module **Configuration** cho phép System Admin thiết lập các biến số toàn cục (Global Settings) để điều khiển luồng logic cốt lõi của toàn bộ hệ thống. Các thiết lập tại đây sẽ đổ xuống và áp dụng cho toàn mạng lưới Cửa hàng (All Stores) cũng như giao diện Customer Web.
Do LoyaWin là nền tảng SAAS, mọi cấu hình tại màn hình này được lưu trữ và có hiệu lực độc lập theo từng **Brand** (Thương hiệu thuê nền tảng).

---

## 2. Các Tính Năng Cấu Hình Chính (Global Settings)

### 2.1 General Settings (Cấu hình chung)

Nơi thiết lập các thông tin nhận diện cơ bản của hệ thống và các luồng vận hành nền.

- **Brand Information:**
  - `Brand Name`: Tên thương hiệu hiển thị trên Title bar trình duyệt và Template Email.
  - `Brand Logo`: Upload Logo chính (hiển thị tại Header của Web và Email).
  - `Favicon`: Upload Icon hiển thị ở Tab trình duyệt.
- **Email Receive Feedback:**
- - Thiết lập danh sách Email của các Supporter để nhận mail từ hệ thống khi User gửi feedback qua form "Contact Us".
  - Nếu bỏ trống, hệ thống tự động fallback dùng địa chỉ "SMTP default from email".
- _(Ghi chú: Mục này còn có placeholders cho SMTP config shortcut và Conversion Rate)._

### 2.2 Levels (Hạng Thành Viên)

Cấu hình các mốc thăng hạng, rớt hạng và đặc quyền của rank. Admin **chỉ có thể sửa (Edit)** thông số, **Không được phép Thêm/Xóa** rank (Cấu trúc DB mặc định khóa cứng các rank: Member, Gold, Diamond).

| Field                           | Mô tả & Ràng buộc (Description & Constraints)                                                                                                              |
| :------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Rank cycles**           | Chu kỳ xét lại hạng. Dropdown:`90 days`, `180 days`, `365 days`. (Nghĩa là thứ hạng hiện tại có hiệu lực X ngày kể từ khi thăng hạng). |
| **Level name**            | Tên hạng. (Lưu ý: "Member" là hạng trơn mặc định,`Target spending` mặc định = 0 và bị _Disable_, không cho phép sửa thông số này).    |
| **Target spending**       | Tổng chi tiêu tích lũy (Lifetime spending) cần đạt để Lên hạng (Tính theo tiền thanh toán thực tế, sau khi đã trừ Voucher/Points).          |
| **Earning rate**          | Tỷ lệ tích điểm so với giá trị hóa đơn (%). (Ví dụ: 10% → Khách tiêu 100€ sẽ được cộng 10 points).                                       |
| **Birthday bonus points** | Phần trăm (%) points thưởng thêm tự động khi giao dịch rơi vào ngày sinh nhật của khách.                                                        |
| **Benefit**               | Đoạn text mô tả đặc quyền của hạng, hiển thị ra giao diện Customer Web (Membership level information).                                             |
| **Icon**                  | Upload biểu tượng riêng cho Rank để hiện ra UI.                                                                                                         |

### 2.3 Points Rule (Luật Tích Điểm)

Cấu hình kiểm soát dòng đời của Point trong hệ thống.

- `Sign up reward`: Số points "chào sân" tự động cộng vào Ví khi user tạo tài khoản (Sign up) thành công.
- `Point reset days`: Vòng đời hết hạn của điểm số được nhận. Dropdown: `90 days`, `180 days`, `365 days`. _(Ví dụ: Điểm A được nhận vào ngày 01/01, nếu set=365, điểm A sẽ bốc hơi vào 01/01 năm sau)._

### 2.4 Referral Program (Chương Trình Giới Thiệu)

Cấu hình chiến dịch "Mời bạn bè" (Refer A Friend) phục vụ theo dõi nguồn gốc và thống kê cơ sở. Nhằm tinh giản vận hành ban đầu, hệ thống áp dụng **Mô hình không thưởng (Non-reward model)**, không phát sinh điểm thưởng tích lũy cho bất kỳ cấp độ nào.

- `Cookie Expiration`: Cấu hình giới hạn thời gian tracking links (mặc định 7 ngày). Qua mốc này, hệ thống sẽ ghi nhận User đăng ký mới dưới dạng truy cập tự nhiên (Organic User) và không liên kết với người giới thiệu.

### 2.5 Integrations (Tích Hợp)

Mục chuyên biệt để cấu hình máy chủ Gửi Mail (SMTP) phục vụ cho: OTP Send, Welcome Email, Forgot Pass, Monthly Statement...

- `SMTP Host` (VD: smtp.gmail.com) & `Port`.
- `Encryption` (TLS / SSL).
- `Sender email`: Địa chỉ mail gửi đi.
- `Sender Name`: Tên hiển thị người gửi (VD: Phuc Long Loyalty).
- `Test Connection`: Tính năng (Button) cực kỳ quan trọng, cho phép nhấn và gửi ngay cấu hình test đến hòm thư để kiểm tra sự kết nối trước khi Save Setting.

---

### 2.6 Quy chuẩn Vận hành Toàn cục (Global System Standards)

Ràng buộc cưỡng bức đối với tất cả lập trình viên và QA trên toàn bộ nền tảng LoyaWin:

#### a. Quy chuẩn Dữ liệu & Thời gian (Data & Time)

- **Lưu trữ Time:** 100% Timestamp trong Database lưu theo chuẩn **`UTC`**.
- **Hiển thị Time:** Frontend tự động convert từ UTC sang Múi giờ thiết bị của User cho các thành phần log/view.
- **Làm tròn Điểm (Point Math):**
  - Kiểu dữ liệu: Số nguyên dương (**`Integer`**).
  - Quy tắc: Bắt buộc **Làm tròn xuống** (**`Floor`**), loại bỏ phần thập phân.
  - *Ví dụ: Tính ra 123.99 pts -> Hệ thống chỉ ghi nhận 123 pts.*
- **Quy chuẩn Số dư Âm (Negative Balance Support):**
  - Hệ thống cho phép lưu số dư Ví Điểm mang **giá trị âm** (Vd: `-50 pts`) trong trường hợp nhân viên thực hiện **Hủy hóa đơn (Void Transaction)** sau khi khách hàng đã tiêu hết số điểm kiếm được trước đó.
  - **Quy tắc Khóa cứng (Redemption Lock):** Nếu `Current Balance < 0`, hệ thống lập tức khóa cứng API và ẩn UI đổi voucher của khách hàng cho đến khi họ mua sắm tích lũy đủ để điểm trở lại `>= 0`.

#### b. Quy chuẩn Tương tác & Bảo mật (UX & Security)

- **Chống Spam Hành động (Race Control):**
  - **Frontend:** Tất cả các nút bấm giao dịch (Claim Voucher, Join Brand, Submit Form...) BẮT BUỘC phải kích hoạt trạng thái **Loading/Lock UI** ngay sau click đầu tiên cho đến khi Backend trả kết quả thành công/thất bại.
  - **Backend (Race Condition Lock):** Hệ thống bắt buộc áp dụng cơ chế **Khóa Bi quan (Pessimistic Locking)** tại tầng Database (Sử dụng cú pháp `SELECT FOR UPDATE` khóa chặt dòng ghi dữ liệu Ví điểm/Ví tiền của Khách hàng ngay khi API xử lý giao dịch bắt đầu chạy) để triệt tiêu 100% rủi ro tạo điểm ảo hoặc đổi voucher trùng lặp thông qua các luồng gọi API song song.
- **Lọc dữ liệu đầu vào (Sanitization):** Hệ thống Backend bắt buộc thực hiện lệnh **Strip HTML/Script Tags** đối với mọi nội dung chữ người dùng nhập vào trước khi ghi vào DB.

#### c. Tuân thủ GDPR (Data Privacy & Right to be Forgotten)

- **Nguyên tắc Xóa Tài khoản:** Khi khách hàng yêu cầu xóa tài khoản, hệ thống tuyệt đối **Không dùng lệnh SQL `DELETE` vật lý** để tránh phá vỡ cấu trúc lịch sử giao dịch của doanh nghiệp.
- **Phương thức Mặt nạ hóa (Anonymization):** Toàn bộ dữ liệu định danh cá nhân (Họ tên, Email, Điện thoại) sẽ bị ghi đè tự động thành chuỗi vô danh `GDPR_Deleted_[Datetime_Hash]`.
- **Quy tắc Tái Đăng ký (Re-registration Policy):** Nếu người dùng cũ sử dụng lại Email đã từng xóa để đăng ký mới, hệ thống coi đây là một **Người dùng hoàn toàn mới (Fresh User)**. Tài khoản này sẽ được cấp 1 `User_ID` mới tinh, tuyệt đối không kế thừa hay liên kết với bất kỳ lịch sử giao dịch, điểm tích lũy hay hạng thành viên cũ nào.

---

## Tài Liệu Tham Khảo

1. [ClickUp Documentation - Configuration](https://app.clickup.com/9018436962/v/dc/8crmvb2-7838/8crmvb2-8958)
2. [[PRD-Membership-Tier-Logic]] _(Ghi chú bổ sung sau về Logic giảm hạng)_
3. [[SRS-Loyalty-System]]
4. [[Requirements-MOC]]

---

_Tài liệu được khởi tạo bởi TNMCORE-OS (BA Role) dựa trên tri thức ClickUp._
