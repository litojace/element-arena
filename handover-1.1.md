# Bàn giao 1.1 cho owner

**ĐANG CHỜ BUILD MỚI. Build 581 KHÔNG gửi cho Apple.** Tối 22/12 bạn đã quyết định 1.1 chờ thêm các hiệu ứng mới và vài bản sửa (danh sách ở dưới).

**Đừng bao giờ gắn build 578, 579, 580 hoặc 581 vào trang 1.1.** Thử trên 581: bạn thấy nút Turn mirror bị lỗi, các phần còn lại bạn nói ổn.

- Nhánh build mới: `release/ios-1.1`
- Commit mới: ____________ (LEAD điền)
- Số build mới: ____________ (LEAD điền)

**Đang ở đâu:** chờ LEAD báo commit mới. Chưa bấm Start Build. Từ bước 7 đến 20, làm theo `steps-7-20.md`. Trang này giữ lại danh sách thử và phần giải thích.

**Còn chờ, đủ danh sách:**

1. 20 màn ra sân và ăn mừng (#1611)
2. 8 màn ra sân và ăn mừng cũ hơn trong Shop (PR riêng, vào sau #1611)
3. Âm thanh mới cho cả game: skill, đòn đánh, boss raid, sân đấu, menu (#1595)
4. Bản sửa nút Turn mirror của raid Prismell (#1614)
5. 13 hào quang (aura) trong Shop
6. Hiệu ứng theo số sao của 7 khung boss
7. Tướng trong Lobby hiện nét hơn
8. Bản sửa Echo ở Spire

**Không có trong 1.1:** 18 chiêu cuối mới và 72 chiêu vẽ lại. Bạn đã quyết định tối 22/12 (khoảng 10:15 PM PT) để cho 2.0.

**LEAD kiểm trước khi chuyển `release/ios-1.1` tới commit mới:** nhánh này lấy từ `main`, nên cái gì đang bật trên `main` ở commit đó sẽ vào 1.1.

- [ ] Đủ 8 mục ở trên đã vào `main`.
- [ ] 18 chiêu cuối mới: chưa vào `main`, hoặc đã vào nhưng đang tắt với người chơi.
- [ ] 72 chiêu vẽ lại: chưa vào `main`, hoặc đã vào nhưng đang tắt với người chơi.

Mục nào chưa đạt thì chưa chuyển nhánh. Ghi lại commit đã kiểm.

Rồi mới tới build mới, và build đó phải thử đạt trên iPad. What's New đã duyệt, giữ nguyên; nếu cần sửa hay thêm dòng nào thì sẽ hỏi bạn trước. Ảnh cần xem lại với build mới: 08 (Shop) và mọi ảnh có tướng trong Lobby hoặc khung boss.

## A. Build

Bước 1 đã xong. Bước 2 đến 6 làm lại khi LEAD báo commit mới.

1. App Store Connect → **Apps** → TussleTails → **Xcode Cloud** → **Manage Workflows** → **Default** → mục **Start Conditions** → **(+)** → **Manual Start** → **Custom Branches** → thêm `release/ios-1.1` → **Save**. (1)
2. **Start Build** → chọn nhánh `release/ios-1.1`. (2)
   - Không thấy nhánh `release/ios-1.1` để chọn: kiểm lại bước 1 đã **Save** chưa. Vẫn không có thì chạy build từ Xcode trên máy Mac (cách làm ở mục (2) cuối trang), hoặc báo LEAD. Đừng chọn nhánh khác.
3. Mở build vừa chạy, mã commit phải khớp commit mới ở đầu trang. Khác thì dừng, báo LEAD.
4. Chờ **Archive** xanh (build 578 mất 78 phút, nên lâu chưa chắc là kẹt). Đỏ thì mở log "Run ci_post_clone.sh script", gửi lỗi ĐẦU TIÊN cho LEAD.
5. Tab **TestFlight**: chờ bản **1.1** xử lý xong rồi cài vào iPad. **Giữ một máy ở bản 1.0 của App Store** cho bước 18:
   - Tốt nhất là một máy thứ ba (của người nhà cũng được) còn bản 1.0. Khi đó cài 1.1 lên cả iPhone luôn.
   - Chỉ có một iPhone và một iPad: khoan cài 1.1 lên iPhone, làm phần iPhone của "Thử trước" trên iPad. Xong kiểm tra bản 1.0 ở bước 18 thì cài 1.1 lên iPhone và thử, trước khi gửi.
   - Đừng trông vào việc cài 1.1 rồi quay lại 1.0: chưa tìm thấy trang Apple nào ghi rõ cách làm khi bản thử còn hạn.
6. Thử trên build MỚI: "Thử lại build mới", rồi "Thử trước", ở dưới. Ghi lại mục nào đạt. Có gì sai thì báo LEAD.

## B, C, D. Bước 7 đến 20

Xem `steps-7-20.md`.

## Thử trên TestFlight

**Thử lại build mới**

iPad, sau khi cài đè. Làm từ trên xuống. Mục có dấu ⏳ là phần chưa vào `main` lúc viết (23/12, giờ PT); LEAD xóa dấu khi nó vào, hoặc xóa cả mục nếu 1.1 không có nó.

1. **Số build:** TestFlight ghi đúng số ở đầu trang.
2. **Turn mirror** (raid Prismell): đứng cạnh gương, chạm một cái: gương xoay một nấc ngay lúc chạm, tướng KHÔNG ra đòn. Chạm thật nhanh 8 cái: đủ một vòng, về lại hướng cũ. Vừa giữ joystick vừa chạm: vẫn xoay. Đánh thường và dùng skill vào gương: gương KHÔNG xoay.
3. **Look away** (cùng raid): giữ nút thì nút màu kem, tướng quay lưng lại boss; thả ra thì hết. Hai nút quanh Dash, không đè nút nào.
4. **Lobby, tướng:** nét như con pet đứng cạnh. Xoay iPad sang chiều ngang bên kia: vẫn nét, không nháy. ⏳ (#1620)
5. **Lobby, để yên 5 phút:** máy không nóng bất thường. Thử cả trên iPhone, vì iPhone vẽ nặng hơn trước nhiều nhất. ⏳ (#1620)
6. **Nhạc Lobby và Plaza:** bài mới, lặp lại không bị hụt. Ra màn hình chính rồi mở lại app: nhạc phát tiếp.
7. **Tiếng menu:** bấm nút có tiếng; kéo danh sách bắt đầu từ một nút thì KHÔNG kêu. ⏳ (#1595)
8. **Chọn den:** Snow Cabin ghi "Lv 15"; tài khoản cấp 15 trở lên đứng vào được, không mất coins.
9. **Khung boss** (Wardrobe): bấm xem khung của một boss: mỗi sao thêm một thứ mới; đứng một mình thì chuyển động nhẹ, trong danh sách thì đứng yên. ⏳ (#1619)
10. **Hào quang** (Shop): xem Northern-lights, Nebula, Lantern: vòng quanh chân, thấy được giày, không che mặt. ⏳ (13 hào quang)
11. **Màn ra sân** (Shop): xem Portal, Firecracker, Flurry, Wind-up: không bị cắt ở mép. ⏳ (#1611)
12. **Màn ăn mừng** (Shop): xem Clock-tower, Snow-globe, Balloon, Disco: không bị cắt ở mép, kết thúc gọn. ⏳ (#1611)
13. **2 trận Vs AI:** hai trận phát hai bài khác nhau. Lúc hạ gục: thấy sân thêm khoảng 1 giây rồi màn hình kế mới hiện ra; bấm chọn nâng cấp vẫn ăn.
14. **Tiếng trong trận:** skill, đòn trúng, cảnh báo cạnh bẫy đều nghe rõ; sân không có tiếng nền. ⏳ (#1595)
15. **Độ mượt:** 2 trận 2v2 nguyên trận ở đồ họa High, rồi 2 trận ở Low: không giật lúc nhiều chiêu cuối nổ cùng lúc, hình không thiếu mảng nào. ⏳ (#1617)
16. **Raid Lumiwick:** lò than mới, thấy rõ lúc tắt và lúc cháy.
17. **Raid Tidelotl**, chiêu High Tide: nước hiện rõ ngay từ lúc bắt đầu gây sát thương.
18. **Chữ báo chiêu trong raid:** đọc rõ, không bị cắt (thử thêm tiếng Tây Ban Nha). Mỗi boss có tiếng cảnh báo riêng. ⏳ (phần tiếng: #1595)
19. **Kết quả raid:** hàng sao dưới khung boss đọc đủ, không bị khung của người trên che. ⏳ (#1619)
20. **Spire từ tầng 51** (nếu đã leo tới): bản sao Echo nhìn rõ trên nền lửa.
21. **Missions, Friends, Wardrobe:** vài chữ và icon có màu (đồng hồ xanh dương, dấu tick xanh lá), vẫn đọc rõ.

iPhone (sau khi xong kiểm tra bản 1.0 ở bước 18, hoặc ngay nếu có máy thứ ba)
- 1 trận Vs AI và Lobby: vào bình thường, có nhạc, không báo lỗi. Ra màn hình chính rồi mở lại app: nhạc vẫn phát tiếp.
- Raid **Prismell**: hai nút không đè nút khác, tên đọc rõ.
- Raid có đồng đội, bấm Stack, Revive hoặc Bait: dấu hiệu của đồng đội nằm trên bảng tên, đọc rõ. (Cần thêm một người chơi.)
- Match history: mỗi dòng đọc đủ chữ. Missions: dòng trên cùng không bị cắt.

Build mới lấy từ main, nên làm lại cả "Thử trước" ở dưới, trừ mục bạn đã báo đạt trên 578.

**Thử trước (bước 6)**

iPhone (nếu đang giữ iPhone ở bản 1.0: làm các mục này trên iPad trước, rồi làm lại trên iPhone ở bước 18)
- Mở app, vào Lobby: vào bình thường, không báo lỗi.
- PLAY → **Vs AI**, đánh 1 trận: trúng đòn thì tướng trượt lùi mượt, không giật nhảy; camera đẩy nhẹ một cái, không rung lắc; nút bấm y như cũ.
- Lobby → **PLAZA**: đồng cỏ, cây, quảng trường, bến tàu có tranh mới; chỗ nào dùng được (câu cá, Photo Spot…) có nút xanh dương sáng.

iPad
- Đánh 1 trận: joystick và nút skill to hơn, giãn ra hơn, ngón cái với tới hết, không nút nào đè nhau.
- Raid **Prismell**: khi có Turn mirror và Look away, hai nút đứng quanh Dash, Look away bên trái, Turn mirror bên phải, tên nằm phía trên và đọc rõ.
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
