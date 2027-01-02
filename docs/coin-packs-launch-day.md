# Ngày ra mắt 2.0: việc theo thứ tự

**BẢN NHÁP, chưa bật gì cả.** Mỗi bước chỉ bắt đầu khi bước trước đã kiểm tra
xong. Cách tạo và gửi 5 gói xu: [coin-packs-owner-steps.md](coin-packs-owner-steps.md).

## Ba điều phải biết trước

- **Website có bản 2.0 trước App Store vài ngày.** Người duyệt của Apple cần máy
  chủ 2.0 đang chạy, nên phải đưa 2.0 lên trước rồi mới gửi duyệt. Trong mấy ngày
  đó website vẫn dùng giá cũ và không bán gói xu.
- **Trang Điều khoản phải xong trước khi build app gửi Apple**, vì app mang sẵn
  ngày của trang đó. Chữ đã được bạn duyệt ngày 1 tháng 1; cần thêm một tiếng
  đồng ý đăng vào đúng ngày.
- **Muốn ra mắt khoảng 2 tháng 1 thì nên gửi Apple trước cuối ngày thứ Ba 29
  tháng 12.** Apple duyệt 90% trong 48 giờ, rồi app cần tới 24 giờ mới hiện ở mọi
  nơi. Mỗi lúc chỉ gửi duyệt được một phiên bản, nên bản 1.2 phải xong trước.

## Thứ tự

| Bước                                | Ai làm                                    | Việc                                                                                                                                                                                                                     | Kiểm tra ngay sau đó                                                                                                                                                                                       | Quay lại                                                                                                      |
| ----------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **1. Điều khoản và Quyền riêng tư** | Claude, sau khi bạn đồng ý                | Đăng hai trang cùng lúc đưa 2.0 lên ([cách làm](terms-of-use.md))                                                                                                                                                        | Mở play.tussletails.com/terms.html và /privacy.html: đúng tên, đúng ngày, không còn chữ "draft". Đăng nhập trên website: bảng "One quick thing" hiện một lần, bấm Agree là vào Lobby, mở lại không hỏi nữa | Claude tắt câu hỏi bằng một bản cập nhật; app đã cài cũng ngừng hỏi. Hai trang vẫn để đó                      |
| **2. Trang Hỗ trợ**                 | Claude, sau khi bạn đồng ý                | Đăng ba câu S3, S4, S5 của [legal-2-0-changes.md](legal-2-0-changes.md) ([cách làm](terms-of-use.md)). **Phải xong trước khi bật gói xu:** trang hiện ghi Gói Sáng Lập là cách duy nhất để mua xu, bật lên là câu đó sai | Mở play.tussletails.com/support.html và tussletails.com/support/: mục "Can I buy coins with money?" có chữ "five coin packs", và có hai câu hỏi mới về gói xu                                              | Claude đưa câu cũ trở lại, sau khi gói xu đã tắt                                                              |
| **3. Bật gói xu**                   | Bạn, trên Render                          | `COIN_PACKS_ENABLED` = `on`                                                                                                                                                                                              | Bản 2.0 trên TestFlight: dấu + cạnh số xu mở bảng Nạp xu, có đủ 5 gói và giá. Mua thử gói nhỏ nhất (TestFlight không trừ tiền): được đúng 2.200 xu. Website không có dấu +, vậy là đúng                    | Đổi thành `off`. Dấu + biến mất ở lần đăng nhập hay mở Shop kế tiếp; gói đã trả tiền vẫn được giao xu         |
| **4. Gửi Apple**                    | Bạn                                       | Phần 2 của [trang các bước](coin-packs-owner-steps.md), nhớ chọn **Manually release this version**                                                                                                                       | Lượt gửi có đủ 6 món: bản 2.0 và 5 gói xu                                                                                                                                                                  | Mở lượt gửi trong mục App Review và rút lại                                                                   |
| **5. Đặt giờ giá mới**              | Bạn, trên Render, **sau khi Apple duyệt** | `SHOP_PRICES_FROM` = ngày giờ ra mắt, ví dụ `2027-01-02T10:00:00-08:00`                                                                                                                                                  | Log của máy chủ có dòng `shop-prices` với đúng giờ đó (viết theo giờ UTC: `2027-01-02T18:00:00.000Z`), không có chữ `problem`. Trước giờ đó skin Sử thi vẫn 3.500 xu, đúng giờ thành 4.000                 | Đổi thành `off`: giá cũ trở lại ngay. Ai đã mua giá mới thì không tự được hoàn phần chênh                     |
| **6. Phát hành**                    | Bạn                                       | Bản 2.0 ghi **Pending Developer Release** và 5 gói ghi **Approved** thì bấm **Release This Version** → **Confirm**                                                                                                       | iPhone đã cập nhật 2.0: trang Nạp xu (dấu + cạnh số xu) hiện 5 giá. Nên mua thật gói $1.99 một lần: được 2.200 xu, log có dòng `coins-credit` với `credited` và `Production`                               | Không rút lại được bản app đã phát hành. Có lỗi thì tắt gói xu (bước 3) hoặc giá mới (bước 5), rồi ra bản sửa |

**Vì sao giá mới đặt sau khi Apple duyệt:** nếu Apple duyệt trễ thì không có gì phải
sửa, và giá không tăng trước khi app 2.0 có trên App Store.

**Đừng gỡ gói xu trong App Store Connect để tạm dừng bán:** Apple dặn phải báo người
chơi trước ít nhất 31 ngày. Tắt trên Render là đủ.

**Đừng đụng `FOUNDER_PACK_ENABLED`.** Gói Sáng Lập giữ nguyên.

## Đặt một biến trên Render

1. Mở dashboard.render.com, bấm service **element-arena**.
2. Cột bên trái bấm **Environment**, rồi **Edit** (nếu có), rồi **Add variable**.
3. Dán tên vào ô Key, giá trị vào ô Value. Giờ California mùa đông có đuôi
   `-08:00`.
4. Ở nút lưu chọn **Save and deploy**. Máy chủ khởi động lại một lần; trận đang
   đánh được đánh nốt, tối đa gần 5 phút.

## Còn chờ bạn quyết

1. Đồng ý **đăng** trang Điều khoản, Quyền riêng tư và Hỗ trợ vào ngày đó. Chữ thì
   bạn đã duyệt ngày 1 tháng 1 năm 2027:
   [legal-2-0-changes.md](legal-2-0-changes.md).
2. Ngày giờ ra mắt.
3. Thư báo giá mới cho người chơi: gửi trước vài ngày, gửi đúng ngày, hay không
   gửi. Cả hai bản chữ đã viết sẵn
   ([coin-packs-store-drafts.md](coin-packs-store-drafts.md), phần 1).

<!-- Nguồn, đọc ngày 26 Dec 2026 (giờ California): thời gian duyệt
https://developer.apple.com/distribute/app-review/ ; phát hành bằng tay và 24 giờ
https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/select-an-app-store-version-release-option/ ;
một phiên bản mỗi lúc
https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/overview-of-submitting-for-review/ ;
31 ngày
https://developer.apple.com/help/app-store-connect/manage-in-app-purchases/set-availability-for-in-app-purchases/ -->
