# Năm gói xu: từng bước trong App Store Connect

**BẢN NHÁP, chưa làm gì cả.** Chỉ chủ game bấm các bước này. Số xu lấy từ code
(`packages/shared/src/coin-packs.ts`); `tests/unit/coin-pack-store-steps.test.ts`
báo lỗi nếu trang này lệch với code hoặc dài quá giới hạn của Apple. Việc của
ngày ra mắt: [coin-packs-launch-day.md](coin-packs-launch-day.md).

Tên nút lấy từ trang hướng dẫn của Apple, đọc ngày 26 Dec 2026 (giờ California).
Chưa thử trong App Store Connect, nên tên nút có thể khác một chút.

## Lúc nào làm

- **Phần 1 (tạo 5 gói): làm được ngay bây giờ.** Gói mới tạo chưa bán cho ai
  và không ảnh hưởng gói Sáng Lập đang bán.
- **Phần 2 (gửi duyệt): chờ bản 2.0.** Apple bắt gói tiêu hao (Consumable) đầu
  tiên phải gửi chung với một phiên bản mới của app.

## Phần 1. Tạo từng gói

Làm đủ các bước này cho gói 1, rồi lặp lại cho gói 2 đến 5. Chữ để dán nằm ở
phần "Chữ để copy" bên dưới.

**Tạo gói**

1. Mở appstoreconnect.apple.com, bấm **Apps**, chọn **TussleTails**.
2. Cột bên trái, dưới chữ **Monetization**, bấm **In-App Purchases**.
3. Bấm nút **+**.
4. Chọn **Consumable**. Đừng chọn Non-Consumable (đó là loại của gói Sáng Lập).
5. Dán **Reference Name** và **Product ID**. Soi lại Product ID từng ký tự: lưu
   rồi là không sửa được, xoá gói cũng không dùng lại được mã đó.
6. Bấm **Create**.

**Chọn nước bán**

7. Ở mục **Availability**, bấm **Set Up Availability**.
8. Chọn hết tất cả các nước, rồi bỏ chọn 33 nước trong danh sách "Các nước bỏ
   chọn" bên dưới.
9. Nhìn con số ở trên cùng: phải là **142 of 175**. Khác số này là còn sót hoặc
   bỏ nhầm một nước.
10. Bấm **Done**.

Nếu hiện hộp thoại có nút **Next** ở bước này thì bấm **Cancel** và dừng lại: đó
là trang của cả app, đổi ở đó là gỡ game khỏi các nước ấy.

**Đặt giá**

11. Ở mục **Price Schedule**, bấm **Add Pricing**.
12. Nước gốc: **United States (USD)**. Chọn đúng giá của gói, bấm **Next**.
13. Apple hiện giá ở các nước khác. Để nguyên, đừng sửa. Bấm **Next**, rồi
    **Confirm**.

**Tên và mô tả**

14. Ở mục **App Store**, phần **Localization**, bấm **Add Localization** (hoặc
    nút **+**), chọn **English (U.S.)**.
15. Dán **Display Name** và **Description**, rồi lưu lại. Chỉ cần tiếng Anh.

**Cho người duyệt của Apple**

16. Kéo xuống mục **Review Information**, bấm **Choose File**, chọn hình
    [coins-iap-2868x1320.png](coin-packs/iap-review/coins-iap-2868x1320.png).
    Cả 5 gói dùng chung hình này. Nếu Apple không nhận cỡ đó thì dùng
    [coins-iap-2688x1242.png](coin-packs/iap-review/coins-iap-2688x1242.png).
17. Dán **Review Notes** của đúng gói đó.
18. Bấm **Save** ở góc trên. Chưa bấm Save là chưa lưu.
19. Trạng thái phải là **Prepare for Submission**. Nếu Apple báo còn thiếu thông
    tin thì mở lại gói đó xem mục nào còn trống.

**Để trống, đừng đụng:** mục **Image** (hình quảng cáo gói trên App Store),
**Tax Category**, và mọi thứ trong gói **Founder Pack** (chỉ đổi phần mô tả, ở
phần 3, khi tới lúc).

## Phần 2. Gửi duyệt cùng bản 2.0

Chỉ làm khi trang [ngày ra mắt](coin-packs-launch-day.md) nói tới bước này: gói xu
phải bật trên Render trước, nếu không người duyệt mở game ra không thấy gói nào.

1. Vào trang của bản **2.0**, chọn đúng build. Ở mục **App Store Version
   Release** chọn **Manually release this version**, bấm **Save**. Nhờ vậy ngày
   ra mắt là do bạn bấm, không phải do Apple duyệt xong lúc nào.
2. Bấm **Add for Review**, chọn tạo lượt gửi mới (**Create New Submission**).
   Chưa bấm Submit.
3. Cột bên trái, bấm **In-App Purchases**, bấm **Edit**, đánh dấu cả 5 gói xu.
4. Bấm **Add for Review**, chọn đúng lượt gửi đang có bản 2.0.
5. Bấm **App Review** ở cột bên trái, mở lượt gửi đó. Phải thấy **6 món**: bản
   2.0 và 5 gói xu.
