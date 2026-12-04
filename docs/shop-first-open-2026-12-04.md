# Lần mở Shop đầu tiên — đo lại và thử sửa (4/12/2026, PT)

Việc còn lại của đợt hiệu năng panel 25–27/11 (#586, #591, #595). Kết luận:
**lần mở đầu vẫn chậm (~395 ms ở frame của lượt chạm, 4× CPU), nhưng không
còn một chỗ tốn nào để cắt mà giữ được hành vi và giao diện y nguyên.** Ba
hướng đã thử, đo xen kẽ với main; không hướng nào được merge. Mục 5 là các
lựa chọn còn lại, cần chủ game chọn.

## 1. Cách đo

- Harness của visual test (Vite dev server, `tests/visual/vite.config.ts`),
  Chromium 1243 trong container, Poster.
- Điện thoại cầm ngang 956×440 ở 3×, chạm (`isMobile`, `hasTouch`, UA
  iPhone), như `panel-open-budget.spec.ts`.
- Code Shop đã tải sẵn (warmLobby), trang yên (không long frame có script
  trên 20 ms trong 2,5 s), rồi `Emulation.setCPUThrottlingRate` 4×.
- Bấm nút Shop trên rail (`click()` trong một task), đo bằng Long Animation
  Frames: frame chứa lượt chạm (thời lượng, script, forced style/layout), và
  thời điểm task đầu tiên sau frame kế tiếp (`rAF` → `setTimeout`).
- Phân tích bằng trace CDP (`devtools.timeline`, CPU profile,
  `invalidationTracking`, `blink.debug` selector stats).
- Máy này nhiễu ±80 ms giữa các lần chạy. Mọi so sánh dưới đây là A/B xen
  kẽ (main, bản thử, main, bản thử…) trên cùng một server.

## 2. Số đo trên main (323e0ef), 24 lần

|                                           | Trung vị   | Khoảng  |
| ----------------------------------------- | ---------- | ------- |
| Frame chứa lượt chạm                      | **395 ms** | 349–567 |
| Script của lượt chạm                      | 321 ms     | 274–492 |
| Trong đó style/layout bị ép (`focus()` …) | 216 ms     | 195–328 |
| Task đầu tiên sau frame kế tiếp           | 553 ms     | 470–821 |

So với 373–456 ms ngày 27/11: gần như như cũ. Shop đã lớn thêm (giỏ hàng
#841, Pets #843, xem trước phần thưởng #821/#823) mà không chậm đi.

Lần mở **lặp lại** (Shop đóng rồi mở lại trong 60 s, màn hình và nhân vật
sống được giữ): frame 202–289 ms, trung vị 225 ms.

## 3. Thời gian đi đâu (một lượt chạm 332 ms, có trace)

- **Script ~150 ms.**
  - Dựng markup 43 ms: SVG nhân vật 17 ms, data URL ảnh skin 16 ms,
    tab Today 30 ms.
  - Parse HTML ~45 ms: một lần cho template (`parse(html)`), một lần cho
    `innerHTML` khi mount.
  - `afterRender` 25 ms, phần lớn là `getBoundingClientRect` ép layout lại.
- **Style ~80–150 ms** (~830 phần tử, `root.focus()` ép).
  - ~580 trong số đó là phần tử Lobby phía sau, tính lại vì bị che:
    `inert`, `[data-ui-covered]` và luật `[data-ui-covered] *` dừng
    animation (`lobby.css`).
  - Micro-bench, 724 phần tử Lobby, ép style+layout ở 4×:
    - chỉ `inert`: 37–70 ms;
    - chỉ thuộc tính `data-ui-covered`: 37–59 ms;
    - cả hai: 38–69 ms;
    - chỉ `visibility: hidden`: 17–26 ms.
  - Không selector nào trội hẳn: 2.683 selector, phần đuôi dài.
- **Layout ~100–130 ms** (387 dirty objects, gốc `#document`).
  - Nhân vật tĩnh dự phòng (`.shop-preview-fallback`, một SVG inline 509
    phần tử, thấy được cho tới khi rig sống sẵn sàng) chiếm khoảng 20–40 ms.
  - `viewBox` của nó và đĩa sáng bị ghi 5 lần trong 350 ms đầu: 2 lần
    cùng giá trị, 2 lần lệch nhỏ vì `getBoundingClientRect` đo cả
    `scale(.985)` của animation mở. Mỗi lần chỉ 2–4 ms ở 4×: không đáng sửa.
- **Frame kế tiếp:** paint 60–120 ms.
- **Sau đó:** rig sống (Phaser) khởi động khoảng 1 s sau, một task ~140 ms.
  Long frame ở đây đọc 460–630 ms, nhưng phần còn lại là chờ commit của
  rasterizer CPU trong container, không phải việc của trang.

## 4. Đã thử (không merge)

| Hướng                                                                                                     | Frame lượt chạm (trung vị) | Hiện panel | Vì sao không merge                                                                                                                                                                                         |
| --------------------------------------------------------------------------------------------------------- | -------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dựng sẵn màn hình Shop lúc rảnh, giữ **ngoài trang**, gắn vào khi mở (đường mở lặp lại)                   | 394 vs 403 (n=9)           | 586 vs 558 | Không nhanh hơn: tiết kiệm JS bị bù bởi việc gắn ~1.000 phần tử vào trang và đo lại các hàng cuộn ngang (`scroll-rows`) ngay lúc mở.                                                                       |
| Như trên nhưng giữ **trong trang** (ẩn, `data-ui-parked`)                                                 | 324 vs 387 (−16%, n=9)     | 497 vs 530 | Lợi nhỏ, đổi lại có một Shop ẩn thường trực trong Lobby. `.ui-panel` khớp hai phần tử, làm hỏng `toHaveCount(0)` (feature-unlocks, ui-motion), `ui-measure`, ui-foundation… theo thời gian chờ (dễ flaky). |
| **Khung trước**: mở tiêu đề, tab, sân khấu, chân; đổ phần thân và nhân vật tĩnh ở frame sau (bản hack đo) | 223 vs 410 (−46%, n=6)     | —          | Frame đổ phần thân vẫn 235–361 ms, nên frame dài nhất chỉ còn ~300 (−25%). Shop hiện ra thành hai bước: đổi cách Shop xuất hiện, cần chủ game quyết.                                                       |

## 5. Còn lại (chọn một, theo thứ tự lợi/rủi ro)

1. **Khung trước** (mục 4, hàng 3), làm thật:
   - phần thân vào bằng stagger như `hub-panel.ts` `update()` đã làm cho
     nội dung đến trong 400 ms đầu;
   - phản hồi đầu tiên sớm gấp đôi (~220 ms ở 4×), frame dài nhất −25%;
   - một screen file (FAST);
   - đổi chuyển động khi mở Shop, nên cần chủ game đồng ý.
2. **Che Lobby rẻ hơn**:
   - bỏ `inert` (đã thừa khi có `visibility: hidden`, nếu không phần tử con
     nào tự đặt `visibility: visible`);
   - dừng animation bằng JS (`getAnimations()` rồi `pause()`/`play()`) thay
     cho luật `[data-ui-covered] *`;
   - ~30–50 ms cho **mọi** panel, mỗi lần mở và đóng;
   - đụng `ui/hub-panel.ts`, `components.css`, `lobby.css`: lane FULL;
   - animation bắt đầu lúc đang bị che sẽ không tự dừng như bây giờ, nên
     `lobby-covered.spec.ts` phải được mở rộng.
3. **Nhân vật tĩnh nhẹ hơn**: 509 phần tử SVG inline thành một ảnh. Khoảng
   20–40 ms layout và một phần paint, nhưng `viewBox` do JS đặt và màu
   cosmetic (`.is-colour-matched`) đi vào SVG, nên dễ lệch giao diện.

Dưới ~150 ms cho lần mở đầu thì không hướng nào tới được một mình: riêng
style và layout của ~1.000 phần tử mới cộng ~600 phần tử Lobby trong một
frame đã ~200 ms ở 4×.
