# 1.1: bước 7 đến 20

**1.1 (build 584) đã gửi, đang Waiting for Review** (1:25 AM PT ngày 24/12), đủ hai mục: iOS App 1.1 và Founder Pack. **Bước 7 đến 20 đã xong hết.**

Gói Founder bật từ 1:31 AM PT ngày 24/12, giữ BẬT đến khi Apple duyệt xong. Có gì sai thì báo LEAD trước, đừng tự gỡ bản đã gửi.

**Khi Apple trả lời:** làm theo `release-1.1.md`.

**Chữ đã đổi tối 23/12:** What's New (bước 9) và ghi chú Apple (bước 11). Nếu trang 1.1 đang lưu nháp chữ cũ, xóa đi rồi dán lại từ hai file mới.

Làm từng bước, theo thứ tự. Mỗi bước xong rồi mới qua bước kế. Có gì khác với chữ ở đây thì dừng, chụp màn hình, báo LEAD.

- Commit của build: `cfb6c90de5811f50109f78100fb42a7cb66f878a` (nhánh `main`)
- Số build đã gửi: **584**. Đừng đổi sang build khác.
- Zip ảnh (đã duyệt, đã kiểm đủ 20 ảnh): https://github.com/litojace/element-arena/raw/5f8b2ef8bf1494fb1970c8f1146de5c45ce80656/app-store-screenshots-1.1-build.zip
  - Tên file phải là `app-store-screenshots-1.1-build.zip`. Đừng dùng zip tải trước đó, tên không có chữ `-build`.

## Điền trang 1.1 (chỉ lưu nháp)

**Bước 7.** App Store Connect → **Apps** → TussleTails. Thanh bên trái, dưới **iOS**, mở trang **1.1**.

**Bước 8.** Xóa ảnh cũ. Tải ảnh trong zip ở đầu trang lên, đúng thứ tự 01 đến 10:
- 10 ảnh `iphone` (2622 × 1206) vào ô iPhone cỡ vừa.
- 10 ảnh `ipad` (2752 × 2064) vào ô iPad 13 inch.
- Bấm **Save** (góc trên bên phải).

**Bước 9.** Ô **What's New in This Version**: xóa chữ cũ nếu có, dán nguyên file `whats-new-1.1.txt`.

**Bước 10.** Mục **Build** → **(+)** → (đã xong, với build 584) chọn build → **Done** → **Save**.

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

## Bật gói, thử, gửi (đã xong, đừng làm lại)

**Bước 17. BẬT GÓI FOUNDER.** Chỉ làm khi bước 16 đủ hai mục, và build mới đã thử đạt trên TestFlight.
Render → game server → **Environment** → `FOUNDER_PACK_ENABLED` = `on` → lưu → chờ deploy xong.

**Bước 18.** Thử, đúng thứ tự (chi tiết: `handover-1.1.md`, "Thử trên TestFlight"):
1. Máy còn bản **1.0** của App Store, tài khoản đã lưu, chưa có gói: Shop → Today. Phải KHÔNG có thẻ Founder.
2. Máy có bản **1.1**, tài khoản demo: có thẻ Founder, nút **Buy** kèm giá, nút **Restore purchases**. Chỉ nhìn, ĐỪNG mua.
3. Máy có bản **1.1**, khách (guest): thẻ nhắc lưu tài khoản, không mua được.
4. Máy có bản **1.1**, một tài khoản khác đã lưu: bấm **Buy** (TestFlight không trừ tiền). Nhận 6,000 coins, khung, hào quang, danh hiệu Founder; thẻ đổi thành "Yours!".
5. Nếu iPhone đang giữ bản 1.0: giờ cài 1.1 lên, thử phần iPhone.

**Bước 19.** (Trước khi gửi; giờ đã gửi thì đừng tắt gói.) Có mục nào ở bước 18 sai, hoặc không thấy giá: KHÔNG gửi. Đặt `FOUNDER_PACK_ENABLED` = `off`, báo LEAD.

**Bước 20.** Đạt hết: mở lại **Draft Submissions** → **Submit for Review**. Trạng thái đổi sang **Waiting for Review**. Giữ gói BẬT suốt lúc Apple duyệt.
