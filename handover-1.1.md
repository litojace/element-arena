# Bàn giao 1.1 cho owner

**1.1 (build 584) ĐANG CHỜ APPLE DUYỆT** (Waiting for Review, gửi lúc 1:25 AM PT ngày 24/12).

- Bản đã gửi có đủ HAI mục: **iOS App 1.1 (584)** và **Founder Pack**. Giữ nguyên, đừng gỡ.
- **Giữ `FOUNDER_PACK_ENABLED` = `on` suốt lúc Apple duyệt.** 1.1 được gửi trước khi bật và thử gói, nên bước 17 đến 19 đang làm bây giờ, LEAD hướng dẫn.
- **584, không phải 583.** 584 được Xcode Cloud tự build lúc 12:00 AM PT ngày 24/12, từ `main` ở commit `cfb6c90de5811f50109f78100fb42a7cb66f878a` (suy ra từ giờ chạy, GitHub không ghi số build). So với 583 (`6d6a51f`, bản đã thử trên iPad), app chỉ khác bốn file CSS: thẻ giới thiệu tướng trước trận và dòng chữ tải trận tiếng Việt.
- **Nếu 1.1 cần sửa lỗi:** bắt đầu từ commit `cfb6c90de`, không từ `release/ios-1.1`.
- Đừng gắn build nào khác vào trang 1.1.

Các bước trên trang App Store nằm ở `steps-7-20.md`. 1.1 đã gửi, đủ hai mục (bước 16 và 20). Còn lại: bước 17 đến 19 với LEAD.

**Không có trong 1.1:** 18 chiêu cuối mới và 72 chiêu vẽ lại, để cho 2.0.

## A. Build

Bước 1 đến 6 đã xong trên iPad (với build 583). Phần iPhone làm ở bước 18, hoặc ngay nếu có máy thứ ba còn bản 1.0.

1. App Store Connect → **Apps** → TussleTails → **Xcode Cloud** → **Manage Workflows** → **Default** → mục **Start Conditions** → **(+)** → **Manual Start** → **Custom Branches** → thêm `release/ios-1.1` → **Save**. (1)
2. (Đã xong, đừng bấm lại) **Start Build** → chọn nhánh `release/ios-1.1`. (2)
   - Không thấy nhánh `release/ios-1.1` để chọn: kiểm lại bước 1 đã **Save** chưa. Vẫn không có thì chạy build từ Xcode trên máy Mac (cách làm ở mục (2) cuối trang), hoặc báo LEAD. Đừng chọn nhánh khác.
3. (Đã xong) Mở build vừa chạy, mã commit phải khớp commit mới ở đầu trang. Khác thì dừng, báo LEAD.
4. (Đã xong) Chờ **Archive** xanh (581 mất khoảng 3 phút, 578 mất 78 phút, nên lâu chưa chắc là kẹt). Đỏ thì mở log "Run ci_post_clone.sh script", gửi lỗi ĐẦU TIÊN cho LEAD.
5. Tab **TestFlight**: chờ bản **1.1** xử lý xong rồi cài vào iPad. **Giữ một máy ở bản 1.0 của App Store** cho bước 18:
   - Tốt nhất là một máy thứ ba (của người nhà cũng được) còn bản 1.0. Khi đó cài 1.1 lên cả iPhone luôn.
   - Chỉ có một iPhone và một iPad: khoan cài 1.1 lên iPhone, làm phần iPhone của "Thử trước" trên iPad. Xong kiểm tra bản 1.0 ở bước 18 thì cài 1.1 lên iPhone và thử, trước khi gửi.
   - Đừng trông vào việc cài 1.1 rồi quay lại 1.0: chưa tìm thấy trang Apple nào ghi rõ cách làm khi bản thử còn hạn.
6. Thử trên build MỚI: "Thử lại build mới", rồi "Thử trước", ở dưới. Ghi lại mục nào đạt. Có gì sai thì báo LEAD.

## B, C, D. Bước 7 đến 20

Xem `steps-7-20.md`.

## Thử trên TestFlight

**Thử lại build mới**

iPad, sau khi cài đè. Làm từ trên xuống. Tên trong ngoặc là tên khi game để tiếng Việt.

