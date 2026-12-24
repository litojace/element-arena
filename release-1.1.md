# Khi Apple trả lời về 1.1

Làm từng bước, theo thứ tự. Có gì khác với chữ ở đây thì dừng, chụp màn hình, báo LEAD.

## Làm ngay, trong lúc chờ

**Bước 1. Kiểm một biến trên Render.** Render → game server → **Environment** → tìm `APPLE_APP_APPLE_ID`. Giá trị phải là `6834571864` (số này công khai, có trong link App Store của game).

Vì sao cần: mua thử trên TestFlight không dùng biến này, nên thử đạt vẫn chưa chứng minh nó có. Nếu thiếu, người mua thật bị trừ tiền mà chưa nhận được gói. Sai hoặc thiếu thì báo LEAD, chưa phát hành.

## Nếu Apple duyệt

**Bước 2.** App Store Connect → **Apps** → TussleTails → trang **1.1**. Phải thấy **Pending Developer Release**. Mở **Monetization** → **In-App Purchases** → **Founder Pack**: phải là **Approved**.
- 1.1 được duyệt mà Founder Pack thì chưa: chưa phát hành, báo LEAD.

**Bước 3.** Báo LEAD "sắp phát hành". LEAD xem server đang chạy tốt rồi trả lời.

**Bước 4.** Trang **1.1** → **Release This Version** (góc trên bên phải) → **Confirm**. Giữ `FOUNDER_PACK_ENABLED` = `on`.

**Bước 5.** Chờ. Apple nói có thể mất đến 24 giờ để bản mới hiện trên App Store.

**Bước 6. Thử bản thật** (tải từ App Store, không phải TestFlight):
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

## Nếu Apple từ chối

1. Đừng trả lời Apple, đừng gỡ hay gửi lại gì.
2. Trang 1.1 → bấm link báo có vấn đề chưa xử lý (đầu trang) → chụp toàn bộ tin nhắn của Apple → gửi LEAD.
3. Giữ gói Founder BẬT.
4. Lỗi về chữ hoặc ảnh: sửa rồi gửi lại cùng build 584. Lỗi trong app: LEAD cho làm build mới từ `cfb6c90de`.

## Cho LEAD

- **Lần mua thật thành công** ghi ở log của game server: `arena-iap`, `store: apple`, `step: grant`, `environment: Production`, `duplicate: false`, `otherAccount: false`. Apple cũng có thể báo cho server, nên cùng một lần mua có thể có thêm dòng `duplicate: true`. Đó là bình thường.
- **Dòng cần để ý:** `step: refused` (hóa đơn bị từ chối, có lý do), `step: settings-unreadable` (biến trên Render đọc không được), và lỗi `APPLE_APP_APPLE_ID is needed for Production receipts`.
- **Cần dừng bán:** đề nghị owner đặt `FOUNDER_PACK_ENABLED` = `off`. Người đã trả tiền vẫn nhận được gói.
- Chưa kiểm: trạng thái và biến trên App Store Connect và Render, vì session không được xem.

Nguồn của Apple: [phát hành bằng tay](https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/select-an-app-store-version-release-option/), [trả lời App Review](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/reply-to-app-review-messages/).
