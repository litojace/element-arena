# Phát hành 1.1

Làm từng bước, theo thứ tự. Có gì khác với chữ ở đây thì dừng, chụp màn hình, báo LEAD.

**Apple đã duyệt cả 1.1 và Founder Pack ngày 24/12.** Bạn đã chọn tự động phát hành, nên không cần bấm gì. `APPLE_APP_APPLE_ID` trên Render bạn đã xác nhận.

## Apple đã duyệt

**Bước 1 đến 4.** (Đã xong) Giữ `FOUNDER_PACK_ENABLED` = `on`.

**Bước 5.** (Đã xong) 1.1 lên App Store lúc 12:15 PM PT ngày 24/12.

**Bước 6. Thử bản thật** (tải từ App Store, không phải TestFlight). Bạn đã thử và báo "ổn hết" (khoảng 12:45 PM PT ngày 24/12), không nói rõ từng mục. Danh sách để xem lại khi cần:
1. Trang App Store của game ghi phiên bản **1.1**. Bấm **Update** hoặc **Open**.
2. Vào game, đăng nhập, đánh một trận với bot.
3. Tài khoản đã lưu, chưa có gói: Shop → Today có thẻ Founder, nút **Buy** kèm giá.
4. Khách (guest): thẻ nhắc lưu tài khoản, không có nút mua.
5. Máy còn bản 1.0: mở game, thấy **"A new version is out"** với nút **Update**. Có thể trễ vài giờ.

Có thẻ mà không thấy giá: chụp màn hình, báo LEAD. Có thể gói chưa kịp lên App Store.

**Bước 7. Lần mua thật đầu tiên.** Chọn một trong hai:
- **Chờ người chơi đầu tiên mua.** Bạn không cần làm gì, LEAD xem log.
- **Tự mua một lần. Lần này TRỪ TIỀN THẬT.** Dùng một tài khoản game đã lưu và chưa có gói, đừng dùng tài khoản demo. Phải nhận 6,000 coins, khung, hào quang, danh hiệu Founder, và thẻ đổi thành "Yours!".

Bị trừ tiền mà chưa nhận gói: đừng mua lại. Báo LEAD. App giữ giao dịch và tự gửi lại ở lần đăng nhập sau.

## Cho LEAD

- **Lần mua thật thành công** ghi ở log của game server: `arena-iap`, `store: apple`, `step: grant`, `environment: Production`, `duplicate: false`, `otherAccount: false`. Apple cũng có thể báo cho server, nên cùng một lần mua có thể có thêm dòng `duplicate: true`. Đó là bình thường.
- **Dòng cần để ý:** `step: refused` (hóa đơn bị từ chối, có lý do), `step: settings-unreadable` (biến trên Render đọc không được), và lỗi `APPLE_APP_APPLE_ID is needed for Production receipts`.
- **Cần dừng bán:** đề nghị owner đặt `FOUNDER_PACK_ENABLED` = `off`. Người đã trả tiền vẫn nhận được gói.
- Chưa kiểm: trạng thái và biến trên App Store Connect và Render, vì session không được xem.

Nguồn của Apple: [cách phát hành](https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/select-an-app-store-version-release-option/).