1. **Số build:** TestFlight ghi đúng số ở đầu trang.
2. **Turn mirror** (raid Prismell): đứng cạnh gương, chạm một cái: gương xoay một nấc ngay lúc chạm, tướng KHÔNG ra đòn. Chạm thật nhanh 8 cái: đủ một vòng, về lại hướng cũ. Vừa giữ joystick vừa chạm: vẫn xoay. Đánh thường và dùng skill vào gương: gương KHÔNG xoay.
3. **Look away** (cùng raid): giữ nút thì nút màu kem, tướng quay lưng lại boss; thả ra thì hết. Hai nút quanh Dash, không đè nút nào.
4. **Lobby, tướng:** nét như con pet đứng cạnh. Xoay iPad sang chiều ngang bên kia: vẫn nét, không nháy.
5. **Lobby, màn ra sân rộng:** mặc Nova (Ra sân Nova, quà cấp 65) hoặc Skyfall (Ra sân Trời Sa), chạm vào tướng của bạn tới khi màn ra sân chạy: tướng vẫn nét và đứng yên, cảnh chạy ra tới mép màn hình, không giật. Rồi nhờ một người bạn có màn ra sân vào party đúng lúc cảnh của bạn đang chạy. Nếu giật, ghi lại đang dùng iPad nào.
6. **Lobby, bạn bè ra vào party:** một người bạn vào rồi rời: không ai nháy, ai cũng vẫn nét.
7. **Lobby, để yên 5 phút:** máy không nóng bất thường. Thử cả trên iPhone, vì iPhone vẽ nặng hơn trước nhiều nhất.
8. **Nhạc Lobby và Plaza:** bài mới, lặp lại không bị hụt. Ra màn hình chính rồi mở lại app: nhạc phát tiếp.
9. **Tiếng menu:** bấm nút có tiếng; kéo danh sách bắt đầu từ một nút thì KHÔNG kêu.
10. **Chọn den:** Snow Cabin ghi "Lv 15"; tài khoản cấp 15 trở lên đứng vào được, không mất coins.
11. **Khung boss** (Wardrobe): bấm các nút sao dưới khung: mỗi sao thêm một thứ mới. Đứng một mình thì chuyển động nhẹ, trong danh sách thì đứng yên.
12. **Hào quang trong Shop** (13 cái): xem Northern-lights (Bắc Cực Quang), Nebula (Tinh Vân), Lantern (Đèn Lồng): nằm trên sàn quanh chân, thấy được giày, không che mặt. Vào trận và Plaza: to bằng trong menu.
13. **Hào quang phần thưởng** (raid, cấp độ, mùa): lướt nhanh một lượt trong Wardrobe: mỗi cái một hình riêng, nằm trên sàn, không che mặt.
14. **Màn ra sân** (Shop): xem Portal (Cổng Không Gian), Firecracker (Pháo Nổ), Flurry (Bão Tuyết), Wind-up (Lên Dây Cót): không bị cắt ở mép.
15. **Màn ăn mừng** (Shop): xem Clock-tower (Tháp Đồng Hồ), Snow-globe (Quả Cầu Tuyết), Balloon (Bóng Bay), Disco: không bị cắt ở mép, kết thúc gọn.
16. **2 trận Vs AI:** hai trận phát hai bài khác nhau. Lúc hạ gục: thấy sân thêm khoảng 1 giây rồi màn hình kế mới hiện ra; bấm chọn nâng cấp vẫn ăn.
17. **Tiếng trong trận:** skill, đòn trúng, cảnh báo cạnh bẫy đều nghe rõ; sân không có tiếng nền.
18. **Độ mượt:** 2 trận 2v2 nguyên trận ở đồ họa High, rồi 2 trận ở Low: không giật lúc nhiều chiêu cuối nổ cùng lúc, hình không thiếu mảng nào. Ở Low, hào quang trong Lobby vẫn hiện, chỉ đứng yên: đó là đúng.
19. **Raid Lumiwick:** lò than mới, thấy rõ lúc tắt và lúc cháy.
20. **Raid Tidelotl**, chiêu High Tide: nước hiện rõ ngay từ lúc bắt đầu gây sát thương.
21. **Chữ báo chiêu trong raid:** đọc rõ, không bị cắt (thử thêm tiếng Tây Ban Nha). Mỗi boss có tiếng cảnh báo riêng.
22. **Kết quả raid:** khung boss của từng người hiện đủ, không che tên hay khung người khác. Dưới khung KHÔNG còn hàng sao: đó là đúng.
23. **Spire từ tầng 51** (nếu đã leo tới): bản sao Echo nhìn rõ trên nền lửa.
24. **Missions, Friends, Wardrobe:** vài chữ và icon có màu (đồng hồ xanh dương, dấu tick xanh lá), vẫn đọc rõ.

**Lỗi đã biết, để bản sau, không cần báo:** trên iPad, tiếng Việt, chữ "ĐANG CHỌN" bị mất chữ N cuối. Bản 1.0 cũng vậy.

iPhone (sau khi xong kiểm tra bản 1.0 ở bước 18, hoặc ngay nếu có máy thứ ba)
- 1 trận Vs AI và Lobby: vào bình thường, có nhạc, không báo lỗi. Ra màn hình chính rồi mở lại app: nhạc vẫn phát tiếp.
- Raid **Prismell**: hai nút không đè nút khác, tên đọc rõ.
- Raid có đồng đội, bấm Stack, Revive hoặc Bait: dấu hiệu của đồng đội nằm trên bảng tên, đọc rõ. (Cần thêm một người chơi.)
- Match history: mỗi dòng đọc đủ chữ. Missions: dòng trên cùng không bị cắt.

Build mới lấy từ main, nên làm lại cả "Thử trước" ở dưới, trừ mục trùng với danh sách trên.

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
