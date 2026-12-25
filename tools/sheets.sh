S=/tmp/claude-0/s/541283528308/scratchpad; cd $S/clear; mkdir -p $S/out; X="python3 $S/sheet.py"
SDi="Legendary: Sun Dynasty|sun-dynasty-in|0.2,0.5,1.0|Hiệu ứng ra sân của skin Legendary."
HVi="Legendary: Hồn Việt|hon-viet-in|0.2,0.5,1.0|Hiệu ứng ra sân của skin Legendary."
SDw="Legendary: Sun Dynasty|sun-dynasty-win|0.3,0.7,1.3|Diện tích lúc lớn nhất: 0,7 lần victory Legendary lớn nhất (Sky Pirates)."
HVw="Legendary: Hồn Việt|hon-viet-win|0.5,1.1,1.6|Diện tích lúc lớn nhất: 0,9 lần victory Legendary lớn nhất (Sky Pirates)."
$X $S/out/1-cong-hu-khong.webp "Void Knight ra sân: CỔNG HƯ KHÔNG (trong trận 2v2 của game, mọi hàng cùng tỉ lệ)" \
 "Hôm nay|void-in-today|0.4,0.9,1.4|Diện tích lúc lớn nhất: 0,8 lần victory Legendary lớn nhất (Sky Pirates)." \
 "Hướng A: Cổng bị phong ấn|void-in-a|0.6,1.5,2.0|Xích căng rồi đứt tung, hai cánh cửa mở toang, sương hư không tràn ra hai bên. Cao vượt tên: tên của chính mình mờ đi khoảng 2 giây rồi hiện lại. Diện tích lúc lớn nhất: 2,3 lần victory Legendary lớn nhất (Sky Pirates)." \
 "Hướng B: Đền đổ nát|void-in-b|0.5,1.4,2.1|Cổng rộng gấp đôi trên ba bậc đá, cột gãy hai bên, đá bị hút vào trong. Nằm dưới tên. Diện tích lúc lớn nhất: 2,1 lần victory Legendary lớn nhất (Sky Pirates)." "$SDi" "$HVi" &
CROP=330,330,80 K=1.2 $X $S/out/2-dai-kiem.webp "Void Knight chiến thắng: ĐẠI KIẾM (trong trận 2v2 của game, mọi hàng cùng tỉ lệ)" \
 "Hôm nay|void-win-today|0.3,0.8,1.4|Diện tích lúc lớn nhất: 0,25 lần victory Legendary lớn nhất (Sky Pirates)." \
 "Hướng A: Ngai kiếm|void-win-a|0.4,1.3,2.0|Đại kiếm rơi xuống sau lưng, tám thanh kiếm trồi lên như ngai vàng, rune sáng lan ra. Cao vượt tên: tên của chính mình mờ đi khoảng 2 giây. Diện tích lúc lớn nhất: 1,8 lần victory Legendary lớn nhất (Sky Pirates)." \
 "Hướng B: Nhát chém trăng khuyết|void-win-b|0.3,1.0,1.6|Một nhát chém rạch không khí, đại kiếm bay ra cắm nghiêng, răng đá đen chạy ra hai bên. Nằm dưới tên. Diện tích lúc lớn nhất: 1,5 lần victory Legendary lớn nhất (Sky Pirates)." "$SDw" "$HVw" &
$X $S/out/3-binh-mat-trang.webp "Goldmend ra sân: BÌNH MẶT TRĂNG (trong trận 2v2 của game, mọi hàng cùng tỉ lệ)" \
 "Hôm nay|gold-in-today|0.3,0.7,1.2|Diện tích lúc lớn nhất: 0,7 lần victory Legendary lớn nhất (Sky Pirates)." \
 "Hướng A: Cây mai vàng|gold-in-a|0.7,1.3,1.8|Bình vỡ, vàng trong vết nứt mọc thành cây lớn, mảnh sứ thành lá, hoa sứ nở. Cao vượt tên: tên của chính mình mờ đi khoảng 1,5 giây. Diện tích lúc lớn nhất: 1,6 lần victory Legendary lớn nhất (Sky Pirates)." \
 "Hướng B: Trăng trong bình|gold-in-b|0.7,1.3,1.9|Bình vỡ, vầng trăng được vá vàng nhô lên trên mây, mảnh sứ gấp thành hạc bay. Nằm dưới tên. Diện tích lúc lớn nhất: 1,8 lần victory Legendary lớn nhất (Sky Pirates)." "$SDi" "$HVi" &
CROP=330,330,80 K=1.2 $X $S/out/4-dia-va-vang.webp "Goldmend chiến thắng: ĐĨA VÁ VÀNG (trong trận 2v2 của game, mọi hàng cùng tỉ lệ)" \
 "Hôm nay|gold-win-today|0.3,0.9,1.5|Diện tích lúc lớn nhất: 0,8 lần victory Legendary lớn nhất (Sky Pirates)." \
 "Hướng A: Đĩa nở hoa|gold-win-a|0.6,1.1,1.6|Đĩa lành lại rồi hai vòng cánh sứ viền vàng xoè ra như hoa. Cao vượt tên: tên của chính mình mờ đi khoảng 1,5 giây. Diện tích lúc lớn nhất: 2,4 lần victory Legendary lớn nhất (Sky Pirates)." \
 "Hướng B: Bộ đĩa lăn vào|gold-win-b|0.4,1.0,1.6|Năm chiếc đĩa lăn vào, va nhau nứt, vàng vá từng chiếc rồi nối thành một dải. Nằm dưới tên. Diện tích lúc lớn nhất: 2,1 lần victory Legendary lớn nhất (Sky Pirates)." "$SDw" "$HVw" &
wait
