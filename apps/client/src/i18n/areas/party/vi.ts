/** Vietnamese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { party } from "./en";

const lines: Lines<typeof party> = {
  "party.note.paid": "Trận thắng đầu tiên với bạn bè hôm nay!",
  "party.note.already":
    "Lại thắng cùng bạn bè nữa rồi! {n} xu hôm nay bạn đã nhận, mai có tiếp nha.",
  "party.note.guest":
    "Bạn đang chơi với vé khách. Lưu tài khoản lại, mỗi ngày trận thắng đầu tiên với bạn bè được {n} xu.",
  "party.note.no-friend":
    "Kết bạn với nhau đi, lần sau thắng là có {n} xu nha.",
  "party.note.sat-out":
    "Lần này bạn chưa kịp ra tay mấy. Lần sau đánh boss hoặc hồi sinh đồng đội để nhận {n} xu nha.",
  "party.note.friend-guest":
    "Bạn của bạn đang chơi với vé khách. Khi bạn ấy lưu tài khoản, thắng cùng nhau sẽ được {n} xu.",
  "party.note.friend-sat-out":
    "Bạn của bạn chưa kịp ra tay mấy. Lần sau sát cánh bên nhau để nhận {n} xu nha.",

  "party.card.label": "Thắng cùng bạn bè",
  "party.card.kicker": "Cùng bạn bè",
  "party.card.today": "Thắng trận đầu với bạn bè hôm nay",
  "party.card.how": "Cùng nhau hạ boss raid hoặc qua một tầng Spire.",
  "party.card.done": "Hôm nay đã thắng cùng bạn bè!",
  "party.card.tomorrow": "Mai có thêm {n} xu nữa.",
  "party.card.play": "Raid",
  "party.card.rewards": "Xem mọi phần thưởng khi thắng cùng bạn bè",
  "party.card.next": "Tiếp theo: {reward}",
  "party.card.all": "Bạn đã có đủ mọi phần thưởng!",
  "party.card.earned": "Đã nhận",
  "party.card.rule":
    "Được tính khi hai bạn có nhau trong danh sách bạn bè và cả hai cùng ra tay.",

  "party.goal.days.one": "Thắng cùng một người bạn",
  "party.goal.days.other": "Thắng cùng bạn bè trong {n} ngày khác nhau",
  "party.goal.friends": "Thắng cùng lúc với {n} người bạn",
  "party.goal.floor": "Qua tầng {n} của Spire cùng bạn bè",
  "party.goal.bosses": "Hạ đủ {n} boss raid cùng bạn bè",
};
export default lines;
