# Story mode: design (step 0)

Design only. Nothing here is in the game, and nothing here changes game
code. The owner approved this step on 17 Dec 2026; the iOS build is being
submitted, so main takes no features until they say.

Branch `claude/story-design`: these documents and pictures. It is not
meant to be merged as it is; when the owner has approved, the build
sessions carry over what they need. The code that drew the mock pictures
is on `claude/story-mock-code`, which is never merged.

## Tóm tắt cho chủ game

**Cốt truyện "Nốt Thứ Tám" (The Eighth Note).** Dưới mọi thứ trong thế
giới này có một bài hát, gọi là Tiếng Ngân. Bảy boss raid là bảy Thú Giữ
Nốt, mỗi con giữ một nốt, theo đúng thứ tự của Spire. Mùa này Tiếng Ngân
bị lệch tông. Mỗi con sợ một điều riêng và che giấu theo đúng tính cách
game đã viết: Cragmuff lì lợm không cho ai lại gần, Tidelotl đổ lỗi cho
bọn mình và cho nước dâng giữa giờ trà, Inkpurr tắt hết đèn. Không ai là
phản diện. Bạn và các tướng đi qua bảy vùng, vờn một trận rồi ngồi xuống
nói chuyện. Từ chương 4, cả đội tin rằng ngoài kia có một **nốt sai** phải
tìm ra và dập tắt, và chính bạn dẫn đầu cuộc săn.

**Cú twist.** Không có gì hỏng cả. Bài hát còn thiếu một nốt: đồ rê mi fa
son la si… rồi dừng. Nốt thứ tám vừa chào đời dưới gốc Spire: một Thú Giữ
Nốt sơ sinh của hệ Tự nhiên (tên tạm: Fawnfare), hát theo còn lệch nên
tưởng mình phá hỏng tất cả. Mossloth đã gieo hạt đó từ rất lâu rồi quên.
Còn hệ Hào quang không có Thú Giữ Nốt vì nó không phải một nốt: nó là
tiếng ngân khi hai nốt gặp nhau, tức là do chính những ai vờn nhau tạo ra.
Game đã có sẵn manh mối: pet Sproutling "ngân nga hồi máu cho bạn".

**Mỗi chương** (khoảng 20–30 phút lần đầu, ước tính): 8 màn có sao và
truyện tranh ngắn bỏ qua được; sau này thêm một vùng đi bộ tự do bằng
công nghệ Plaza, 4 nhiệm vụ phụ và 8 món sưu tầm. Màn boss là chính trận
raid của boss đó, bạn với hai tướng đồng hành, thêm một pha chỉ có trong
cốt truyện, nơi cơ chế quen thuộc của raid đổi ý nghĩa (chương 1: thiên
thạch chung rơi xuống đầu Cragmuff, và bạn chọn bước vào đứng cùng nó).

