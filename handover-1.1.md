# Bàn giao 1.1 cho owner

**Build 578 chỉ để thử. ĐỪNG gắn 578 vào trang 1.1, đừng gửi nó cho Apple.** Sẽ có build mới, lấy từ main, gồm nút mới của raid Prismell và những phần khác đã sẵn sàng. LEAD chốt danh sách.

- Nhánh build mới: `release/ios-1.1`
- Commit mới: ____________ (LEAD điền)
- Số build mới: ____________ (LEAD điền)

**Làm được ngay hôm nay:** phần B1 (bước 7, 11, 12, 13) và mục "Kiểm một lần trước bước 17". Thử build 578 (bước 5, 6) thì tùy bạn: build mới khác nhiều, nên dù sao cũng phải thử lại. Không có gì gấp: khi build mới xong, LEAD sẽ đi cùng bạn từng bước một lượt.
**Phải chờ:** ảnh (bước 8), What's New (bước 9), ô Notes, bước 2, 3, 4 (chạy build mới), bước 10, và bước 14 đến 20. Chưa bật `FOUNDER_PACK_ENABLED`.

## A. Build

Bước 1 đã xong. Bước 2 đến 4 làm lại khi LEAD báo commit mới đã kiểm tra xanh.

1. App Store Connect → **Apps** → TussleTails → **Xcode Cloud** → **Manage Workflows** → **Default** → mục **Start Conditions** → **(+)** → **Manual Start** → **Custom Branches** → thêm `release/ios-1.1` → **Save**. (1)
2. **Start Build** → chọn nhánh `release/ios-1.1`. (2)
   - Không thấy nhánh `release/ios-1.1` để chọn: kiểm lại bước 1 đã **Save** chưa. Vẫn không có thì chạy build từ Xcode trên máy Mac (cách làm ở mục (2) cuối trang), hoặc báo LEAD. Đừng chọn nhánh khác.
3. Mở build vừa chạy, mã commit phải khớp commit mới ở đầu trang. Khác thì dừng, báo LEAD.
4. Chờ **Archive** xanh (build 578 mất 78 phút, nên lâu chưa chắc là kẹt). Đỏ thì mở log "Run ci_post_clone.sh script", gửi lỗi ĐẦU TIÊN cho LEAD.
5. Tab **TestFlight**: chờ bản **1.1** xử lý xong rồi cài vào iPad. **Giữ một máy ở bản 1.0 của App Store** cho bước 18:
   - Tốt nhất là một máy thứ ba (của người nhà cũng được) còn bản 1.0. Khi đó cài 1.1 lên cả iPhone luôn.
   - Chỉ có một iPhone và một iPad: khoan cài 1.1 lên iPhone, làm phần iPhone của "Thử trước" trên iPad. Xong kiểm tra bản 1.0 ở bước 18 thì cài 1.1 lên iPhone và thử, trước khi gửi.
   - Đừng trông vào việc cài 1.1 rồi quay lại 1.0: chưa tìm thấy trang Apple nào ghi rõ cách làm khi bản thử còn hạn.
6. Thử phần "Thử trước" ở dưới, trên build 578. Ghi lại mục nào đạt. Có gì sai thì báo LEAD. Khi có build mới, cài đè lên iPad rồi làm phần "Thử lại build mới".

## B1. Điền trang phiên bản 1.1 (làm được hôm nay, không cần build)

Các bước này chỉ lưu nháp, chưa gửi gì cho Apple. Đừng bấm **Add for Review**.

7. Thanh bên trái, dưới **iOS**: mở trang **1.1** đã có sẵn.
11. **App Review Information**: bật Sign-in required, điền tài khoản demo (cấp 5 trở lên, đã lưu, CHƯA có gói Founder). Ô **Notes** để sau.
12. **App Store Version Release**: nên chọn **Manually release this version**, để bạn tự bấm lúc phát hành.
13. **Save** (góc trên bên phải).

## B2. Chờ build mới

