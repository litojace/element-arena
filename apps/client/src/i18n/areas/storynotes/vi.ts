/** Vietnamese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { storynotes } from "./en";

const lines: Lines<typeof storynotes> = {
  "storynotes.button": "Chơi nốt nhạc",
  "storynotes.close": "Cất nốt nhạc",
  "storynotes.aria": "Nốt nhạc của các Thú Giữ Nốt",
  "storynotes.hearers": "Ai nghe",
  "storynotes.hearers.party": "Tổ đội",
  "storynotes.hearers.plaza": "Cả Plaza",
  "storynotes.hearers.solo":
    "Chưa có tổ đội nên chỉ mình bạn nghe thôi. Tha hồ tập!",
  "storynotes.setting": "Nốt nhạc của người khác",
  "storynotes.setting.note": "Nghe người khác chơi ở đài phun nước Plaza",
  "storynotes.locked":
    "Nốt {note} là của {name}. Thắng màn cuối của chương đó là mượn được.",
  "storynotes.locked.finale": "Nốt {note} cao đang đợi ở tận cuối cốt truyện.",
  "storynotes.whole": "Đủ cả thang âm! Hay quá, {names}!",
  "storynotes.whole.solo":
    "Một mình bạn chơi đủ cả thang âm! Rủ thêm bạn bè thì đài phun nước còn chơi lâu hơn nữa.",
  "storynotes.prize.card": "Nốt {note}, để chơi ở đài phun nước Plaza",
  "storynotes.prize.won":
    "Nốt {note} là của bạn. Ra đài phun nước Plaza chơi thử đi",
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
