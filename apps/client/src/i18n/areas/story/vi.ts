/** Vietnamese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import c1 from "./c1-vi";
import c2 from "./c2-vi";
import c3 from "./c3-vi";
import c4 from "./c4-vi";
import c5 from "./c5-vi";
import c6 from "./c6-vi";
import c7 from "./c7-vi";
import type { story } from "./en";
import finale from "./finale-vi";

const lines: Lines<typeof story> = {
  ...c1,
  ...c2,
  ...c3,
  ...c4,
  ...c5,
  ...c6,
  ...c7,
  ...finale,

  "story.comic.label": "Cốt truyện",
  "story.comic.skip": "Bỏ qua",
  "story.comic.auto": "Tự chạy",
  "story.comic.back": "Lùi lại",
  "story.comic.next": "Tiếp",
  "story.comic.you": "Bạn",

  "story.title.ally": "Đồng minh",
  "story.escort.mortar": "Cối",
  "story.echo.name": "Echo {name}",
  "story.rule.noUltimate": "Màn này không dùng tuyệt chiêu.",
  "story.keeper.count": "Tiến độ giai đoạn",
  "story.hud.wave.one": "Đợt {wave}/{waves} · {n} Echo",
  "story.hud.wave.other": "Đợt {wave}/{waves} · {n} Echo",
  "story.hud.echoes.one": "Còn {n} Echo",
  "story.hud.echoes.other": "Còn {n} Echo",
  "story.hud.beat": "Hạ hết Echo!",
  "story.brief.label": "Giới thiệu màn",
  "story.brief.waves.one":
    "Một nhóm Echo: bản sao của các tướng, đủ bộ chiêu luôn. Tiễn hết tụi nó về nhé.",
  "story.brief.waves.other":
    "{n} đợt Echo: bản sao của các tướng, đủ bộ chiêu luôn. Tiễn hết tụi nó về nhé.",
  "story.rule.turbo": "Chiêu hồi nhanh gấp đôi.",
  "story.rule.glass": "Đòn nào cũng đau hơn 50%.",
  "story.rule.orbs": "Ngọc rơi nhiều gấp đôi.",
  "story.rule.crown": "Đứng một mình trong vòng giữa sân để thắng hiệp.",
  "story.rule.random": "Bất ngờ chưa! Mỗi hiệp một tướng ngẫu nhiên.",
  "story.rule.speed": "Ai cũng chạy nhanh hơn hẳn.",
  "story.rule.giants": "Ai cũng to đùng. Tầm đánh vẫn như cũ.",
  "story.rule.rush": "Nhặt đá quý rồi mang về nhà.",
  "story.rule.crown-chase": "Một mình giữ vòng tròn di động để thắng hiệp.",
  "story.rule.meteor-mayhem": "Sao đang rơi. Né mấy vòng tròn báo trước nha!",
  "story.rule.ultimate-overload": "Tuyệt chiêu nạp nhanh gấp bốn.",

  "story.result.kicker": "Cốt truyện · Chương {chapter} · {stage}",
  "story.result.kickerFinale": "Cốt truyện · {finale} · {stage}",
  "story.stage.main": "Màn {n}",
  "story.stage.side": "Màn phụ {n}",
  "story.stage.encore": "{stage} · Encore",
  "story.result.cleared": "Qua màn!",
  "story.result.lost": "Chưa được lần này.",
  "story.result.saving": "Đang lưu sao của bạn…",
  "story.result.saved": "Đã lưu sao của bạn.",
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
  "story.goal.under": "Thắng trong vòng {s} giây",
  "story.goal.lastWaveUnder": "Dọn đợt cuối trong vòng {s} giây",
  "story.goal.eachWaveUnder": "Dọn mỗi đợt trong vòng {s} giây",
  "story.goal.noDown": "Không lần nào bị hạ",
  "story.goal.teamNoDown": "Không ai bên bạn bị hạ",
  "story.goal.allyNoDown": "Giữ {names} không bị hạ",
  "story.goal.everyRound": "Thắng mọi hiệp",
  "story.goal.roundAbove": "Thắng một hiệp khi còn trên {pct}% máu",
  "story.goal.roundFromBelow": "Thắng một hiệp sau khi tụt dưới {pct}% máu",
  "story.goal.allKos": "Tự tay hạ hết đối thủ trong một hiệp",
  "story.goal.roundsOnCircle": "Thắng mọi hiệp nhờ giữ vòng tròn",
  "story.goal.ultimate": "Tung tuyệt chiêu trúng đích ×{n}",
  "story.goal.teamUltimates":
    "Thắng một hiệp mà cả đội đều tung tuyệt chiêu trúng đích",
  "story.goal.noUltimate": "Thắng mà không dùng tuyệt chiêu",
  "story.goal.hazardHits.one": "Dính bẫy sân tối đa 1 lần",
  "story.goal.hazardHits.other": "Dính bẫy sân tối đa {n} lần",
  "story.goal.hazardNone": "Không dính bẫy sân lần nào",
  "story.goal.hazardOnEnemy": "Cho đối thủ dính bẫy sân ×{n}",
  "story.goal.dodgeBorrowed": "Không dính chiêu mượn của đội trưởng",
  "story.goal.pillars.grumblecrag": "Dụ Cragmuff húc vào {n} cột",
  "story.goal.pillars.tidewyrm": "Cho Tidelotl mắc cạn trên đảo ×{n}",
  "story.goal.pillars.gloomshade": "Tự thắp lại đèn ×{n}",
  "story.goal.pillars.somnara": "Tự bước đúng rune ×{n}",
  "story.goal.pillars.prismatail": "Chuyền tia nắng phá khiên ×{n}",
  "story.goal.pillars.emberwing": "Tự thắp lư lửa ×{n}",
  "story.goal.pillars.storm-twins": "Hóa giải dấu phân cực của bạn ×{n}",
  "story.goal.feat.grumblecrag": "Mọi cú húc đều trúng cột (3+ cú)",
  "story.goal.feat.tidewyrm": "Cho Tidelotl mắc cạn 4 lần",
  "story.goal.feat.gloomshade": "Không tự tay đánh trúng bản sao",
  "story.goal.feat.somnara": "Giải một giấc mơ, không sai rune hay hết giờ",
  "story.goal.feat.prismatail": "Phá khiên trong 8 giây, 3 lần",
  "story.goal.feat.emberwing":
    "Kéo Lumiwick xuống trong 20 giây sau khi cất cánh, 3 lần",
  "story.goal.feat.storm-twins": "Hạ cả hai đứa cách nhau không quá 2 giây",
  "story.goal.firstTry": "Vượt thử thách cuối của Thú Giữ Nốt ngay lần đầu",
  "story.goal.answer.bubbles": "Bắn vỡ bong bóng của đội trưởng ×{n}",
  "story.goal.answer.polarity": "Hóa giải phân cực cạnh đồng đội ×{n}",
  "story.goal.answer.dive": "Đánh trúng đội trưởng ngay sau cú bổ nhào ×{n}",
  "story.goal.skillHits.none": "Không dính {skill} lần nào",
  "story.goal.skillHits.one": "Dính {skill} tối đa 1 lần",
  "story.goal.skillHits.other": "Dính {skill} tối đa {n} lần",
  "story.goal.skillHitsRound.none": "Thắng một hiệp mà không dính {skill}",
  "story.goal.skillHitsRound.one": "Thắng một hiệp, dính {skill} tối đa 1 lần",
  "story.goal.skillHitsRound.other":
    "Thắng một hiệp, dính {skill} tối đa {n} lần",
  "story.goal.bankGems": "Tự cất {n} viên đá quý trong một hiệp",
  "story.goal.bankGemsKept":
    "Tự cất {n} viên đá quý trong một hiệp, không rớt viên nào",
  "story.goal.orbs": "Nhặt {n} viên ngọc",
  "story.goal.orbsRound": "Nhặt {n} viên ngọc trong một hiệp",
  "story.goal.noDash": "Thắng mà không lướt",
  "story.goal.noDashRound": "Thắng một hiệp mà không lướt",
  "story.goal.kosWithin": "Hạ {n} đối thủ cách nhau không quá {s} giây",
  "story.goal.roundElements": "Thắng {n} hiệp, mỗi hiệp một hệ khác nhau",
  "story.goal.escortAbove.mortar": "Giữ cái cối luôn trên {pct}% máu",
  "story.goal.escortAbove.fawnfare": "Giữ bé luôn trên {pct}% máu",
  "story.goal.noNoteMissed": "Không trật nốt nào",
  "story.goal.bumpBack": "Húc chào lại trong vòng nửa giây sau cú húc của bé",
  "story.goal.landsUnder": "Ăn một cú húc trong vòng {s} giây",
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
