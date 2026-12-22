/** Vietnamese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { story } from "./en";

const lines: Lines<typeof story> = {
  "story.comic.label": "Cốt truyện",
  "story.comic.skip": "Bỏ qua",
  "story.comic.auto": "Tự chạy",
  "story.comic.back": "Lùi lại",
  "story.comic.next": "Tiếp",
  "story.comic.you": "Bạn",

  "story.ch1.kicker": "Chương 1",
  "story.ch1.title": "Núi Thì Không Nhờ Ai",
  "story.ch1.opening.place": "Thung Lũng Len Đá.",
  "story.ch1.opening.came":
    "Bạn tới vì Đấu Trường. Đường bị chặn. Bởi một cục đá.",
  "story.ch1.opening.newOnes":
    "Mặt mới ha. Mặt mới là phải vờn một trận. Phép lịch sự đó.",
  "story.ch1.opening.premise":
    "Phải đụng nhau mới nghe được nốt của nhau. Vậy đó.",
  "story.ch1.opening.bringIt": "Chơi luôn.",
  "story.ch1.opening.rockOkay": "…Cục đá đó có sao hông?",
  "story.ch1.opening.itsFine":
    "Cụ Terradon đó. Khỏe re. Khỏe suốt hai trăm năm rồi.",

  "story.keeper.holding": "{title} · ĐANG GỒNG",
  "story.line.notLooking": "Nó không còn nhìn bạn nữa.",
  "story.line.roomForOne": "Terradon: …Còn chỗ cho một đứa nữa nè.",
  "story.line.comingOrWhat": "Wombolder: Bạn có vô hông dị?",
  "story.line.meteorShare": "Terradon: Ừm. Nặng ghê. Chia nhau hông?",
  "story.line.meteorSquish": "Wombolder: Vòng tròn! Chen vô hết!",
  "story.line.scootOver": "Wombolder: Xích qua chút coi.",
  "story.line.sitsDown": "Cragmuff ngồi xuống.",
  "story.line.terradonBlocks": "Terradon: Ừm. Để ta.",
  "story.line.wombolderRams": "Wombolder: Cột! Của tui!",
  "story.title.ally": "Đồng minh",
  "story.echo.name": "Echo {name}",
  "story.rule.noUltimate":
    "Màn này không tuyệt chiêu. Suỵt, đừng đánh thức ngọn núi.",

  "story.result.kicker": "Cốt truyện · Chương {chapter} · {stage}",
  "story.stage.main": "Màn {n}",
  "story.stage.side": "Màn phụ {n}",
  "story.stage.encore": "{stage} · Encore",
  "story.result.cleared": "Qua màn!",
  "story.result.lost": "Chưa được lần này.",
  "story.result.saving": "Đang lưu sao…",
  "story.result.saved": "Đã lưu sao.",
  "story.result.lostNote": "Không mất gì đâu. Lúc nào chơi lại cũng được.",
  "story.result.unavailable":
    "Lần này chưa lưu được sao. Thắng lại để giữ nhé.",
  "story.result.new": "Mới",
  "story.result.time": "Thời gian {time}",
  "story.result.firstClear": "Lần đầu qua màn",
  "story.result.xp": "+{n} XP",
  "story.result.again": "Chơi lại",
  "story.result.leave": "Rời đi",
  "story.result.stars": "{n}/3 sao",
  "story.goal.clear": "Qua màn",
  "story.goal.under": "Thắng trong dưới {s} giây",
  "story.goal.lastWaveUnder": "Dọn đợt cuối trong dưới {s} giây",
  "story.goal.eachWaveUnder": "Dọn mỗi đợt trong dưới {s} giây",
  "story.goal.noDown": "Không lần nào bị hạ",
  "story.goal.teamNoDown": "Không ai bên bạn bị hạ",
  "story.goal.allyNoDown": "Giữ {names} không bị hạ",
  "story.goal.everyRound": "Thắng mọi hiệp",
  "story.goal.roundAbove": "Thắng một hiệp với trên {pct}% máu",
  "story.goal.roundFromBelow": "Thắng một hiệp khi còn dưới {pct}% máu",
  "story.goal.allKos": "Tự tay hạ hết đối thủ trong một hiệp",
  "story.goal.roundsOnCircle": "Thắng mọi hiệp bằng giữ vòng",
  "story.goal.ultimate": "Trúng tuyệt chiêu ×{n}",
  "story.goal.teamUltimates": "Thắng một hiệp mà cả đội đều trúng tuyệt chiêu",
  "story.goal.noUltimate": "Thắng mà không dùng tuyệt chiêu",
  "story.goal.hazardHits.one": "Dính bẫy sân tối đa 1 lần",
  "story.goal.hazardHits.other": "Dính bẫy sân tối đa {n} lần",
  "story.goal.hazardNone": "Không dính bẫy sân lần nào",
  "story.goal.hazardOnEnemy": "Cho đối thủ dính bẫy sân ×{n}",
  "story.goal.pillars": "Dụ cú húc vào {n} cột",
  "story.goal.dodgeBorrowed": "Không dính chiêu mượn của tinh anh",
  "story.goal.championOf": "Thắng bằng {names}",

  // Knockout finishes.
  "shop.preview.kind.knockout": "Chiêu tiễn KO",
  "shop.reward.woolly-boulder-finish": "Tảng Đá Len Xù",
  "shop.reward.woolly-boulder-finish.text":
    "Hạ gục ai là có tảng đá len xù rơi xuống người đó. Toàn bông thôi, mà Cragmuff cứ khăng khăng là núi",
  "shop.reward.royal-bubble-finish": "Bong Bóng Hoàng Gia",
  "shop.reward.royal-bubble-finish.text":
    "Hạ gục ai là bong bóng nhấc bổng người đó lên theo lệnh vua, rồi nổ cái bóc. Tidelotl gọi đó là diễu hành",
  "shop.reward.copycat-splat-finish": "Mèo Nhái Bẹp Dí",
  "shop.reward.copycat-splat-finish.text":
    "Hạ gục ai là ba bé mèo mực nhảy ra tạo dáng. Inkpurr thề không bé nào là bản chính",
  "shop.reward.nap-time-finish": "Giờ Đi Ngủ",
  "shop.reward.nap-time-finish.text":
    "Hạ gục ai là người đó có ngay nệm, chăn và một tiếng ngáy bé xíu. Snoozaku gọi đó là chăm sóc bản thân",
  "shop.reward.curtain-call-finish": "Hạ Màn",
  "shop.reward.curtain-call-finish.text":
    "Hạ gục ai là người đó có cầu vồng, đèn sân khấu và hoa hồng. Prismell bảo ra về cũng phải có vỗ tay",
  "shop.reward.lights-out-finish": "Tắt Đèn",
  "shop.reward.lights-out-finish.text":
    "Hạ gục ai là có chiếc đèn lồng nhỏ thổi tắt người đó như thổi nến. Lumiwick bảo ước đi nào",
  "shop.reward.bad-hair-day-finish": "Tóc Tai Bù Xù",
  "shop.reward.bad-hair-day-finish.text":
    "Hạ gục ai là cặp sinh đôi tặng ngay kiểu tóc mới. Miễn phí, chỉ tốn chút điện",
  "fighters.slot.knockout": "Hạ gục",
  "fighters.slot.none.knockout": "Không chiêu tiễn",
  "fighters.wardrobe.emptyStory":
    "Kiếm trong chế độ Cốt truyện: đủ sao một chương là có chiêu tiễn của Người Giữ chương đó.",
  "results.slot.knockout": "Chiêu tiễn KO",
};
export default lines;
