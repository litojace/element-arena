/** Vietnamese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { storynotes } from "./en";

const lines: Lines<typeof storynotes> = {
  "storynotes.button": "Chơi nốt nhạc",
  "storynotes.close": "Cất nốt nhạc",
  "storynotes.aria": "Nốt nhạc của các Hộ Vệ",
  "storynotes.locked":
    "Nốt {note} là của {name}. Thắng màn cuối của chương đó để mượn nha.",
  "storynotes.locked.finale": "Nốt {note} cao đang đợi ở tận cuối cốt truyện.",
  "storynotes.whole": "Đủ cả thang âm! Đỉnh quá, {names}!",
  "storynotes.whole.solo":
    "Một mình cân đủ thang âm! Rủ bạn bè thì đài phun nước còn chơi lâu hơn nữa.",
  "storynotes.prize.card": "Nốt {note}, để chơi ở đài phun nước Plaza",
  "storynotes.prize.won":
    "Nốt {note} là của bạn, ra đài phun nước Plaza chơi thôi",
  "storynotes.name.do": "ĐÔ",
  "storynotes.name.re": "RÊ",
  "storynotes.name.mi": "MI",
  "storynotes.name.fa": "PHA",
  "storynotes.name.sol": "SON",
  "storynotes.name.la": "LA",
  "storynotes.name.ti": "SI",
  "storynotes.name.high-do": "ĐÔ",
};
export default lines;
