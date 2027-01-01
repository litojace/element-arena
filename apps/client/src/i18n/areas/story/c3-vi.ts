/** Vietnamese: every line of c3-en.ts, and why each fight happens (c3-why.ts). */
import type { Lines } from "../../define";
import type { storyC3 } from "./c3-en";
import type { storyC3SoFar } from "./c3-sofar";
import type { storyC3Why } from "./c3-why";

const lines: Lines<typeof storyC3 & typeof storyC3Why & typeof storyC3SoFar> = {
  "story.win.c3-t8":
    "Đánh con có bóng. Đèn tắt hết thì ngừng đánh: rọi đèn vào Inkpurr rồi đứng cạnh.",
  "story.ch3.gardener.title": "Người Làm Vườn",
  "story.ch3.teahouse.hintTitle": "Một Gợi Ý",
  "story.ch3.workshop.backOnTitle": "Gắn Lại Rồi",
  "story.ch3.gate.title": "Đứa Đáng Sợ",
  "story.ch3.gate.heldTitle": "Suốt Từ Đầu Tới Cuối",
  "story.ch3.boat.title": "Vẫn Còn Đợi",
  "story.ch3.before.hum":
    "Bảy Thú Giữ Nốt cùng gìn giữ Tiếng Ngân, bài hát ẩn trong mọi thứ.",
  "story.ch3.before.count":
    "Giờ nó bị lệch. Hai Thú Giữ Nốt đã đúng tông trở lại. Còn năm.",
  "story.ch3.previously":
    "Lần trước: nước biển đã về. Giấy cũ ghi: một người làm vườn từng sửa Tiếng Ngân.",
  "story.ch3.before.rowed":
    "Khu vườn bên kia bờ tối sầm lại. Bạn chèo thuyền qua tìm người làm vườn.",
  "story.ch3.opening.place":
    "Vườn Nghiên Mực. Đèn lồng tắt hết. Và mèo ở đâu ra mà nhiều quá.",
  "story.ch3.opening.wait":
    "Bạn đi tìm người làm\u00a0vườn đi. Mình ở lại trông thuyền, đợi bạn.",
  "story.ch3.row.okay":
    "Thôi được. Bạn còn đáng sợ hơn mình. Mình là Duskveil. Chào bạn.",
  "story.ch3.row.oneCat":
    "Đó là Inkpurr, Thú\u00a0Giữ\u00a0Nốt ở đây. Hồi trước chỉ có đúng một con mèo.",
  "story.ch3.row.findIt":
    "Giờ Inkpurr tạo\u00a0ra cả đống bản sao. Tìm được Inkpurr thật thì đèn sẽ sáng lại.",
  "story.ch3.row.heardOfYou":
    "Còn bạn là người làm cả ngọn núi chịu ngồi xuống.",
  "story.ch3.row.witnesses": "Mình là Shadopus. Tám tay, không nhân chứng.",
  "story.ch3.row.game":
    "Tụi bản sao muốn chơi trò tráo mặt mọi người. Đoán xem bạn là đứa nào.",
  "story.ch3.gardener.stay":
    "Đi sát đèn của mình nha. Trong này ai cũng lạc hết.",
  "story.ch3.gardener.evenTheMaze":
    "Chính cái mê\u00a0cung cũng bị lạc luôn mà.",
  "story.ch3.gardener.ask":
    "Cho hỏi, bạn là người làm\u00a0vườn hả? Hồi xưa bạn từng sửa Tiếng Ngân đúng không?",
  "story.ch3.gardener.hedges":
    "Mình cũng là người làm\u00a0vườn mà! Mình tỉa bụi cây. Đa số là hình mèo.",
  "story.ch3.gardener.wheelbarrow":
    "Sửa Tiếng Ngân? Xe cút kít mình còn sửa không xong. Chắc là người làm vườn già.",
  "story.ch3.gardener.forgets":
    "Người làm vườn già đó trồng cây xong là quên mất mình trồng ở đâu.",
  "story.ch3.gardener.favorite":
    "Mấy con mèo này mình tỉa tặng Inkpurr. Giờ bạn ấy hết nhớ con nào là con cưng.",
  "story.ch3.gardener.meAgain": "Phù. Mình lại là mình rồi.",
  "story.ch3.gardener.oneInTheMaze":
    "Bạn tìm người làm\u00a0vườn hả? Trong mê cung có một người. Đi thôi!",
  "story.ch3.maze.smudging": "Nhìn bản sao kia kìa. Viền nó đang nhòe ra.",
  "story.ch3.maze.notFun":
    "Mình trốn cho vui. Còn Inkpurr thì không vui chút nào.",
  "story.ch3.maze.hide":
    "Nên đừng rượt theo. Mình trốn trên mái nhà, tụi nó sẽ tự tìm tới.",
  "story.ch3.maze.grinning":
    "Inkpurr thật sẽ không cười toe toét đâu. Cứ tìm đứa không cười.",
  "story.ch3.wick.kettle":
    "Mình thắp đèn bằng lửa bếp được. Mà tụi Echo mê cửa\u00a0sổ sáng đèn lắm.",
  "story.ch3.wick.lostOnes":
    "Mình thắp đèn đâu\u00a0phải để thấy đường. Để ai đi lạc còn tìm được mình.",
  "story.ch3.wick.huh": "…Ra là vậy.",
  "story.ch3.teahouse.nope":
    "Không có. Đứa nào cũng cười toe toét. Không sót đứa nào.",
  "story.ch3.teahouse.owl":
    "Mình quen một bạn\u00a0cú biết tuốt mọi chuyện. Chỉ là không chịu nói thôi.",
  "story.ch3.teahouse.ask":
    "Mystowl! Inkpurr thật là đứa nào? Với lại, người làm vườn là ai?",
  "story.ch3.teahouse.nineDays":
    "Bác đợi tách trà này chín ngày rồi. Giờ lại còn có người hát nữa.",
  "story.ch3.teahouse.askThem":
    "Tụi mình mời hai bạn đó ra ngoài nha. Nhẹ nhàng thôi, đừng dùng tuyệt chiêu.",
  "story.ch3.teahouse.hint":
    "Yên tĩnh dễ chịu ghê. Vậy gợi ý một chút: đem theo đèn, xem ai có bóng.",
  "story.ch3.workshop.yours":
    "Cái bóng đó của bạn hả? Bạn bỏ\u00a0quên nó ở đây nè.",
  "story.ch3.workshop.wantsATussle":
    "Nó kéo thêm đồng đội tới giao lưu. Đương nhiên rồi. Nó là bạn mà.",
  "story.ch3.workshop.backOn":
    "Rồi, gắn lại rồi. …Hơi lệch một chút. Hợp với bạn đó.",
  "story.ch3.roof.properly":
    "Bạn sợ mình một lần được không? Một lần thôi? Sợ cho đàng hoàng?",
  "story.ch3.roof.booLetters": "HÙ!",
  "story.ch3.roof.aaah": "ÁÁÁÁ!",
  "story.ch3.roof.aah": "…Á… á?",
  "story.ch3.roof.kindAndBad": "…Bạn tốt\u00a0bụng ghê. Mà diễn dở ghê.",
  "story.ch3.gate.isScary":
    "…Echo đó giống hệt mình. Mà nó đáng sợ THẬT. Sao nó làm được vậy?",
  "story.ch3.gate.hands":
    "Nó ở trong bóng tối của Inkpurr lâu quá nên mọc ra cả tay.",
  "story.ch3.gate.doesntAsk":
    "Với lại, hù xong nó không bao giờ hỏi có sợ không.",
  "story.ch3.gate.lantern": "Đứng ở mấy ô sáng nha. Để mình cầm đèn.",
  "story.ch3.gate.didntRun":
    "Mình cầm đèn suốt từ đầu tới cuối. Không hù ai một tiếng nào luôn.",
  "story.ch3.gate.proud": "Mình thấy hết. Bằng tất cả các con mắt của mình.",
  "story.ch3.gate.darkFirst":
    "Sân Đèn Lồng tối trước tiên. Chắc chắn Inkpurr thật ở đó.",
  "story.ch3.gate.bringMyLight":
    "Vậy thì đem đèn của mình theo. Mình đi trước cho.",
  "story.ch3.shadow.runny": "tiếng ngân lệch đi, rồi viền của ta nhòe ra.",
  "story.ch3.shadow.spareMe":
    "nên ta tạo một bản dự phòng. rồi làm thêm. rồi đếm không xuể nữa.",
  "story.ch3.shadow.lightsOut":
    "ta tắt đèn để không ai thấy. rồi chính ta cũng không thấy mình đâu nữa.",
  "story.ch3.shadow.whatMakes":
    "Vậy cái gì làm Tiếng Ngân lệch? Chỗ nào bạn cũng có mắt mà.",
  "story.ch3.shadow.looked": "Bọn ta tìm rồi. Tìm khắp nơi.",
  "story.ch3.boat.waited": "Mình đợi. Đợi SUỐT luôn. Có ai thấy không?",
  "story.ch3.boat.otherOar": "Mình thấy. Mình là cái mái\u00a0chèo còn lại.",
  "story.ch3.boat.didYouFind": "…Vậy có tìm được người làm\u00a0vườn không?",
  "story.ch3.boat.aGardener":
    "Có một người làm vườn. Không phải người mình tìm. Mà mấy con mèo đẹp lắm.",
  "story.ch3.boat.keepLooking":
    "Vậy thì mình tìm tiếp. Chiếc thuyền cứ để mình lo.",
  "story.ch3.yawn.thereYouAre": "…À. Ra là trốn ở đây.",
  "story.ch3.kicker": "Chương 3",
  "story.ch3.title": "Đứa Có Bóng",
  "story.ch3.copy": "Bản sao",
  "story.ch3.opening.waiting": "…Đang đợi nè. Nhìn mình đi. Mình đang đợi.",
  "story.ch3.opening.lightsOut": "Tắt đèn—",
  "story.ch3.opening.nobody": "—để không ai—",
  "story.ch3.opening.sees": "—thấy.",
  "story.ch3.opening.boo": "HÙ!",
  "story.ch3.opening.terrifying": "Sợ hết hồn.",
  "story.ch3.opening.aww": "Dễ thương ghê.",
  "story.ch3.opening.notAww":
    "“Dễ thương” gì chứ! Ta là thứ nấp trong bóng tối!",
  "story.ch3.opening.beingNice": "Thật không? …Bạn nói cho mình vui thôi.",
  "story.ch3.opening.tussle":
    "Hừm! Giao lưu với ta một trận. Ta cho ngươi biết thế nào là đáng sợ.",
  "story.ch3.row.title": "Nhầm Cửa",
  "story.ch3.row.moved":
    "Tụi bản sao đảo lộn hết mọi thứ. Giờ không ai tìm được cửa nhà mình.",
  "story.ch3.row.thisOne": "Là cửa này. Gần như chắc\u00a0chắn luôn.",
  "story.ch3.row.winThemBack":
    "Thắng là tụi nó trả mặt lại cho mình. Sẵn sàng chưa?",
  "story.ch3.maze.title": "Nhòe Rồi",
  "story.ch3.maze.echoesOnRoof":
    "Echo do trận cũ nào đó để lại. Giao lưu trước đã, rồi tìm đứa không cười.",
  "story.ch3.wick.title": "Người Thắp Đèn",
  "story.ch3.wick.scared": "Mình là người thắp đèn. Mình sợ bóng tối.",
  "story.ch3.wick.why": "Vì vậy mình mới làm người thắp đèn.",
  "story.ch3.wick.imWick": "Mình là Wick, người thắp đèn.",
  "story.ch3.wick.guard":
    "Bạn canh cửa\u00a0sổ giùm mình được không? Một lúc thôi.",
  "story.ch3.wick.thanks": "Đèn sáng rồi! Cảm ơn bạn. Giờ mình đỡ sợ rồi.",
  "story.ch3.wickLit.title": "Đỡ Sợ Rồi",
  "story.ch3.teahouse.title": "Suỵt",
  "story.ch3.teahouse.which": "Trận nào? Mình hỏi về Inkpurr mà!",
  "story.ch3.teahouse.hush":
    "Rồi bạn sẽ biết. Còn giờ thì suỵt. Luật của quán trà.",
  "story.ch3.teahouse.oldFights":
    "Đó là Echo do mấy trận giao lưu cũ để lại. Không phải bản\u00a0sao của Inkpurr.",
  "story.ch3.workshop.title": "Bị Bỏ Quên",
  "story.ch3.workshop.goodSide":
    "Quá đáng ghê. Nó giành luôn góc mặt đẹp nhất của bạn rồi.",
  "story.ch3.roof.title": "Đứa Bị Lạc",
  "story.ch3.roof.never": "Chưa ai sợ mình hết. Chưa một lần nào.",
  "story.ch3.roof.lost":
    "Mình muốn làm thứ nấp trong bóng tối. Chứ không phải đứa bị lạc.",
  "story.ch3.roof.foundMe": "Đèn của bạn tìm ra mình trước mà.",
  "story.ch3.roof.bitScary": "Bạn cũng hơi đáng sợ thật mà.",
  "story.ch3.roof.oh": "…Ồ.",
  "story.ch3.roof.aBit": "Hơi thôi hả?!",
  "story.ch3.roof.lamplighter":
    "Nhìn kìa. Mấy cái đèn\u00a0lồng sáng lại rồi, nhờ người thắp đèn đó.",
  "story.ch3.roof.lostOnce":
    "Có lần mình bị lạc trong mê cung. Mình thắp đèn này lên, đợi có ai tới.",
  "story.ch3.yard.title": "Đứa Nào?",
  "story.ch3.yard.welcome": "Chào\u00a0mừng—",
  "story.ch3.yard.toThe": "—tới—",
  "story.ch3.yard.name": "—Sân\u00a0Đèn\u00a0Lồng.",
  "story.ch3.yard.whichOne": "Ngươi tìm đứa nào trong bọn ta?",
  "story.ch3.yard.boo": "Hù.",
  "story.ch3.yard.aww": "…Dễ thương ghê.",
  "story.ch3.yard.shineTheLight":
    "Đừng trả lời. Rọi đèn đi. Đứa nào có bóng mới là thật.",
  "story.ch3.yard.litWhatICould":
    "Đèn nào thắp được mình thắp hết rồi. Mà cứ tắt hoài à.",
  "story.ch3.shadow.title": "Đúng Một Cái Bóng",
  "story.ch3.shadow.whichWasI": "…ta là đứa nào vậy?",
  "story.ch3.shadow.copiesDont": "Bản sao không có cái này đâu.",
  "story.ch3.shadow.thatsYou": "Bạn thì có. Đó mới là bạn.",
  "story.ch3.shadow.allAlong":
    "Inkpurr vẫn có bóng từ đầu tới giờ. Chỉ cần ai đó mang đèn tới.",
  "story.ch3.shadow.whatever": "Dù nó là cái gì—",
  "story.ch3.shadow.hidesBetter": "—nó trốn giỏi hơn bọn ta.",
  "story.ch3.shadow.veryGood": "Mà bọn\u00a0ta trốn giỏi lắm đó.",
  "story.ch3.shadow.noNeedToHide": "Bọn ta không cần trốn nữa.",
  "story.ch3.shadow.meNow":
    "cảm ơn mấy bản dự phòng. từ giờ để ta làm chính mình.",
  "story.ch3.note.mi": "MI~",
  "story.ch3.note.witnesses": "Tám tay. Tám cái đèn. Chào các nhân chứng.",
  "story.ch3.note.oneShadow":
    "Đèn nào cũng sáng. Và ai cũng có đúng một cái bóng.",
  "story.ch3.noteBack":
    "Thú Giữ Nốt MI đã đúng tông trở lại. Được ba rồi. Còn bốn.",
  "story.ch3.yawn.title": "Nói Giữa Chừng",
  "story.ch3.yawn.notYet": "…Chưa phải lúc.",
  "story.ch3.yawn.bo": "Hu—",
  "story.ch3.yawn.tea": "Trà xong rồi n—",
  "story.ch3.yawn.sentence":
    "Từ đám mây phía bắc, một cái ngáp tràn tới. Không ai nói hết câu được.",
  "story.keeper.hiding": "{title} · ĐANG TRỐN",
  "story.keeper.light.fetch": "Nhặt đèn lên trước khi nó tắt!",
  "story.keeper.light.carry": "Cầm đèn đi tìm. Chỉ một đứa có bóng.",
  "story.keeper.light.hang": "Nó kìa! Đừng đánh. Đứng yên cạnh cây cột.",
  "story.keeper.light.stay": "Đứng trong vùng sáng, đừng đánh đứa có bóng.",
  "story.keeper.light.back": "Quay lại vùng sáng!",
  "story.ch3.twin.duskveil": "Hù. …Ủa. Là mình mà.",
  "story.ch3.twin.shadopus": "Tám tay, mười sáu tay. Không nhân chứng.",
  "story.rule.random.c3":
    "Tụi bản sao chọn tướng cho bạn. Mỗi hiệp một tướng mới!",
  "story.rule.noUltimate.c3": "Luật của quán trà: cấm tuyệt chiêu. Suỵt!",
  "story.line.c3LanternUp": "Duskveil: Đèn treo rồi. Tìm cái bóng đi.",
  "story.line.c3Gone": "Shadopus: Mới thấy đây. Giờ hết thấy rồi.",
  "story.line.c3WhichOne": "Inkpurr: Đứa nào—",
  "story.line.c3WhichOneIs": "Inkpurr: —đứa nào mới—",
  "story.line.c3Me": "Inkpurr: —là ta?",
  "story.line.c3StopHitting":
    "Shadopus: Đèn tắt hết rồi. Ngừng đánh! Đem đèn tới!",
  "story.line.c3YouCarry": "Duskveil: Bạn cầm đèn đi. Phần hù dọa để mình.",
  "story.line.c3RealOne": "Shadopus: Suỵt. Đứa thật đó.",
  "story.line.c3Another": "Duskveil: Mình còn cây đèn khác. Lúc nào cũng còn.",
  "story.line.c3StepsIn": "Inkpurr bước vào vùng sáng.",
  "story.encore.c3-t8": "Inkpurr đánh đau hơn 60%.",
  "story.name.c3-t1": "Hù!",
  "story.name.c3-t2": "Mình Là Đứa Nào?",
  "story.name.c3-t4": "Trốn Tìm",
  "story.name.c3-t5": "Suỵt. Luật Quán Trà.",
  "story.name.c3-t7": "Những Bàn Tay Ở Cổng",
  "story.why.c3-t1": "Duskveil muốn hù bạn. Cho bạn ấy thử đi.",
  "story.why.c3-t2":
    "Tụi bản sao tráo mặt mọi người. Thắng để lấy lại mặt của bạn.",
  "story.why.c3-s1": "Canh cửa sổ trong lúc Wick thắp đèn.",
  "story.why.c3-t4": "Trên mái có Echo! Thắng rồi thì tìm con mèo không cười.",
  "story.why.c3-t5":
    "Hai Echo ồn ào. Một quán trà yên tĩnh. Đừng dùng tuyệt chiêu.",
  "story.why.c3-s2": "Bạn để quên cái bóng của mình rồi. Đi lấy lại thôi.",
  "story.why.c3-t7": "Một Echo chắn cổng Sân Đèn Lồng. Đứng ở mấy ô sáng nha.",
  "story.why.c3-t8": "Mấy chục con mèo. Một cái bóng. Nhớ đem đèn.",
  "story.sofar.c3.one":
    "Inkpurr trốn giữa đám bản sao tới mức lạc mất chính mình. Cả nhóm đã tìm ra.",
  "story.sofar.c3.two":
    "Có thứ còn trốn giỏi hơn nữa. Và Mystowl biết nhiều hơn những gì đã nói.",
  // Its stages, in a briefing's first line (story/stage-label.ts).
  "story.name.c3-t8": "Đứa Có Bóng",
  "story.name.c3-s1": "Người Thắp Đèn",
  "story.name.c3-s2": "Bị Bỏ Quên",
};

export default lines;