6. Bấm **Submit for Review**.

Apple nói khoảng một nửa số lượt gửi được duyệt trong 24 giờ, và 90% trong 48
giờ. Nếu Apple từ chối một món thì các món kia cũng phải chờ: đừng xoá gói nào,
gửi lời nhắn của Apple cho Claude.

**Nếu App Store Connect hiện bảng câu hỏi "Digital Goods and Services":** dừng
lại và hỏi Claude trước khi bấm Save. Câu trả lời cho Liên minh châu Âu bị khoá
12 tháng.

## Phần 3. Gói Sáng Lập: đổi mô tả thành 12.000 xu

Giá, tên và Product ID giữ nguyên. Chỉ làm **sau khi bản 2.0 đã lên máy chủ**
(bước 1 của trang [ngày ra mắt](coin-packs-launch-day.md)): từ lúc đó người mua
mới nhận 12.000 xu, và không ai đọc 12.000 mà chỉ nhận 6.000.

1. Cột bên trái, bấm **In-App Purchases**, mở **Founder Pack**.
2. Ở mục **App Store**, phần **Localization**, mở **English (U.S.)**.
3. Thay **Description** bằng dòng dưới đây, rồi lưu lại. Vừa đúng 45 ký tự, mức
   tối đa của Apple.

   ```founder-description
   12,000 coins, a Founder frame, aura and title
   ```

4. Ở mục **Review Information**, thay hình bằng
   [founder-iap-2868x1320.png](founder/iap-review/founder-iap-2868x1320.png) nếu
   Apple cho đổi. Không đổi được thì bỏ qua.
5. Apple phải duyệt mô tả mới. Nếu thấy nút **Add for Review** thì bấm, chọn
   lượt gửi của bản 2.0; khi đó phần 2 có **7 món** thay vì 6. Không thấy nút đó
   thì dừng lại và hỏi Claude.

Trong lúc chờ, App Store vẫn hiện mô tả cũ (6.000 xu). Người mua nhận nhiều hơn
chữ họ đọc, không bao giờ ít hơn.

## Chữ để copy

### Gói 1: $1.99

Reference Name

```reference
Coins 1: 2,200
```

Product ID

```product
com.litojace.elementarena.coins.1
```

Giá: **$1.99** (United States)

Display Name

```name
2,200 Coins
```

Description

```description
2,200 coins to spend in the in-game Shop.
```

Review Notes

```notes
Consumable: 2,200 in-game coins, added to the player's game account. It can be bought more than once.
Where: log in with the demo account from this version's App Review notes, then in the Lobby tap Shop, then the last tab, Coins. The screenshot shows all five packs.
The tile shows 2,200 coins, which is what arrives. Nothing is random, and coins never expire.
Guests are asked to save their account first. In the sandbox an account is credited for up to 10 packs a day.
```

### Gói 2: $4.99

Reference Name

```reference
Coins 2: 5,800
```

Product ID

```product
com.litojace.elementarena.coins.2
```

Giá: **$4.99** (United States)

Display Name

```name
5,800 Coins
```

Description

```description
5,800 coins to spend in the in-game Shop.
```

Review Notes

```notes
Consumable: 5,800 in-game coins, added to the player's game account. It can be bought more than once.
Where: log in with the demo account from this version's App Review notes, then in the Lobby tap Shop, then the last tab, Coins. The screenshot shows all five packs.
The tile shows 5,500 coins and a +300 bonus: 5,800 together, which is what arrives. The bonus is a permanent part of the pack, not a limited offer. Nothing is random, and coins never expire.
Guests are asked to save their account first. In the sandbox an account is credited for up to 10 packs a day.
```

### Gói 3: $9.99

Reference Name

```reference
Coins 3: 12,000
```

Product ID

```product
com.litojace.elementarena.coins.3
```

Giá: **$9.99** (United States)

Display Name

```name
12,000 Coins
```

Description

```description
12,000 coins to spend in the in-game Shop.
```

Review Notes

```notes
Consumable: 12,000 in-game coins, added to the player's game account. It can be bought more than once.
Where: log in with the demo account from this version's App Review notes, then in the Lobby tap Shop, then the last tab, Coins. The screenshot shows all five packs.
The tile shows 11,000 coins and a +1,000 bonus: 12,000 together, which is what arrives. The bonus is a permanent part of the pack, not a limited offer. Nothing is random, and coins never expire.
Guests are asked to save their account first. In the sandbox an account is credited for up to 10 packs a day.
```

### Gói 4: $19.99

Reference Name

```reference
Coins 4: 28,000
```

Product ID

```product
com.litojace.elementarena.coins.4
```

Giá: **$19.99** (United States)

Display Name

```name
28,000 Coins
```

Description

```description
28,000 coins to spend in the in-game Shop.
```

Review Notes

