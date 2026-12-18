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
bị lệch tông. Mỗi con đều nghĩ "nốt sai là mình" và che giấu theo đúng
tính cách game đã viết: Cragmuff lì lợm không cho ai lại gần, Tidelotl
cho nước dâng giữa giờ trà, Inkpurr tắt hết đèn. Không ai là phản diện.
Bạn và các tướng đi qua bảy vùng, vờn một trận rồi ngồi xuống nói chuyện.

**Cú twist.** Không có gì hỏng cả. Bài hát còn thiếu một nốt: đồ rê mi fa
son la si… rồi dừng. Nốt thứ tám vừa chào đời dưới gốc Spire: một Thú Giữ
Nốt sơ sinh của hệ Tự nhiên (tên tạm: Fawnfare), hát theo còn lệch nên
tưởng mình phá hỏng tất cả. Mossloth đã gieo hạt đó từ rất lâu rồi quên.
Còn hệ Hào quang không có Thú Giữ Nốt vì nó không phải một nốt: nó là
tiếng ngân khi hai nốt gặp nhau, tức là do chính những ai vờn nhau tạo ra.
Game đã có sẵn manh mối: pet Sproutling "ngân nga hồi máu cho bạn".

**Mỗi chương** (30–45 phút): một vùng đi bộ tự do bằng công nghệ Plaza,
10 màn có sao (8 màn chính, 2 màn phụ), 4 nhiệm vụ phụ, 8 món sưu tầm,
truyện tranh ngắn bỏ qua được. Màn boss là chính trận raid của boss đó,
đánh một mình với hai tướng đồng hành, thêm một pha chỉ có trong cốt
truyện, nơi cơ chế quen thuộc của raid đổi ý nghĩa (chương 1: thiên thạch
chung rơi xuống đầu Cragmuff, và bạn chọn bước vào đứng cùng nó).

**Phần thưởng** (chỉ xu, mảnh và đồ trang trí, không có sức mạnh): 9.440
xu cho toàn bộ, trả một lần (8.400 cho bảy chương), 198 mảnh Hư Không
cho tướng bạn dùng, mỗi chương một danh hiệu "Bestie của <boss>", một
khung avatar và một con dấu; den mới ở giữa truyện; hào quang và màn ra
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

**Bốn hình mockup:** bạn đã xem bản tiếng Việt (hình 2 và 3 là bản đã sửa
ở commit `79d526a`) và không yêu cầu sửa gì. Đây chưa phải là duyệt màn
hình: khi xây, các session sẽ mang màn hình thật về cho bạn duyệt.

**Còn mở:** hình dáng Fawnfare. Chưa vẽ; sẽ có bản thiết kế riêng, vẽ bằng
rig của game, để bạn duyệt (04-systems.md, mục 10). Trong các hình hiện
giờ nó chỉ là dấu "?".

**Khi nào xây:** sau khi game lên App Store.

## The documents

| File                                   | What it is                                                                                                                                                                               |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [01-world-bible.md](01-world-bible.md) | The world, why the elements are out of tune, each Keeper's trouble and how it is put right, the eighteen champions' arcs, the twist, the decisions for the owner                         |
| [02-chapters.md](02-chapters.md)       | Seven chapters and the finale, a page each: region, arc, stages, the Keeper's story phase                                                                                                |
| [03-chapter-1.md](03-chapter-1.md)     | Chapter 1 in full: the map, eight main and four side quests, who lives there, ten stages with rules and star goals, fifteen sample panels in English and Vietnamese, "Hold the Mountain" |
| [04-systems.md](04-systems.md)         | What has to be built, on which existing modules, how big, in what order, and the risks                                                                                                   |
| [05-rewards.md](05-rewards.md)         | The rewards table, the comparison with what the game pays today, what farming could get, a leaner option                                                                                 |
| [mockups/](mockups/README.md)          | Four pictures for approval, each in English and Vietnamese, with the design check and the zooms                                                                                          |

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