**Phần thưởng** (chỉ xu, mảnh và đồ trang trí, không có sức mạnh): 9.300
xu cho toàn bộ, trả một lần (8.260 cho bảy chương), 240 mảnh Hư Không
cho tướng bạn dùng, mỗi chương một danh hiệu "Bestie của <boss>", một
khung avatar, một con dấu, bộ sticker truyện tranh, một nốt nhạc để ngân ở
Plaza, một boss tí hon dọn về den và một đòn kết liễu kiểu boss (chương 1
có thêm màn ra sân Trail's End); den mới ở giữa truyện; hào quang và màn ra
sân Thần thoại khi xong. Chơi lại không được thêm xu.

**Đã chốt** (chủ game trả lời trong session của LEAD ngày 17/12, LEAD
chuyển lời; tôi không đọc trực tiếp tin nhắn gốc):

- khoảng 8:20 tối PT, "Làm theo đề xuất": nhân vật chính là chính bạn,
  trong hình tướng và skin bạn đang dùng; giọng kể vui nhộn mà có tình;
  Thú Giữ Nốt thứ tám tên là Fawnfare;
- 9:17 tối PT, "Theo đề xuất":
  - tên tiếng Việt: Nốt Thứ Tám, Thú Giữ Nốt, Tiếng Ngân, lệch tông, vờn,
    và tên bảy vùng;
  - xu: 9.440 (không lấy phương án gọn khoảng 6.200);
  - thưởng khi xong truyện: hào quang và màn ra sân Thần thoại dùng cho
    mọi tướng, không phải một skin;
  - màu của chế độ: `--mode-story`, xanh lá;
  - mở khoá ở cấp 7.

**Đã chốt thêm ngày 18/12** (chủ game nhắn trong session của LEAD, LEAD
chuyển lời nguyên văn; tôi không đọc trực tiếp tin nhắn gốc):

- 11:25 sáng PT: "T muốn cốt truyện đc design và vẽ thật chi tiết, đẹp,
  hấp dẫn, và chuyên nghiệp, làm cho người chơi cứ muốn chơi tiếp để xem
  câu chuyện đi tới đâu nha." Vì vậy mỗi chương kết bằng một móc treo
  (cliffhanger), và câu hỏi của móc treo được trả lời ở chương sau. Có bảng
  câu hỏi bí ẩn xuyên bảy chương (câu nào mở ở chương nào, đóng ở chương
  nào). Mỗi chương có một khoảnh khắc riêng, và truyện leo thang có chủ
  đích (02-chapters.md, "The mystery thread"). Khuôn chương đặt chuẩn
  truyện tranh: số khung, cỡ cảnh, góc máy, biểu cảm, nền ba lớp, ghi chú
  vẽ (07-chapter-template.md, mục 10).
- khoảng 11:30 sáng PT, "Ok ko thêm năng lượng, làm theo đề xuất": **không
  có hệ thống năng lượng.** Nhịp chơi đến từ việc ra từng chương, mỗi
  chương cách nhau vài tuần, và ngày ra chương được báo trước trong game
  ("Chương 3 · ra thứ Sáu tuần sau"). Người chơi quay lại vì móc treo, vì
  mức Encore (chỉ danh hiệu và khung) và vì phần thưởng một lần mỗi chương.
  Có sẵn một phương án dự phòng nhưng chưa làm: chương sau mở 1 ngày sau
  khi xong chương trước, chỉ bật nếu người chơi hết nội dung quá nhanh.
- khoảng 11:45 sáng PT, "Ok làm theo đề xuất": **truyện tranh động (motion
  comic) dùng rig thật của game, không làm video.** Camera lia, các lớp
  cảnh trượt theo chiều sâu (parallax), rig cử động và đổi biểu cảm, bóng
  thoại hiện dần, rung khi va chạm. Mỗi khung có ghi chú chuyển động
  (camera, rig, chữ hiệu ứng, âm thanh, thời lượng) (04-systems.md, mục 4).

**Bốn hình mockup:** bạn đã xem bản tiếng Việt (hình 2 và 3 là bản đã sửa
ở commit `79d526a`) và không yêu cầu sửa gì. Đây chưa phải là duyệt màn
hình: khi xây, các session sẽ mang màn hình thật về cho bạn duyệt.

**Còn mở:** hình dáng Fawnfare. Chưa vẽ; sẽ có bản thiết kế riêng, vẽ bằng
rig của game, để bạn duyệt (04-systems.md, mục 10). Trong các hình hiện
giờ nó chỉ là dấu "?".

**Khi nào xây:** sau khi game lên App Store.

**Sửa sau bài review (18/12).** Tài khoản 1 viết bài review
([06-review.md](06-review.md)); LEAD nhận cả năm điểm chính. Những gì đổi,
và vì sao:

1. **Màn boss có quy tắc riêng cho đồng minh.** Nếu thêm hai bot vào raid
   như bây giờ, game tính là đội 3 người: boss trâu gấp mấy lần, mất lượt
   tự hồi sinh, đòn đơn đánh trúng hai người. Giờ boss chỉ tính người thật
   (là bạn); boss ít nhắm vào đồng minh; đồng minh bị hạ thì choáng 6 giây
   rồi đứng dậy, và đánh nhẹ hơn để bạn là người thắng. Mỗi boss có một danh
   sách AI cần viết cho đồng minh (ví dụ: dụ Cragmuff húc vào cột, đứng
   trong ánh đèn chứ không đoán bừa con Inkpurr thật) (04-systems.md, mục
   3a).
2. **Không chương nào giống chương nào.** Dùng 10 luật game đã có (Orb
   Rush, Fighter roulette, Double time, Glass cannon, Giants…, kiểm trên
   main) và 3 luật arcade; mỗi luật dùng tối đa ở 2 chương. "Giữ đồi" từ 7
   màn còn 2, "bảo vệ" từ 6 còn 2. Mỗi chương tối đa 2 trận 1-1. Thêm màn
   hỗn chiến 4 người (FFA).
3. **Bảy pha cao trào, bảy kiểu khác nhau.** Chương 1 giữ khoảnh khắc
   "bước vào đứng chung", là pha duy nhất không thể thua. Các chương sau:
   cứu (ch2), mang đèn qua đám bản sao (ch3), dẫn đường bước rune (ch4),
   chuyền tia nắng đúng nhịp (ch5), tách ra mỗi người giữ một vòng (ch6),
   đánh đồng nhịp (ch7). Pha nào cũng có áp lực, thua thì chơi lại ngay từ
   đầu pha, và dễ hơn sau 3 lần trượt. "Quãng Tám" ở cuối rút còn dưới một
   phút.
4. **Twist giấu kỹ hơn.** Bỏ các manh mối lộ (xanh lá, "mới sinh", đốm xanh
   dưới Spire). Từ chương 4 cả đội đi săn "nốt sai" và Plaza bắt đầu có
   chuyện (đài phun nước chập chờn, một Echo lạc vào Plaza). Đến cuối mới
   thấy nốt sai là Fawnfare, một em bé đang sợ chính bọn mình.
5. **Ra mắt từng bước, an toàn.** App iOS chứa sẵn game trong máy, nên mỗi
   chương mới phải qua Apple duyệt. Server sẽ giữ danh sách bản app nào
   hiện được chương nào; máy chưa cập nhật thấy thẻ "Chương này cần bản
   mới". Chương 1 ra trước dạng danh sách màn cộng truyện tranh, chưa có
   vùng đi bộ; vùng đi bộ làm sau, khi người chơi thật đã thử. Cả chế độ
   truyện nằm sau một công tắc phía server, tắt trên production cho tới khi
   chương 1 xong; bật lên lúc nào là bạn quyết.

Thêm: mức **Encore** (bot Hard) cho người chơi giỏi, chỉ cho danh hiệu
"Perfect Pitch" và khung "Encore", không thêm xu; XP mỗi màn tăng từ 60 lên
100 (boss 200) vì trước đó chơi truyện được ít XP hơn cả thua một trận PvP,
xu giữ nguyên 9.440; nốt nhạc tiếng Việt viết "ĐÔ" (vì "Đồ!" dễ đọc thành
câu chửi, "Đố" là câu đố; bạn đọc tiếng Việt, muốn đổi thì nói); màn cuối
"Trận Vờn Đầu Tiên" có sao không thể trượt, giữ đủ 225 sao; tình bạn với
tướng do server quyết, theo màn đã qua. Không có gì cần bạn quyết ngay.

**Rút gọn (22/12).** Mỗi chương còn 8 màn, 24 sao (rương ở 6, 12, 18, 24
sao), khoảng 14–16 khung truyện chính, theo đúng cách chương 1 đã rút trên
main. Bỏ hai màn yếu nhất mỗi chương; lý do ghi trong từng chương. Tổng xu
từ 9.440 còn 9.300, mảnh từ 198 lên 240.
Cả truyện có 183 sao. Mỗi chương có thêm khung "Tập trước", và một khung
đen "Trong bóng tối" mà chỉ người chơi thấy.

**Phần thưởng mới (21/12, chủ game chọn, LEAD chuyển lời ở #320).** Sticker
ở rương 6 sao; nốt nhạc và boss tí hon khi thắng boss; đòn kết liễu ở rương
24 sao, thay màn ra sân ở chương 2–7. Xu, XP và mảnh giữ nguyên. Phần kết
cho nốt ĐÔ cao, nốt thứ tám, và chính người chơi là người ngân nó lên.

## The documents

| File                                                                                                                        | What it is                                                                                                                                                                                                                                  |
| --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [01-world-bible.md](01-world-bible.md)                                                                                      | The world, why the elements are out of tune, each Keeper's trouble and how it is put right, the eighteen champions' arcs, the twist, the decisions for the owner                                                                            |
| [02-chapters.md](02-chapters.md)                                                                                            | Seven chapters and the finale, a page each: region, arc, stages, the Keeper's story phase                                                                                                                                                   |
| [03-chapter-1.md](03-chapter-1.md)                                                                                          | Chapter 1 in full: the map, eight main and four side quests, who lives there, eight stages with rules and star goals, its motion-comic panels with drawing and motion notes in English and Vietnamese, the cliffhanger, "Hold the Mountain" |
| [04-systems.md](04-systems.md)                                                                                              | What has to be built, on which existing modules, how big, in what order, and the risks                                                                                                                                                      |
| [05-rewards.md](05-rewards.md)                                                                                              | The rewards table, the comparison with what the game pays today, what farming could get, a leaner option                                                                                                                                    |
| [06-review.md](06-review.md)                                                                                                | Account 1's review of the first pass (19 points, top five); the second pass takes the top five and most of the rest                                                                                                                         |
| [07-chapter-template.md](07-chapter-template.md)                                                                            | The shape every chapter document follows, for writing chapters 2–7 and the finale                                                                                                                                                           |
| [08-missing-rules.md](08-missing-rules.md)                                                                                  | What chapters 2–7 and the finale need that main doesn't have: rooms, star goals, Keeper phases, comic pieces, each numbered                                                                                                                 |
| [chapter-2.md](chapter-2.md), [3](chapter-3.md), [4](chapter-4.md), [5](chapter-5.md), [6](chapter-6.md), [7](chapter-7.md) | Chapters 2–7 in full, each with a one-page build list at the top (22 Dec)                                                                                                                                                                   |
| [finale.md](finale.md)                                                                                                      | The finale in full: its five stages, Fawnfare's behavior, the Octave, 22 comic panels, and where every question of the season is answered                                                                                                   |
| [mockups/](mockups/README.md)                                                                                               | Four pictures for approval, each in English and Vietnamese, with the design check and the zooms                                                                                                                                             |

## The pictures

| Mock                | English                                                      | Tiếng Việt                                                   |
| ------------------- | ------------------------------------------------------------ | ------------------------------------------------------------ |
| 1 · A comic page    | [01-comic-panel-en.webp](mockups/01-comic-panel-en.webp)     | [01-comic-panel-vi.webp](mockups/01-comic-panel-vi.webp)     |
| 2 · A region corner | [02-region-corner-en.webp](mockups/02-region-corner-en.webp) | [02-region-corner-vi.webp](mockups/02-region-corner-vi.webp) |
| 3 · The world map   | [03-world-map-en.webp](mockups/03-world-map-en.webp)         | [03-world-map-vi.webp](mockups/03-world-map-vi.webp)         |
| 4 · The Plaza gate  | [04-plaza-gate-en.webp](mockups/04-plaza-gate-en.webp)       | [04-plaza-gate-vi.webp](mockups/04-plaza-gate-vi.webp)       |

![A comic page of chapter 1](mockups/01-comic-panel-en.webp)

![A corner of chapter 1's region](mockups/02-region-corner-en.webp)

![The world map](mockups/03-world-map-en.webp)

![The Plaza's south gate as the Trailhead](mockups/04-plaza-gate-en.webp)

## What was checked, and what was not

Second pass, 18 Dec, against main at `d774f6f` (8:18 AM PT): the match
rules (`MUTATORS`, ten) and arcade events and where they run
(`apps/server/src/arcade.ts`), that bots play neither Orb Rush's gems nor
Crown Hill's circle (`bot.ts`), modes and their sizes (`MODE_SIZE`,
`MODE_MIN`), the courts (`ARENAS`), the Spire's elites and escorts, the
raid's party size, health, self-revive, pressure, rites and stand-ins
(`apps/server/src/raid.ts`, `server.ts`), each raid's `botHint`, the raid
tricks (`RAID_PERKS`, `RAID_BOSS_PERKS`), the iPhone app's own copy of the
game and the update notice (`capacitor.config.ts`, `docs/ios-app.md`,
`app-outdated.ts`), XP and levels (`journey.ts`, `RAID_XP`, `PVP_XP`), the
missions' bot-win bumps and coins. Not checked in this pass: Apple's
review time for this app; whether the ally numbers balance (no raid
simulation run); the four other languages' spelling of the note.

Mock 2 (the region's corner) was drawn before the second pass: it still
shows the clock and Emote, which the region's HUD now leaves out
(04-systems.md, section 6), and the region itself now comes after the
stage list. No new picture was drawn in this pass.

First pass:

Checked at its source on 18 Dec, against main at `29cdd54`:

- every game fact the story leans on (champions, elements, bosses, the
  Spire's zones and floor names, pet lines, Lobby lines quoted in the
  panels, raid tricks, art descriptions), each named with its file in the
  documents;
- every number for the game as it is (coins, XP, shards, prices, caps) in
  `packages/shared/src/shop.ts`, `journey.ts`, `accounts.ts`, `pets.ts`
  and `lobby-dens.ts`; the story's totals by script;
- that no open pull request or session is working on a story mode or in
  `docs/story` (open on 18 Dec: #1426, #1424, #1421, #1401, #1185).

Not checked, and said so where it matters:

- how long a chapter really takes (so the story's coins a minute);
- today's wallets (the medians used are from 21 Nov and 4 Dec; no
  production query was run);
- whether story stages should count for the daily missions;
- whether account deletion needs the new tables listed;
- the mocks at 852 × 393 with the Dynamic Island, on desktop, and in
  Spanish.

Two things in the lead's brief turned out to have no system in the game:
Lobby den decorations and pet accessories as items. The design gives a den
and pet looks instead (05-rewards.md).
