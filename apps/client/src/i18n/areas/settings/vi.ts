/** Vietnamese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { settings } from "./en";

const lines: Lines<typeof settings> = {
  "common.on": "Bật",
  "common.off": "Tắt",
  "common.open": "Mở",
  "common.add": "Thêm",

  "settings.title": "Cài đặt",
  "settings.tab.game": "Game",
  "settings.tab.help": "Trợ giúp",
  "settings.tab.account": "Tài khoản",
  "settings.tab.about": "Thông tin",

  "settings.sound": "Âm thanh",
  "settings.music": "Nhạc nền",
  "settings.effects": "Hiệu ứng âm",
  "settings.vibration": "Rung",
  "settings.vibration.note": "Rung rung mỗi lần ra đòn trúng nè.",
  "settings.motion": "Giảm chuyển động",
  "settings.motion.note":
    "Dịu hơn chứ không mất: hào quang, màn ra sân và hiệu ứng đứng yên, hiện rồi mờ dần.",

  "settings.display": "Hiển thị",
  "settings.graphics": "Đồ hoạ",
  "settings.graphics.auto": "Tự động",
  "settings.graphics.high": "Cao",
  "settings.graphics.low": "Thấp",
  "settings.graphics.note.high":
    "Plaza sống động nhất: thú nhỏ dạo chơi, đèn đêm lung linh, nét căng trên màn hình xịn.",
  "settings.graphics.note.low":
    "Vẫn đủ đòn, cảnh báo, đồ bạn mặc. Bớt độ nét, tia sáng, cảnh Plaza.",
  "settings.graphics.note.auto":
    "Tự chọn cho bạn. Plaza xuống Thấp nếu bị giật, trận đấu tự điều chỉnh, và có hạ gì thì game sẽ báo bạn.",
  "settings.graphics.note.autoLow":
    "Tự động đã chọn {level} cho Plaza trên máy này ({why}). Trận đấu tự điều chỉnh. Chọn Cao để thử lại nha.",
  "settings.graphics.lowered.battle":
    "Tự động hạ đồ hoạ trận cho mượt nha. Đồ bạn mặc vẫn đủ hết.",
  "settings.graphics.lowered.plaza":
    "Plaza hơi chậm nên Tự động đã chuyển sang Thấp. Đổi lại trong Cài đặt nhé.",
  "settings.graphics.why.gpu": "máy đang vẽ mà không có card đồ hoạ",
  "settings.graphics.why.fps": "Plaza chỉ chạy {fps} fps",
  "settings.graphics.why.slow": "máy chạy hơi đuối",

  "settings.fullscreen": "Toàn màn hình",
  "settings.fullscreen.note": "Giấu thanh trình duyệt đi cho đỡ vướng.",
  "settings.fullscreen.homeNote":
    "Thêm game vào Màn hình chính để chơi không vướng thanh trình duyệt.",
  "settings.fullscreen.how": "Cách làm",
  "settings.fullscreen.unavailable":
    "Trình duyệt này không hỗ trợ toàn màn hình.",
  "settings.install": "Màn hình chính",
  "settings.install.note": "Thêm game vào: mở lên y như app, toàn màn hình.",

  "settings.language": "Ngôn ngữ",
  "settings.language.note": "Game nói tiếng của bạn luôn.",

  "settings.appIcon": "Biểu tượng app",

  "settings.match": "Trận này",
  "settings.match.onlineNote":
    "Trận online vẫn chạy tiếp khi bạn mở bảng này nha.",
  "settings.practice": "Tập solo",
  "settings.practice.note": "Tướng, hồi chiêu, mục tiêu và chỉ số của bạn.",
  "settings.practice.button": "Công cụ",
  "settings.skills": "Chiêu của bạn",
  "settings.skills.note": "Chiêu nào làm gì, hồi bao lâu.",
  "settings.skills.button": "Chiêu",

  "settings.howto": "Cách chơi",
  "settings.howto.note": "Tướng, chiêu, chế độ và Plaza, có đủ hết.",
  "settings.controls": "Điều khiển",
  "settings.controlsKeys": "Điều khiển & phím",
  "settings.controls.touchNote": "Góc nhìn raid, cả phím, chuột và tay cầm.",
  "settings.controls.keysNote": "Phím, chuột, tay cầm và cảm ứng.",
  "settings.guide": "Hướng dẫn tân thủ",
  "settings.guide.note": "Mấy bước đầu tiên, bước nào cũng có quà.",
  "settings.report": "Báo lỗi",
  "settings.report.note":
    "Kể tụi mình nghe chỗ nào sai sai. Báo cáo nào tụi mình cũng đọc hết.",
  "settings.report.button": "Báo cáo",

  "settings.profile.guestNote":
    "Đang chơi với tư cách khách: thẻ người chơi giúp lưu tiến trình vào email.",
  "settings.profile.note":
    "Tên, khung, danh hiệu và tài khoản đều nằm trên thẻ người chơi.",
  "settings.profile.button": "Thẻ người chơi",
  "settings.logout": "Đăng xuất",
  "settings.logout.guestNote":
    "Tiến trình của khách chỉ nằm trên máy này thôi đó.",
  "settings.logout.note": "Đăng nhập lại bằng email lúc nào cũng được.",

  "settings.server": "Máy chủ",
  "settings.server.note": "Game đang tự kết nối lại, chờ xíu nha.",
  "settings.version": "Phiên bản",
  "settings.version.dev": "Bản phát triển",
  "settings.instagram.note":
    "@tussletails: tin mới, tướng mới và clip cực cháy.",
  "settings.credits": "Ghi công",
  "settings.credits.note": "Ai và những gì đã làm nên game.",
  "settings.privacy": "Chính sách riêng tư",
  "settings.privacy.note": "Game lưu gì, và vì sao.",

  "settings.leave.room": "Rời phòng",
  "settings.leave.raid": "Rời raid",
  "settings.leave.raidTeam": "Đồng đội sẽ đánh tiếp mà không có bạn",
  "settings.leave.raidEnds": "Lượt này sẽ kết thúc",
  "settings.leave.match": "Rời trận",
  "settings.leave.matchCost": "Bị tính là thua",
  "settings.stopWatching": "Thôi xem",

  "skills.title": "Chiêu của {name}",
  "skills.basic": "Đánh thường · không hồi chiêu",
  "skills.ultimate": "Tuyệt chiêu · nạp đầy khi chiến",
  "skills.slot": "Chiêu {n} · hồi {seconds} giây",
  "settings.gpuOff.title": "Trình duyệt này không dùng card đồ hoạ",
  "settings.gpuOff":
    "{title}, nên game phải vẽ bằng CPU và có thể giật ở mọi mức đồ hoạ. Vào Cài đặt của trình duyệt → Hệ thống, bật tăng tốc phần cứng (hardware acceleration) rồi mở lại trình duyệt. Bật rồi mà vẫn vậy thì có thể driver card đồ hoạ cần cập nhật.",
};
export default lines;