```notes
Consumable: 28,000 in-game coins, added to the player's game account. It can be bought more than once.
Where: log in with the demo account from this version's App Review notes, then in the Lobby tap Shop, then the last tab, Coins. The screenshot shows all five packs.
The tile shows 22,000 coins and a +6,000 bonus: 28,000 together, which is what arrives. The bonus is a permanent part of the pack, not a limited offer. Nothing is random, and coins never expire.
Guests are asked to save their account first. In the sandbox an account is credited for up to 10 packs a day.
```

### Gói 5: $49.99

Reference Name

```reference
Coins 5: 80,000
```

Product ID

```product
com.litojace.elementarena.coins.5
```

Giá: **$49.99** (United States)

Display Name

```name
80,000 Coins
```

Description

```description
80,000 coins to spend in the in-game Shop.
```

Review Notes

```notes
Consumable: 80,000 in-game coins, added to the player's game account. It can be bought more than once.
Where: log in with the demo account from this version's App Review notes, then in the Lobby tap Shop, then the last tab, Coins. The screenshot shows all five packs.
The tile shows 55,000 coins and a +25,000 bonus: 80,000 together, which is what arrives. The bonus is a permanent part of the pack, not a limited offer. Nothing is random, and coins never expire.
Guests are asked to save their account first. In the sandbox an account is credited for up to 10 packs a day.
```

## Các nước bỏ chọn (33)

Tên nước viết như trong danh sách của Apple.

- **Châu Á (3):** China mainland (Trung Quốc đại lục), Japan (Nhật Bản), Republic
  of Korea (Hàn Quốc, có thể ghi là "South Korea" hoặc "Korea, Republic of").
- **Liên minh châu Âu (27):** Austria (Áo), Belgium (Bỉ), Bulgaria, Croatia,
  Cyprus (Síp), Czechia (Séc), Denmark (Đan Mạch), Estonia, Finland (Phần Lan),
  France (Pháp), Germany (Đức), Greece (Hy Lạp), Hungary, Ireland, Italy (Ý),
  Latvia, Lithuania (Litva), Luxembourg, Malta, Netherlands (Hà Lan), Poland (Ba
  Lan), Portugal (Bồ Đào Nha), Romania, Slovakia, Slovenia, Spain (Tây Ban Nha),
  Sweden (Thụy Điển).
- **Ba nước châu Âu khác (3):** Iceland, Norway (Na Uy), United Kingdom (Anh).

Liechtenstein không có trong danh sách nước của Apple. Nếu bạn thấy tên đó thì bỏ
chọn luôn, và con số đúng là 141.

**Vẫn bán, đừng bỏ nhầm:** Switzerland (Thụy Sĩ).

## Nguồn: trang của Apple

Đọc trực tiếp ngày 26 Dec 2026 (giờ California).

| Điều                                                                                                 | Trang                                                                                                                                                                                         |
| ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reference Name tối đa 64 ký tự, Product ID 100, Display Name 2 đến 30, Description 45, ghi chú 4.000 | [In-App Purchase information](https://developer.apple.com/help/app-store-connect/reference/in-app-purchases-and-subscriptions/in-app-purchase-information)                                    |
| Hình cho người duyệt: cỡ nào trong bảng cỡ hình của App Store cũng được, không trong suốt            | [Screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications)                                                           |
| Các bước tạo gói                                                                                     | [Create consumable or non-consumable In-App Purchases](https://developer.apple.com/help/app-store-connect/manage-in-app-purchases/create-consumable-or-non-consumable-in-app-purchases/)      |
| Gói Consumable đầu tiên phải đi cùng phiên bản mới                                                   | [Submit an In-App Purchase](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-in-app-purchase/)                                                   |
| Chọn nước, 175 nước                                                                                  | [Set availability for In-App Purchases](https://developer.apple.com/help/app-store-connect/manage-in-app-purchases/set-availability-for-in-app-purchases/)                                    |
| Đặt giá                                                                                              | [Set a price for an In-App Purchase](https://developer.apple.com/help/app-store-connect/manage-in-app-purchases/set-a-price-for-an-in-app-purchase/)                                          |
| Tên nước, không có Liechtenstein                                                                     | [Start times by country or region](https://developer.apple.com/help/app-store-connect/reference/pricing-and-availability/app-store-pricing-and-availability-start-times-by-country-or-region) |
| Đổi mô tả của gói đã duyệt phải duyệt lại; mô tả cũ vẫn hiện tới lúc đó (đọc ngày 1 Jan 2027)        | [In-App Purchase information](https://developer.apple.com/help/app-store-connect/reference/in-app-purchases-and-subscriptions/in-app-purchase-information)                                    |
| Thời gian duyệt                                                                                      | [App Review](https://developer.apple.com/distribute/app-review/)                                                                                                                              |
| Bảng câu hỏi Digital Goods and Services                                                              | [Trang hướng dẫn](https://developer.apple.com/help/app-store-connect/manage-app-information/complete-the-digital-goods-and-services-questionnaire/)                                           |

Trang tên nước của Apple liệt kê 174 tên, còn App Store Connect đếm 175. Cả 33 nước
ở trên đều có trong danh sách đó.
