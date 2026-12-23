# 1.1: bước 7 đến 20

**ĐANG CHỜ BUILD MỚI. Build 581 KHÔNG gửi cho Apple.** Tối 22/12 bạn đã quyết định 1.1 chờ thêm các hiệu ứng mới còn lại trong Shop (#1611) và bản sửa nút Turn mirror của raid Prismell. Bước 10 và bước 14 đến 20 đóng lại cho tới khi có build mới. Những gì đã lưu nháp trên trang 1.1 cứ để nguyên.

Làm từng bước, theo thứ tự. Mỗi bước xong rồi mới qua bước kế. Có gì khác với chữ ở đây thì dừng, chụp màn hình, báo LEAD.

- Commit của build: ____________ (chờ LEAD)
- Số build: ____________ (chờ LEAD. KHÔNG BAO GIỜ chọn 578, 579, 580 hoặc 581)
- Zip ảnh: [tải ở đây](https://github.com/litojace/element-arena/raw/0c36c3d30d16172e0723dcc212996b6d45c6cc7a/app-store-screenshots-1.1.zip) (LEAD đã duyệt, tải lên được; đừng dùng các zip tải trước đó) Sẽ kiểm lại với build mới.

## Điền trang 1.1 (chỉ lưu nháp)

**Bước 7.** App Store Connect → **Apps** → TussleTails. Thanh bên trái, dưới **iOS**, mở trang **1.1**.

**Bước 8.** Xóa ảnh cũ. Tải ảnh trong zip ở đầu trang lên, đúng thứ tự 01 đến 10:
- 10 ảnh `iphone` (2622 × 1206) vào ô iPhone cỡ vừa.
- 10 ảnh `ipad` (2752 × 2064) vào ô iPad 13 inch.

**Bước 9.** Ô **What's New in This Version**: dán nguyên file `whats-new-1.1.txt`.

**Bước 10. (ĐANG ĐÓNG)** Chỉ làm khi build mới (số ở đầu trang) đã hiện trong TestFlight và đã thử đạt trên iPad. Mục **Build** → **(+)** → chọn đúng số đó → **Done** → **Save**.

**Bước 11.** Mục **App Review Information**:
- Bật **Sign-in required**, điền tài khoản demo (cấp 5 trở lên, đã lưu, CHƯA có gói Founder).
- Ô **Notes**: xóa chữ cũ, dán nguyên file `reviewer-notes-1.1.txt`.

**Bước 12.** Mục **App Store Version Release**: chọn **Manually release this version**. Apple duyệt xong, bạn tự bấm phát hành.

**Bước 13.** Bấm **Save** (góc trên bên phải).

## Gộp 1.1 và gói Founder (chưa gửi)

**Bước 14.** Trang 1.1 → **Add for Review** → **Create New Submission**.

**Bước 15.** Thanh bên trái, dưới **Monetization** → **In-App Purchases** → **Founder Pack** → **Add for Review** → chọn bản nháp đang có 1.1. Nếu hỏi: chọn **iOS**, phiên bản **1.1**.

**Bước 16.** Mở **Draft Submissions** (góc dưới bên phải). Phải thấy đủ HAI mục: iOS 1.1 và Founder Pack. Thiếu một mục thì đừng gửi.

Xem luôn bốn chỗ này, session không xem được:
- **App Privacy**: có **Purchases → Purchase History**, Linked to the user, mục đích App Functionality, không tracking.
- **App Information** → App Store Server Notifications, Version 2: Production và Sandbox đều là `https://element-arena-np34.onrender.com/api/founder/apple/notifications`.
- Render → game server → **Environment**: có đủ TÊN `FOUNDER_PACK_ENABLED`, `APPLE_APP_BUNDLE_ID`, `APPLE_APP_APPLE_ID`, `APPLE_ROOT_CAS`, `SUPABASE_SERVICE_ROLE_KEY`. Đừng gửi giá trị cho ai.
- **Small Business Program** (phí 15% thay vì 30%): đã nộp đơn chưa? Nên nộp trước khi gói bán thật.

## Bật gói, thử, gửi (làm liền trong một buổi)

**Bước 17. BẬT GÓI FOUNDER.** Chỉ làm khi bước 16 đủ hai mục, và build mới đã thử đạt trên TestFlight.
Render → game server → **Environment** → `FOUNDER_PACK_ENABLED` = `on` → lưu → chờ deploy xong.

**Bước 18.** Thử, đúng thứ tự (chi tiết: `handover-1.1.md`, "Thử trên TestFlight"):
1. Máy còn bản **1.0** của App Store, tài khoản đã lưu, chưa có gói: Shop → Today. Phải KHÔNG có thẻ Founder.
2. Máy có bản **1.1**, tài khoản demo: có thẻ Founder, nút **Buy** kèm giá, nút **Restore purchases**. Chỉ nhìn, ĐỪNG mua.
3. Máy có bản **1.1**, khách (guest): thẻ nhắc lưu tài khoản, không mua được.
4. Máy có bản **1.1**, một tài khoản khác đã lưu: bấm **Buy** (TestFlight không trừ tiền). Nhận 6,000 coins, khung, hào quang, danh hiệu Founder; thẻ đổi thành "Yours!".
5. Nếu iPhone đang giữ bản 1.0: giờ cài 1.1 lên, thử phần iPhone.

**Bước 19.** Có mục nào ở bước 18 sai, hoặc không thấy giá: KHÔNG gửi. Đặt `FOUNDER_PACK_ENABLED` = `off`, báo LEAD.

**Bước 20.** Đạt hết: mở lại **Draft Submissions** → **Submit for Review**. Trạng thái đổi sang **Waiting for Review**. Giữ gói BẬT suốt lúc Apple duyệt.
