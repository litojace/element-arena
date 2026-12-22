/** Vietnamese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { storykeepers } from "./en";

const lines: Lines<typeof storykeepers> = {
  "keepers.say.grumblecrag": "Hừ. Chỗ này của ta.",
  "keepers.say.tidewyrm": "Trẫm lệnh: thêm bong bóng!",
  "keepers.say.gloomshade": "Gọi ta hả? …hả? …ả?",
  "keepers.say.somnara": "Ưm… có đồ ăn vặt hông? …khò",
  "keepers.say.prismatail": "Đừng chụp nha cưng. Thôi, một tấm.",
  "keepers.say.emberwing": "Với hông tới đâu! Há há!",
  "keepers.say.fizz": "HÊ LÔ! LÔ LÔ LÔ!",
  "keepers.say.crackle": "…lô. Vậy thôi nha.",
  // What a twin says when it was the other that was tapped.
  "keepers.aside.fizz": "Tới lượt tui đi! Tui nè!",
  "keepers.aside.crackle": "Đó, chọc Fizz đi. Tha tui.",

  "keepers.pick.title": "Thú Giữ Nốt",
  "keepers.pick.note": "Chạm để cho ra ngoài hoặc gọi về ổ",
  "keepers.pick.home": "{name}, đang ở trong ổ",
  "keepers.pick.waiting": "{name}, bạn mới, đang chờ vào ổ",
  "keepers.pick.away": "{name}, đang đi dạo",
  "keepers.pick.locked": "{name}, chưa kết bạn",
  "keepers.pick.how": "Thắng {name} trong Cốt truyện là bé dọn về ở luôn!",
  "keepers.pick.failed": "{name} chưa nghe thấy. Thử lại nha?",
  "keepers.prize.kind": "Bạn cùng ổ",
  "keepers.prize.card": "{name} dọn về ổ của bạn",
  "keepers.prize.won": "{name} vừa dọn về ổ của bạn nè!",
  "keepers.prize.waits":
    "Kết bạn với {name} rồi nè! Vào Ổ của bạn gọi bé về nha",
};
export default lines;