8. Tải 20 ảnh trong zip **MỚI** ([tải ở đây](https://github.com/litojace/element-arena/raw/89186a3f32e1e4dd98834d039d410c58c6ac4d3a/app-store-screenshots-1.1.zip)), đúng thứ tự 01 đến 10: 10 ảnh `iphone` vào phần iPhone, 10 ảnh `ipad` vào phần iPad. Còn ảnh cũ thì xóa. Đừng dùng zip cũ: ảnh 01 và 06 trong đó đã lỗi thời. Đợi LEAD báo build mới đã chốt rồi mới tải lên.
9. **What's New in This Version**: dán `whats-new-1.1-proposed.txt`, sau khi bạn duyệt (bản tiếng Việt của các dòng mới: `whats-new-1.1-additions.md`).
   - Ô **Notes** của App Review Information: xóa chữ cũ, dán `reviewer-notes-1.1-proposed.txt`, sau khi bạn duyệt.

10. Mục **Build** → **(+)** → chọn build mới, số ở đầu trang (KHÔNG phải 578) → **Done** → **Save**.

## C. Gộp 1.1 và gói Founder vào một lần nộp (chưa gửi)

14. Trang 1.1 → **Add for Review** → **Create New Submission**.
15. Thanh bên trái, dưới **Monetization** → **In-App Purchases** → **Founder Pack** → **Add for Review** → chọn đúng bản nháp đang có 1.1. Nếu hỏi thì chọn **iOS**, phiên bản **1.1**.
16. **Draft Submissions** (góc dưới bên phải): phải thấy đủ HAI mục, iOS 1.1 và Founder Pack. Thiếu một mục thì đừng gửi.

## Kiểm một lần trước bước 17 (session không xem được các mục này)

- App Store Connect → **App Privacy**: có **Purchases → Purchase History**, Linked to the user, mục đích App Functionality, không dùng để tracking.
- **App Information** → App Store Server Notifications, Version 2: cả Production và Sandbox đều trỏ về `https://element-arena-np34.onrender.com/api/founder/apple/notifications`.
- Render → game server → **Environment**: có đủ các TÊN `FOUNDER_PACK_ENABLED`, `APPLE_APP_BUNDLE_ID`, `APPLE_APP_APPLE_ID`, `APPLE_ROOT_CAS`, `SUPABASE_SERVICE_ROLE_KEY`. Đừng gửi giá trị cho ai.
- **Small Business Program** (phí 15% thay vì 30%): đã nộp đơn chưa? Nên nộp trước khi gói bán thật.

## D. Bật gói, thử, rồi gửi ngay trong giờ đó

17. **Trước khi bật gói:** #1572 phải đã vào main và server đã deploy xong (LEAD xác nhận). Chưa thì đừng bật: người chơi bản 1.0 sẽ thấy nút chết "Price unavailable".

    Rồi mới vào Render → game server → **Environment** → `FOUNDER_PACK_ENABLED` = `on` → lưu, chờ deploy xong. Người chơi bản 1.0 không thấy thẻ nào.
18. Thử, theo thứ tự:
    - **Đầu tiên, trên máy còn bản 1.0 của App Store:** đăng nhập một tài khoản đã lưu, CHƯA có gói Founder → Shop → Today. Phải KHÔNG có thẻ Founder, không có nút chết "Price unavailable". Nếu có: đặt lại `FOUNDER_PACK_ENABLED` = `off` ngay, báo LEAD.
    - Rồi thử phần "Thử Founder" ở dưới, trên máy có bản 1.1.
    - Nếu iPhone còn chờ: cài 1.1 lên iPhone và làm phần iPhone của "Thử lại build mới" và "Thử trước". Sai gì thì tắt gói, báo LEAD, đừng gửi.
19. Không có giá, hoặc mua thử hỏng: KHÔNG gửi, đặt lại `FOUNDER_PACK_ENABLED` = `off`, báo LEAD.
20. Đạt hết: vào lại bản nháp → **Submit for Review**. Trạng thái chuyển sang **Waiting for Review**. Giữ gói bật suốt lúc Apple duyệt.

## Thử trên TestFlight

**Thử lại build mới**

iPad, sau khi cài đè
- TestFlight ghi đúng số build mới, không phải 578.
- Lobby và Plaza: có bài nhạc mới, lặp lại không bị hụt. Ra màn hình chính rồi mở lại app: nhạc vẫn phát tiếp.
- 2 trận Vs AI: hai trận phát hai bài khác nhau. Lúc hạ gục: thấy sân thêm khoảng 1 giây rồi màn hình kế mới hiện ra; bấm chọn nâng cấp vẫn ăn.
- Raid **Prismell**: đủ hai nút Turn mirror và Look away, đúng hình bạn đã duyệt, quanh Dash, không đè nút nào.
  - Đứng cạnh gương, bấm Turn mirror một cái: gương xoay một nấc; bấm nhanh hai cái: hai nấc. Đánh thường và dùng skill vào gương: gương KHÔNG xoay.
  - Giữ Look away: nút đổi sang màu kem và tướng quay lưng lại boss; thả ra thì hết.
- Raid **Lumiwick**: lò than mới, thấy rõ lúc tắt và lúc cháy.
- Raid **Tidelotl**, chiêu High Tide: nước hiện rõ ngay từ lúc bắt đầu gây sát thương.
- Chữ báo chiêu trong raid: đọc rõ, không bị cắt (thử thêm tiếng Tây Ban Nha).
- Wardrobe hoặc Shop: xem thử vài màn ra sân và ăn mừng (Skyfall, Tidal Voyage, Ember Festival): cảnh mới, không bị cắt ở mép.
- Chọn den: Snow Cabin ghi "Lv 15"; tài khoản cấp 15 trở lên đứng vào được, không mất coins.

iPhone (sau khi xong kiểm tra bản 1.0 ở bước 18, hoặc ngay nếu có máy thứ ba)
- 1 trận Vs AI và Lobby: vào bình thường, có nhạc, không báo lỗi. Ra màn hình chính rồi mở lại app: nhạc vẫn phát tiếp.
- Raid **Prismell**: hai nút không đè nút khác, tên đọc rõ.
- Match history: mỗi dòng đọc đủ chữ. Missions: dòng trên cùng không bị cắt.

Build mới lấy từ main, nên làm lại cả "Thử trước" ở dưới, trừ mục bạn đã báo đạt trên 578.

**Thử trước (bước 6, trên build 578)**

iPhone (nếu đang giữ iPhone ở bản 1.0: làm các mục này trên iPad trước, rồi làm lại trên iPhone ở bước 18)
- Mở app, vào Lobby: vào bình thường, không báo lỗi.
- PLAY → **Vs AI**, đánh 1 trận: trúng đòn thì tướng trượt lùi mượt, không giật nhảy; camera đẩy nhẹ một cái, không rung lắc; nút bấm y như cũ.
- Lobby → **PLAZA**: đồng cỏ, cây, quảng trường, bến tàu có tranh mới; chỗ nào dùng được (câu cá, Photo Spot…) có nút xanh dương sáng.

iPad
- Đánh 1 trận: joystick và nút skill to hơn, giãn ra hơn, ngón cái với tới hết, không nút nào đè nhau.
- Raid **Prismell**: khi có Turn mirror và Look away, hai nút đứng quanh Dash, Look away bên trái, Turn mirror bên phải, tên nằm phía trên và đọc rõ. (Trên 578 hai nút này còn hình cũ, đó là đúng.)
- Đang giữ joystick thì xoay iPad từ ngang bên này sang ngang bên kia: nút về đúng chỗ, tướng không tự chạy mãi sau khi thả tay.

Máy gập (nếu có)
- Máy gập Android không cài được TestFlight: mở play.tussletails.com trên màn hình trong, đánh 1 trận, gập/mở máy giữa trận. Mở ra nút to và giãn hơn, gập lại về cỡ điện thoại, không nút nào bị kẹt.

**Thử Founder (bước 18)**, Shop → Today
- Tài khoản demo: thẻ Founder ở trên cùng, có nút **Buy** kèm giá và nút **Restore purchases**. Chỉ nhìn, ĐỪNG mua bằng tài khoản này.
- Khách (guest): thẻ nhắc lưu tài khoản trước, không mua được.
- Một tài khoản game khác, đã lưu: bấm **Buy**. TestFlight chạy sandbox, Apple không trừ tiền. Nhận 6,000 coins, khung, hào quang và danh hiệu Founder; thẻ đổi thành "Yours!".
- Nếu Apple Account trên máy đã từng mua thử gói này cho tài khoản game khác, game sẽ báo gói thuộc tài khoản kia. Đó là đúng, không phải lỗi: thử bằng Apple Account khác.
- Nếu chỉ thấy dòng **Restore purchases** ở cuối tab, nghĩa là Apple chưa trả giá: làm bước 19.

## Độ chắc chắn

(1) Trang Apple có ghi Manual Start áp dụng cho nhánh bạn chọn, một workflow được có nhiều start condition, và sửa được trong tab Xcode Cloud. Tên "Custom Branches" chỉ thấy ghi ở phần Branch Changes; "Manage Workflows" và "Save" không thấy ghi ở trang đó.
(2) Không thấy trang Apple nào ghi cách bấm Start Build trên web. Trong Xcode thì có: Report navigator → Control-click workflow → Start Build → chọn nhánh.
