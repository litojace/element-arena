/** Vietnamese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { battle } from "./en";

const lines: Lines<typeof battle> = {
  "battle.float.gems.one": "+{n} NGỌC ĐÃ CẤT",
  "battle.float.gems.other": "+{n} NGỌC ĐÃ CẤT",
  "battle.float.ult": "+{n}% TUYỆT CHIÊU",
  "battle.float.combo": "COMBO {name}!",
  "battle.float.ex": "EX {name}!",
  "battle.float.reaped": "COMBO GẶT HỒN!",
  "battle.float.ambush": "ĐÁNH LÉN!",
  "battle.float.miss": "TRƯỢT",
  "battle.float.pound": "GIÃ!",
  "battle.float.wallSlam": "ĐẬP TƯỜNG!",
  "battle.float.pet": "{power}!",

  "battle.hud.skillTitle": "{name}: {text}",

  "battle.touch.fullscreen.enter": "Toàn màn hình ⛶",
  "battle.touch.fullscreen.exit": "Thoát toàn màn hình ⛶",
  "battle.touch.fullscreen.toggle": "Bật/tắt toàn màn hình",
  "battle.touch.settings": "Điều khiển cảm ứng ⚙",
  "battle.touch.settings.label": "Cài đặt điều khiển cảm ứng",
  "battle.touch.aimNote": "Tự ngắm theo đối thủ",
  "battle.touch.rotate": "Xoay ngang điện thoại để thấy cả đấu trường nha",
  "battle.touch.joystick": "Joystick di chuyển",
  "battle.touch.target.none": "Mục tiêu: không có địch trên màn hình",
  "battle.touch.target.next": "Mục tiêu: địch kế tiếp trên màn hình",
  "battle.touch.on": "Điều khiển cảm ứng: BẬT",
  "battle.touch.off": "Điều khiển cảm ứng: TẮT",
  "battle.touch.noFullscreen":
    "Dùng Thêm vào Màn hình chính để chơi riêng một cửa sổ. Trình duyệt này không hỗ trợ toàn màn hình.",
  "battle.touch.fullscreenFailed":
    "Ở đây không mở toàn màn hình được. Điều khiển cảm ứng vẫn chạy ngon trong trình duyệt.",
  "battle.touch.ultReady": "{name} · tuyệt chiêu sẵn sàng",
  "battle.touch.charging": "{name} · đang nạp {meter}",
  "battle.touch.chargingEx": "{name} · đang nạp {meter} · chạm để nạp EX",
  "battle.touch.cooling": "{name} · {seconds} giây",

  "battle.dock.label": "Tùy chọn trận",

  "battle.picker.last": "{name}, vừa chơi",
  "battle.picker.rematch": "Đấu lại với {name}",
  "battle.picker.note": "Chọn một tướng là trận đấu lại bắt đầu luôn.",

  "battle.prism.turn": "Xoay gương",
  "battle.prism.turn.title": "Đánh vào chiếc gương gần đó để xoay nó 45°",
  "battle.prism.away": "Nhìn đi chỗ khác",
  "battle.prism.away.title": "Giữ để ngắm tránh khỏi Prismell khi nó Chói Lòa",

  "battle.twins.group": "Chọn ngắm vào bé nào",
  "battle.twins.target": "Ngắm {name}",
  "battle.twins.target.title":
    "Ngắm vào {name}. Chạm lần nữa để tự chọn mục tiêu.",
  "battle.twins.defeated": "ĐÃ HẠ",
  "battle.twins.down": "GỤC",
  "battle.twins.revives": "HỒI SINH SAU {seconds}s",
  "battle.twins.exposed": "LỘ LÕI",
  "battle.twins.health": "Máu của {name}",
  "battle.twins.stagger": "Choáng của {name}",

  "battle.dream.tide": "Ô tỉnh: gọi nó",
  "battle.dream.lucid": "Gợi ý mộng",
  "battle.dream.revealed": "Giấc mơ đã lộ",
  "battle.dream.half": "Nửa của bạn",
  "battle.dream.yours": "Giấc mơ của bạn",
  "battle.dream.backwards": "Đọc từ phải sang trái: {runes}",
  "battle.dream.backwards.title": "Đọc từ phải sang trái",
  "battle.dream.hidden": "bị ẩn",
  "battle.dream.seconds": "Còn {seconds} giây",
  "battle.dream.call": "gọi",
  "battle.dream.callGroup": "Gọi một ký hiệu cho đội",
  "battle.dream.callRune": "Gọi {rune} ({n})",
  "battle.dream.rune.circle": "Tròn",
  "battle.dream.rune.star": "Sao",
  "battle.dream.rune.moon": "Trăng",
  "battle.dream.rune.wave": "Sóng",

  "battle.guide.ultReady": "TUYỆT CHIÊU SẴN SÀNG",
  "battle.guide.meter": "⅓ THANH",
  "battle.guide.hp": "+{n}% MÁU",
  "battle.guide.energy": "+{n} NĂNG LƯỢNG",
  "battle.guide.lastMinute": "PHÚT CUỐI",
  "battle.guide.ranks": "TÂN BINH → HUYỀN THOẠI",
  // Rite cards: the kind of change, beside the tier.
  "battle.rite.effect.transform": "Chiêu mới",
  "battle.rite.effect.status": "Hiệu ứng mới",
  "battle.rite.effect.damage": "Dame",
  "battle.rite.effect.cooldown": "Hồi chiêu",
  "battle.rite.effect.area": "Phạm vi",
  "battle.rite.effect.reach": "Tầm & tốc độ",
  "battle.rite.effect.duration": "Lâu hơn",
  "battle.rite.effect.count": "Thêm phát",
  "battle.rite.effect.cast": "Ra chiêu nhanh",
  "battle.rite.effect.heal": "Hồi máu",
  "battle.rite.effect.knockback": "Đẩy lùi",
  "battle.rite.effect.combo": "Thưởng combo",
  // Want fullscreen? (fullscreen-help.ts); the labels are the browser's own.
  "battle.fullscreen.title": "Muốn toàn màn hình?",
  "battle.fullscreen.intro":
    "Thêm TussleTails vào màn hình chính nhé. Khi đó game mở như một app, không còn thanh địa chỉ hay nút trình duyệt chiếm chỗ, lần sau còn mở nhanh hơn.",
  "battle.fullscreen.oneTap": "Trình duyệt của bạn làm được chỉ với một chạm:",
  "battle.fullscreen.iphoneNote":
    "Trình duyệt trên iPhone chỉ giấu thanh công cụ với app ở màn hình chính, nên đây là cách để chơi toàn màn hình.",
  "battle.fullscreen.freeNote":
    "Miễn phí, không cần cài thêm gì. Trận online vẫn cần có mạng nha.",
  "battle.fullscreen.already": "Bạn đang toàn màn hình rồi",
  "battle.fullscreen.already.phone":
    "TussleTails đang chạy từ màn hình chính nên không có thanh trình duyệt nào cản đường. Xoay ngang điện thoại để xem đã nhất.",
  "battle.fullscreen.already.ipad":
    "TussleTails đang chạy từ màn hình chính nên không có thanh trình duyệt nào cản đường. Xoay ngang iPad để xem đã nhất.",
  "battle.fullscreen.ipadNote":
    "Đồng hồ và pin ở mép trên là của iPadOS, hệ thống luôn giữ chúng trên màn hình với app ở màn hình chính; game web không ẩn được. Nếu game mở trong cửa sổ, dùng các nút cửa sổ (góc trên bên trái) để phóng toàn màn hình.",
  "battle.fullscreen.openIn": "Mở trang này trong {browser}.",
  "battle.fullscreen.apple.share":
    "Chạm {share} (ô vuông có mũi tên; trên iOS mới có thể nằm trong nút {more}).",
  "battle.fullscreen.apple.add": "Chọn {add}, rồi {confirm}.",
  "battle.fullscreen.openHome":
    "Mở {game} từ màn hình chính và xoay ngang điện thoại.",
  "battle.fullscreen.android.menu": "Chạm menu {menu} ở góc trên.",
  "battle.fullscreen.android.install": "Chọn {install} (hoặc {add}).",
  "battle.fullscreen.desktop.install":
    "Trong Chrome hoặc Edge, bấm biểu tượng {install} ở đầu bên phải thanh địa chỉ.",
  "battle.fullscreen.desktop.f11":
    "Hoặc bấm {key} ({macKey} trên Mac) để trình duyệt toàn màn hình.",
  "battle.fullscreen.label.share": "Chia sẻ",
  "battle.fullscreen.label.addHome": "Thêm vào MH chính",
  "battle.fullscreen.label.add": "Thêm",
  "battle.fullscreen.label.installApp": "Cài đặt ứng dụng",
  "battle.fullscreen.label.addHomeAndroid": "Thêm vào màn hình chính",
  "battle.fullscreen.label.install": "cài đặt",
  "battle.fullscreen.button.install": "Thêm vào màn hình chính",
  "battle.fullscreen.button.now": "Toàn màn hình tạm",
  // A countdown in a sentence ("Next round in {seconds}").
  "battle.seconds.one": "{n} giây",
  "battle.seconds.other": "{n} giây",
};
export default lines;
