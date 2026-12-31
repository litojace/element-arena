/** Vietnamese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { skills } from "./en";

const lines: Lines<typeof skills> = {
  // Voltkit
  "skills.role.voltkit": "Tay bắn nhanh nhẹn",
  "skills.bio.voltkit":
    "Bé sóc bay tích tĩnh điện trong cặp râu. Lượn qua mọi rắc rối và bắn tầm xa cực cháy.",
  "skills.name.spark-dart": "Phi Tiêu Điện",
  "skills.text.spark-dart": "Một tia điện bay nhanh.",
  "skills.name.static-lance": "Thương Tĩnh Điện",
  "skills.text.static-lance":
    "Một tia điện cực nhanh về hướng ngắm. Gây tê liệt trong chốc lát.",
  "skills.name.lightning-rod": "Cột Thu Lôi",
  "skills.text.lightning-rod":
    "Cắm cột ở chỗ ngắm trong 3 giây: địch băng qua đường nối từ bạn tới cột bị đánh và tê liệt. Tường cắt đứt đường nối.",
  "skills.name.static-glide": "Lượn Tĩnh Điện",
  "skills.text.static-glide":
    "Một cú nổ đẩy lùi và làm chậm địch quanh bạn, rồi bạn lượn: bay trên không và nhanh hơn 30%.",
  "skills.name.thunderstorm": "Bão Sấm",
  "skills.text.thunderstorm":
    "Bốn tia sét giáng xuống địch gần chỗ ngắm nhất, ở đâu trên sân cũng được. Tia nào cũng gây tê liệt.",
  "skills.combo.voltkit": "Tích Điện",
  "skills.combo.voltkit.text":
    "Lượn Tĩnh Điện tích điện cho Voltkit. Thương Tĩnh Điện ném ra lúc Tích Điện gây choáng thay vì tê liệt.",

  // Cindrake
  "skills.role.cindrake": "Dồn sát thương",
  "skills.bio.cindrake":
    "Chú kỳ nhông dung nham chắc nịch với chiếc mào lửa sống. Chồng bỏng liên tục và đánh đau nhất ở cự ly gần.",
  "skills.name.cinder-snap": "Vuốt Tàn Lửa",
  "skills.text.cinder-snap": "Một luồng lửa ngắn ngay trước mặt.",
  "skills.name.crest-flare": "Mào Lửa Bùng",
  "skills.text.crest-flare": "Một hình nón lửa ngắn trong nửa giây. Gây bỏng.",
  "skills.name.magma-leap": "Nhảy Dung Nham",
  "skills.text.magma-leap":
    "Nhảy về hướng ngắm, vượt qua đòn dưới đất, và phun trào chỗ đáp. Gây bỏng.",
  "skills.name.heat-cracks": "Nứt Nhiệt",
  "skills.text.heat-cracks":
    "Các vết nứt trên người bạn toác ra trong 2,5 giây, thiêu địch đứng gần.",
  "skills.name.sunfire-pillar": "Cột Lửa Mặt Trời",
  "skills.text.sunfire-pillar":
    "Một cột lửa bám theo hướng ngắm của bạn trong 3 giây. Gây bỏng.",
  "skills.combo.cindrake": "Cháy Xém",
  "skills.combo.cindrake.text":
    "Mào Lửa Bùng làm địch Cháy Xém. Nhảy Dung Nham đáp xuống mục tiêu Cháy Xém mạnh hơn 35% và bỏng lâu gấp đôi.",

  // Tidefin
  "skills.role.tidefin": "Sát thủ nhanh nhẹn",
  "skills.bio.tidefin":
    "Chàng kỳ giông axolotl đeo dải lụa sông. Tướng nhanh nhất: chọc, chuồn, hồi máu, rồi kết liễu.",
  "skills.name.tide-needle": "Kim Thủy Triều",
  "skills.text.tide-needle": "Một tia nước bay nhanh.",
  "skills.name.gill-siphon": "Mang Hút",
  "skills.text.gill-siphon":
    "Nối dây vào địch gần chỗ ngắm nhất trong 2 giây và hút máu: bạn hồi một nửa lượng sát thương gây ra.",
  "skills.name.river-dash": "Lướt Sông",
  "skills.text.river-dash":
    "Lướt theo hướng ngắm, xuyên thẳng qua địch. Xuyên qua một địch là hồi chiêu chỉ còn 3 giây.",
  "skills.name.tide-double": "Phân Thân Nước",
  "skills.text.tide-double":
    "Để lại một phân thân đỡ được một phát bắn, rồi bạn phóng đi nhanh hơn và hồi chút máu.",
  "skills.name.riptide-wave": "Sóng Dữ",
  "skills.text.riptide-wave":
    "Hai bức tường nước cuộn qua sân theo hướng ngắm, vượt cả tường, cuốn địch theo. Bị cuốn vào tường là choáng luôn.",
  "skills.combo.tidefin": "Ướt Sũng",
  "skills.combo.tidefin.text":
    "Lướt Sông làm địch nó xuyên qua Ướt Sũng. Sóng Dữ gây thêm 30% sát thương lên mục tiêu Ướt Sũng.",

  // Auralynx
  "skills.role.auralynx": "Chuyên phản đòn",
  "skills.bio.auralynx":
    "Chú linh miêu võ tăng với nắm đấm pha lê. Lì đòn, kiên nhẫn và cực gắt với ai ra đòn ẩu.",
  "skills.name.prism-jab": "Đấm Lăng Kính",
  "skills.text.prism-jab": "Một cú đấm năng lượng tầm gần.",
  "skills.name.prism-shot": "Bắn Lăng Kính",
  "skills.text.prism-shot": "Phóng một mảnh pha lê làm chậm.",
  "skills.name.shatter-paw": "Vuốt Vỡ Vụn",
  "skills.text.shatter-paw":
    "Một cú vả vuốt: đẩy lùi cực mạnh và choáng chốc lát.",
  "skills.name.facet-guard": "Khiên Mặt Ngọc",
  "skills.text.facet-guard":
    "Bật về hướng ngắm. Trong 1,6 giây, phát bắn chỉ gây một nửa sát thương và bị phản lại 35%; đòn cận chiến gây ít hơn 30%.",
  "skills.name.crystal-cage": "Lồng Pha Lê",
  "skills.text.crystal-cage":
    "Một vòng pha lê mọc lên quanh bạn trong 2,5 giây: không gì vượt qua được. Địch bên trong chịu sát thương và bị hút vào.",
  "skills.combo.auralynx": "Sẵn Đòn",
  "skills.combo.auralynx.text":
    "Đỡ một phát bắn bằng Khiên Mặt Ngọc để Vuốt Vỡ Vụn Sẵn Đòn: thêm 40% sát thương và choáng lâu hơn.",

  // Lumoth
  "skills.role.lumoth": "Đa năng",
  "skills.bio.lumoth":
    "Bé bướm đêm lông xù rắc bụi phát sáng. Tầm nào cũng ổn; bật Nhóm Lửa là trận nào cũng thành cuộc đua.",
  "skills.name.glint": "Lấp Lánh",
  "skills.text.glint": "Một tia sao phát sáng.",
  "skills.name.wing-dust": "Bụi Cánh",
  "skills.text.wing-dust": "Năm hạt bụi cánh bắn tỏa ra.",
  "skills.name.eyespot-flash": "Mắt Cánh Lóe",
  "skills.text.eyespot-flash":
    "Đánh địch đứng gần; đứa nào đang ngắm bạn thì bị choáng.",
  "skills.name.kindle": "Nhóm Lửa",
  "skills.text.kindle":
    "Trong 5 giây, gây thêm 25% sát thương và đánh nhanh hơn 30%.",
  "skills.name.radiant-flare": "Pháo Sáng Rực",
  "skills.text.radiant-flare":
    "Pháo sáng ở chỗ ngắm hút địch gần đó vào trong 2 giây, rồi nổ tung và gây choáng.",
  "skills.combo.lumoth": "Bừng Lửa",
  "skills.combo.lumoth.text":
    "Pháo Sáng Rực tung ra lúc Bừng Lửa hút vào và nổ rộng hơn 25%.",

  // Mystowl
  "skills.role.mystowl": "Đấu sĩ hạng nặng",
  "skills.bio.mystowl":
    "Bé cú ba mắt lơ lửng. Đánh chậm mà nặng; giữ khoảng trống bằng tia mắt thứ ba, cú suỵt câm lặng và áo choàng cánh.",
  "skills.name.mind-dart": "Phi Tiêu Tâm Trí",
  "skills.text.mind-dart": "Một tia tâm linh.",
  "skills.name.third-eye-ray": "Tia Mắt Thứ Ba",
  "skills.text.third-eye-ray":
    "Một tia sáng tức thì về hướng ngắm. Làm chậm. Tường chặn được.",
  "skills.name.hush": "Suỵt",
  "skills.text.hush":
    "Đẩy lùi địch quanh bạn và Câm Lặng chúng: không dùng chiêu được trong 1,2 giây.",
  "skills.name.wing-cloak": "Áo Choàng Cánh",
  "skills.text.wing-cloak": "Chặn 60% sát thương trong 3 giây.",
  "skills.name.mind-maze": "Mê Cung Tâm Trí",
  "skills.text.mind-maze":
    "Một mê cung ở chỗ ngắm: địch dính vào chịu sát thương và bị Rối Trí, đi ngược hết cả.",
  "skills.combo.mystowl": "Choáng Váng",
  "skills.combo.mystowl.text":
    "Suỵt làm địch Choáng Váng. Mê Cung Tâm Trí gây thêm 40% sát thương lên mục tiêu Choáng Váng.",

  // Terradon
  "skills.role.terradon": "Đỡ đòn",
  "skills.bio.terradon":
    "Cụ rùa tảng đá ngái ngủ điều khiển cả mặt đất: rụt mai bật tường, rung chuyển cả sân và thức dậy thành một ngọn núi biết đi.",
  "skills.name.boulder-swipe": "Quét Tảng Đá",
  "skills.text.boulder-swipe": "Một cú quét rộng phía trước.",
  "skills.name.shell-ricochet": "Mai Rùa Bật Tường",
  "skills.text.shell-ricochet":
    "Rụt mai phóng theo hướng ngắm, bật tối đa 2 bức tường và hất văng địch sang bên.",
  "skills.name.shell-up": "Rụt Mai",
  "skills.text.shell-up":
    "Rụt vào mai 1,5 giây (không đi được): chịu ít hơn 45% sát thương, dội lại 40% phát bắn và hồi máu, rồi bật ra, đẩy văng địch.",
  "skills.name.aftershock": "Dư Chấn",
  "skills.text.aftershock":
    "Mặt đất quanh bạn rung trong 3 giây: địch nào di chuyển bị đánh và làm chậm; lướt hay nhảy là choáng luôn.",
  "skills.name.mountain-wake": "Núi Thức Giấc",
  "skills.text.mountain-wake":
    "Hóa thành núi trong 4 giây: nhanh hơn 40%, to hơn và không thể cản. Địch bạn đi trúng bị hất văng.",
  "skills.combo.terradon": "Rung Lắc",
  "skills.combo.terradon.text":
    "Dư Chấn làm địch Rung Lắc. Mai Rùa Bật Tường đánh địch Rung Lắc mạnh hơn 30% và choáng nó 0,8 giây.",

  // Duskveil
  "skills.role.duskveil": "Tinh quái / khống chế vùng",
  "skills.bio.duskveil":
    "Đốm ma trùm mũ cầm lồng đèn. Treo lồng đèn ma ám để giữ đất, và từ trong bóng tối đánh lén bất cứ ai lửa ma soi sáng.",
  "skills.name.lantern-wisp": "Đóm Lồng Đèn",
  "skills.text.lantern-wisp": "Một tia ma quái.",
  "skills.name.shade-crawl": "Bóng Trườn",
  "skills.text.shade-crawl":
    "Cái bóng của bạn trói địch đầu tiên nó chạm tới: sát thương và Trói Chân ngắn (không đi, không lướt được).",
  "skills.name.ghostfire": "Lửa Ma",
  "skills.text.ghostfire":
    "Ba ngọn lửa ma thiêu đốt và soi sáng mục tiêu (Bị Soi).",
  "skills.name.haunted-lantern": "Lồng Đèn Ma Ám",
  "skills.text.haunted-lantern":
    "Treo lồng đèn ở chỗ ngắm: trong 4 giây nó bắn địch gần nhất trong vùng sáng.",
  "skills.name.wraith-hunt": "Oan Hồn Săn Mồi",
  "skills.text.wraith-hunt":
    "Một oan hồn săn địch gần nhất trong 3 giây, xuyên cả tường. Địch dưới 20% máu là bị hạ gục luôn.",
  "skills.combo.duskveil": "Bị Soi",
  "skills.combo.duskveil.text":
    "Lửa Ma soi sáng địch. Bóng Trườn gây thêm 25% sát thương lên mục tiêu Bị Soi và trói chân nó 0,9 giây.",

  // Coilemur
  "skills.role.coilemur": "Kéo bắt",
  "skills.bio.coilemur":
    "Chú vượn cáo đuôi khoang có cái đuôi sọc là nam châm điện sống. Giật kẻ chạy trốn về, rồi không buông nữa.",
  "skills.name.coil-swipe": "Quét Cuộn Điện",
  "skills.text.coil-swipe": "Một cú quét lách tách ngay trước mặt.",
  "skills.name.magnet-lash": "Roi Nam Châm",
  "skills.text.magnet-lash":
    "Quất đuôi về hướng ngắm: địch đầu tiên trúng đòn bị kéo về phía bạn.",
  "skills.name.static-clamp": "Kẹp Tĩnh Điện",
  "skills.text.static-clamp":
    "Kẹp một cục điện lên địch phía trước. Chốc lát sau nó nổ, gây tê liệt và phóng điện sang địch gần đó.",
  "skills.name.live-wire": "Dây Điện Sống",
  "skills.text.live-wire":
    "Chạy nhanh hơn 30% và nối dây vào địch gần chỗ ngắm nhất trong 2,5 giây. Nó chạy xa quá là dây giật về và làm nó tê liệt.",
  "skills.name.electromagnet": "Nam Châm Điện",
  "skills.text.electromagnet":
    "Trong 2 giây, kéo mọi địch quanh bạn lại gần và giật điện chúng.",
  "skills.combo.coilemur": "Nhiễm Từ",
  "skills.combo.coilemur.text":
    "Roi Nam Châm làm địch Nhiễm Từ. Kẹp Tĩnh Điện trên mục tiêu Nhiễm Từ nổ ngay, thêm 35% sát thương và gây choáng.",

  // Pyranda
  "skills.role.pyranda": "Pháo binh",
  "skills.bio.pyranda":
    "Bé gấu trúc đỏ nhút nhát, “cáo lửa” với ngọn lửa ở chóp đuôi. Ném hạt dẻ cháy từ hàng sau và cuộn tròn trong đuôi khi bị tóm.",
  "skills.name.ember-lob": "Ném Tàn Lửa",
  "skills.text.ember-lob":
    "Một tàn lửa bay xa. Đẩy lùi địch trúng đòn ở cự ly gần.",
  "skills.name.chestnut-mortar": "Pháo Hạt Dẻ",
  "skills.text.chestnut-mortar":
    "Ném hạt dẻ cháy qua tường tới chỗ ngắm. Gây bỏng.",
  "skills.name.hot-coals": "Than Hồng",
  "skills.text.hot-coals":
    "Rải than hồng trong 4 giây, ai đứng lên cũng bị bỏng.",
  "skills.name.ember-curtain": "Màn Tàn Lửa",
  "skills.text.ember-curtain":
    "Một bức màn tàn lửa chắn ngang chỗ ngắm trong 3 giây: đốt cháy đạn của địch, thiêu và đẩy lùi địch đứng trên nó.",
  "skills.name.chestnut-storm": "Bão Hạt Dẻ",
  "skills.text.chestnut-storm":
    "Năm vụ nổ hạt dẻ lan dần theo hướng ngắm, qua cả tường: sát thương, bỏng và một cú đẩy.",
  "skills.combo.pyranda": "Nướng Giòn",
  "skills.combo.pyranda.text":
    "Than Hồng nướng giòn địch. Pháo Hạt Dẻ gây thêm 30% sát thương lên mục tiêu Nướng Giòn.",

  // Glacelle
  "skills.role.glacelle": "Khống chế băng",
  "skills.bio.glacelle":
    "Bé thiên thần biển lơ lửng đến từ thềm băng. Làm chậm, rồi đóng băng bạn cứng ngắc; tướng duy nhất có Đóng Băng thật sự.",
  "skills.name.rime-shard": "Mảnh Sương Giá",
  "skills.text.rime-shard": "Một mảnh băng nhỏ.",
  "skills.name.black-ice": "Băng Đen",
  "skills.text.black-ice":
    "Băng đen ở chỗ ngắm trong 2 giây: địch đứng trên trượt lung tung và chịu sát thương.",
  "skills.name.frost-bloom": "Hoa Băng",
  "skills.text.frost-bloom":
    "Hoa băng nở ở chỗ ngắm và, sau một chốc, đóng băng mọi người bên trong.",
  "skills.name.frost-breath": "Hơi Thở Băng",
  "skills.text.frost-breath":
    "Một hình nón băng giá trong 1 giây, làm chậm. Bốn hơi liên tiếp là địch đóng băng cứng ngắc.",
  "skills.name.whiteout": "Bão Tuyết Trắng",
  "skills.text.whiteout":
    "Một cơn bão tuyết ở chỗ ngắm trong 2,6 giây: đợt gió đầu đóng băng, các đợt sau buốt rát.",
  "skills.combo.glacelle": "Lạnh Cóng",
  "skills.combo.glacelle.text":
    "Băng Đen làm địch Lạnh Cóng. Hoa Băng đánh mục tiêu Lạnh Cóng mạnh hơn 30% và đóng băng lâu hơn.",

  // Halcyra
  "skills.role.halcyra": "Xạ thủ",
  "skills.bio.halcyra":
    "Chim bói cá dồn hào quang qua chiếc mỏ pha lê. Tầm bắn xa nhất đấu trường, và thân hình mỏng manh nhất.",
  "skills.name.aura-quill": "Lông Vũ Hào Quang",
  "skills.text.aura-quill":
    "Một lông vũ bay nhanh, tầm xa: càng bay xa càng thêm sát thương, tối đa 50%.",
  "skills.name.pinning-quill": "Lông Vũ Ghim",
  "skills.text.pinning-quill":
    "Một lông vũ nặng xích mục tiêu trong 1,4 giây: nó không đi xa được khỏi chỗ trúng đòn.",
  "skills.name.focus-shot": "Phát Bắn Tập Trung",
  "skills.text.focus-shot":
    "Ngắm một chút, rồi bắn một tia tức thì xuyên sân: càng xa càng nhiều sát thương. Tường chặn được.",
  "skills.name.halcyon-rewind": "Tua Ngược",
  "skills.text.halcyon-rewind":
    "Lao về chỗ bạn đứng 2 giây trước và lấy lại một phần máu đã mất từ lúc đó.",
  "skills.name.skyline-lance": "Thương Chân Trời",
  "skills.text.skyline-lance":
    "Sau một lúc gồng lâu, một ngọn thương hào quang phóng xuyên cả sân. Tường và phân thân chặn được.",
  "skills.combo.halcyra": "Bị Ghim",
  "skills.combo.halcyra.text":
    "Lông Vũ Ghim xích mục tiêu lại. Phát Bắn Tập Trung gây thêm 35% sát thương lên mục tiêu Bị Ghim.",

  // Sunbara
  "skills.role.sunbara": "Hỗ trợ",
  "skills.bio.sunbara":
    "Bé capybara tắm nắng với quả yuzu phát sáng trên đầu. Bạn của mọi người; hồi máu đồng đội từ xa.",
  "skills.name.sunseed": "Hạt Nắng",
  "skills.text.sunseed": "Một hạt ánh sáng ấm áp.",
  "skills.name.yuzu-toss": "Ném Yuzu",
  "skills.text.yuzu-toss":
    "Một quả yuzu nổ tung: bạn hồi một phần năm lượng sát thương nó gây ra.",
  "skills.name.warm-spring": "Suối Ấm",
  "skills.text.warm-spring":
    "Mở một suối ấm ở chỗ ngắm trong 3,5 giây: hồi máu đồng đội bên trong, và bạn được một nửa.",
  "skills.name.daybreak": "Bình Minh",
  "skills.text.daybreak": "Một tia sáng lóe quanh bạn, gây choáng chốc lát.",
  "skills.name.sunlink": "Dây Nắng",
  "skills.text.sunlink":
    "Nối ánh nắng với đồng đội gần chỗ ngắm nhất, hồi máu cho họ trong 4 giây. Không có đồng đội trong tầm thì bạn tự hồi (ít hơn).",
  "skills.combo.sunbara": "Thơm Yuzu",
  "skills.combo.sunbara.text":
    "Ném Yuzu làm địch Thơm Yuzu. Bình Minh làm choáng mục tiêu Thơm Yuzu lâu gần gấp đôi.",

  // Astrabun
  "skills.role.astrabun": "Đấu sĩ dịch chuyển",
  "skills.bio.astrabun":
    "Thỏ ngọc với cây búa giã mochi. Nhảy xuyên không gian để đáp ngay trên đầu bạn.",
  "skills.name.mallet-bop": "Búa Cốc",
  "skills.text.mallet-bop": "Một cú cốc bằng búa giã mochi.",
  "skills.name.moon-hop": "Nhảy Trăng",
  "skills.text.moon-hop":
    "Dịch chuyển về hướng ngắm (không xuyên tường), nổ nhẹ chỗ đáp.",
  "skills.name.mochi-pound": "Giã Mochi",
  "skills.text.mochi-pound":
    "Ba cú giã: dùng lại trong 1,4 giây để ra cú tiếp. Cú thứ ba gây choáng và đẩy lùi.",
  "skills.name.sticky-mochi": "Mochi Dính",
  "skills.text.sticky-mochi":
    "Mochi dính dính: địch đầu tiên trúng đòn bị Dính Đất 0,9 giây (không lướt, không nhảy).",
  "skills.name.full-moon": "Trăng Tròn",
  "skills.text.full-moon":
    "Bay lên, rồi đập xuống chỗ ngắm bằng một sóng xung kích cực to.",
  "skills.combo.astrabun": "Ánh Trăng",
  "skills.combo.astrabun.text":
    "Cú Giã Mochi đầu tiên trong vòng 2 giây sau Nhảy Trăng gây thêm 35% sát thương.",

  // Wombolder
  "skills.role.wombolder": "Lao húc",
  "skills.bio.wombolder":
    "Chú gấu túi mũi trần có cái mông như tảng đá. Ủi thẳng vào, đỡ đòn bằng mông, và đào hoài không nghỉ.",
  "skills.name.rump-bump": "Huých Mông",
  "skills.text.rump-bump": "Một cú huých mông rộng.",
  "skills.name.burrow-rush": "Lao Đào Hang",
  "skills.text.burrow-rush":
    "Lao về hướng ngắm: địch đầu tiên trúng đòn bị đẩy lùi và choáng, đập vào tường còn đau hơn.",
  "skills.name.bush-boomerang": "Boomerang Bụi Cây",
  "skills.text.bush-boomerang":
    "Một chiếc boomerang đánh địch lúc bay đi và đánh lần nữa lúc bay về.",
  "skills.name.grudge-thump": "Dậm Hằn Học",
  "skills.text.grudge-thump":
    "Khiêu khích địch quanh bạn trong 1,1 giây: chúng phải đi về phía bạn. Bạn Trụ Vững: không bị đẩy lùi hay kéo.",
  "skills.name.landslide": "Lở Đất",
  "skills.text.landslide":
    "Một cú lao dài không thể cản, phun trào khi va chạm. Đập vào tường càng thêm sát thương.",
  "skills.combo.wombolder": "Bị Ném",
  "skills.combo.wombolder.text":
    "Boomerang Bụi Cây ném trúng địch. Lao Đào Hang đánh mục tiêu Bị Ném mạnh hơn 30% và choáng lâu hơn.",

  // Shadopus
  "skills.role.shadopus": "Sát thủ tàng hình",
  "skills.bio.shadopus":
    "Bạch tuộc nửa đêm biến mất trong mực của chính mình. Mỏng manh, nhanh nhảu, và biến mất trước khi bạn kịp quay lại.",
  "skills.name.tentacle-lash": "Quất Xúc Tu",
  "skills.text.tentacle-lash": "Một cú quất xúc tu thật nhanh.",
  "skills.name.ink-jet": "Phun Mực",
  "skills.text.ink-jet":
    "Mực vào mắt: Mù 0,7 giây, đòn đánh thường của chúng trượt hết.",
  "skills.name.ink-strike": "Đòn Mực",
  "skills.text.ink-strike": "Một cú đánh tám tay sắc lẹm ngay trước mặt.",
  "skills.name.ink-cloud": "Mây Mực",
  "skills.text.ink-cloud":
    "Tàng hình 2,5 giây kèm một cú tăng tốc. Dùng chiêu hay bị đánh là lộ; đòn đầu tiên sau đó gây thêm 30% sát thương.",
  "skills.name.kraken-grasp": "Kraken Tóm",
  "skills.text.kraken-grasp":
    "Tóm địch phía trước và quăng nó về hướng ngắm. Đập vào tường càng thêm sát thương; địch ở chỗ nó rơi chịu một nửa.",
  "skills.combo.shadopus": "Dính Mực",
  "skills.combo.shadopus.text":
    "Phun Mực làm địch dính mực (và mù). Đòn Mực gây thêm 40% sát thương lên mục tiêu Dính Mực.",

  // Pangrove
  "skills.role.pangrove": "Thợ đào bọc giáp",
  "skills.bio.pangrove":
    "Chú tê tê có vảy là lá sống. Ba tấm giáp đỡ đòn; nó phóng lưỡi móc tới, đào hầm dưới sân để trồi lên ngay dưới chân bạn, bắn vảy thành lưỡi dao, và quất chúng thành cơn bão.",
  "skills.name.scale-swipe": "Quét Vảy",
  "skills.text.scale-swipe": "Một cú quét vảy lá ngay trước mặt.",
  "skills.name.tongue-grapple": "Lưỡi Móc",
  "skills.text.tongue-grapple":
    "Một chiếc lưỡi dính: địch đầu tiên trúng đòn bị làm chậm và bạn vút tới nó. Trúng tường thì bạn vút tới tường.",
  "skills.name.scale-shrapnel": "Vảy Bắn Tung",
  "skills.text.scale-shrapnel":
    "Bắn hai tấm giáp thành một rẻ quạt lưỡi dao: càng nhiều giáp càng nhiều lưỡi. Giáp mọc lại sau.",
  "skills.name.tunnel": "Đào Hầm",
  "skills.text.tunnel":
    "Chui xuống đất tối đa 1 giây (dùng lại để trồi lên): không gì đánh trúng bạn. Trồi lên hất văng địch gần đó và mọc lại một tấm giáp.",
  "skills.name.leaf-storm": "Bão Lá",
  "skills.text.leaf-storm":
    "Ba lưỡi lá xoay quanh bạn trong 2,5 giây, làm chậm và đẩy địch, rồi nổ tung. Không gì đẩy lùi được bạn.",
  "skills.combo.pangrove": "Bám Dính",
  "skills.combo.pangrove.text":
    "Lưỡi Móc giúp Pangrove bám dính. Vảy Bắn Tung trong vòng 2,5 giây gây thêm 35% sát thương.",

  // Mossloth
  "skills.role.mossloth": "Thợ vườn thời gian",
  "skills.bio.mossloth":
    "Bé lười ba ngón cõng cả vườn rêu trên lưng. Đứng yên là rêu mọc; nó trồng hạt biết lớn, làm chậm cả thời gian, và lười biếng đổi chỗ.",
  "skills.name.seed-spit": "Nhổ Hạt",
  "skills.text.seed-spit": "Nhổ một hạt cứng.",
  "skills.name.seedling": "Mầm Cây",
  "skills.text.seedling":
    "Trồng một hạt ở chỗ ngắm (tối đa 3). Địch đầu tiên giẫm lên bị đánh và Trói Chân, mầm càng lớn càng đau.",
  "skills.name.sloth-time": "Giờ Lười",
  "skills.text.sloth-time":
    "Một bong bóng ở chỗ ngắm trong 3 giây: địch và đạn của chúng bên trong chỉ còn một phần ba tốc độ.",
  "skills.name.lazy-swap": "Đổi Chỗ Lười",
  "skills.text.lazy-swap":
    "Đổi chỗ với địch hoặc mầm cây của bạn gần chỗ ngắm nhất. Địch bị đổi chỗ thì bị làm chậm.",
  "skills.name.overgrowth": "Mọc Um Tùm",
  "skills.text.overgrowth":
    "Một khu vườn hoang ở chỗ ngắm trong 2,5 giây làm chậm địch đứng trên, và trói chân đứa nào còn đứng đó lúc kết thúc. Mầm cây của bạn nở hoa.",
  "skills.combo.mossloth": "Khóa Thời Gian",
  "skills.combo.mossloth.text":
    "Mầm cây bị kích nổ bởi địch đang dính hiệu ứng xấu (trong Giờ Lười, bị làm chậm do đổi chỗ, bị trói chân) gây thêm 40% sát thương.",

  // Passives
  "skills.passive.plates": "Giáp Lá",
  "skills.passive.plates.text":
    "Ba tấm giáp lá trên lưng. Đòn từ 10 sát thương trở lên làm vỡ một tấm, và chỉ 40% lọt qua. Sau 2,5 giây không bị đánh, giáp mọc lại, cứ 2 giây một tấm. Vảy Bắn Tung tiêu giáp; trồi lên từ Đào Hầm mọc lại một tấm.",
  "skills.passive.moss": "Rêu",
  "skills.passive.moss.text":
    "Đứng yên là rêu mọc: cứ 0,5 giây một lớp, tối đa 5. Mỗi lớp giảm 5% sát thương phải chịu và hồi 0,6 máu mỗi giây; di chuyển là rụng. Mọc Um Tùm làm rêu mọc đầy.",
  // PvP rites: name, then what it changes.
  "skills.rite.voltkit-quick-lance": "Thương Nhanh",
  "skills.rite.voltkit-quick-lance.text":
    "Hồi chiêu Thương Tĩnh Điện 8s → 6,5s.",
  "skills.rite.voltkit-tall-rod": "Cột Cao",
  "skills.rite.voltkit-tall-rod.text": "Cột Thu Lôi đứng 4s thay vì 3s.",
  "skills.rite.voltkit-long-glide": "Lượn Lâu",
  "skills.rite.voltkit-long-glide.text":
    "Lượn Tĩnh Điện kéo dài 2s thay vì 1,4s.",
  "skills.rite.voltkit-hot-darts": "Phi Tiêu Nóng",
  "skills.rite.voltkit-hot-darts.text":
    "Phi Tiêu Điện gây 7 sát thương thay vì 6.",
  "skills.rite.voltkit-tailwind": "Gió Xuôi",
  "skills.rite.voltkit-tailwind.text": "Hồi chiêu Lượn Tĩnh Điện 12s → 8s.",
  "skills.rite.voltkit-high-voltage": "Cao Thế",
  "skills.rite.voltkit-high-voltage.text":
    "Đường nối của Cột Thu Lôi gây 11 sát thương thay vì 10.",
  "skills.rite.cindrake-long-breath": "Hơi Dài",
  "skills.rite.cindrake-long-breath.text":
    "Mào Lửa Bùng kéo dài 0,7s thay vì 0,5s.",
  "skills.rite.cindrake-wide-eruption": "Phun Trào Rộng",
  "skills.rite.cindrake-wide-eruption.text":
    "Vụ phun trào của Nhảy Dung Nham rộng hơn 30%.",
  "skills.rite.cindrake-deep-cracks": "Nứt Sâu",
  "skills.rite.cindrake-deep-cracks.text":
    "Nứt Nhiệt kéo dài 3,5s thay vì 2,5s.",
  "skills.rite.cindrake-searing-snap": "Vuốt Cháy Bỏng",
  "skills.rite.cindrake-searing-snap.text":
    "Vuốt Tàn Lửa gây 18 sát thương thay vì 14.",
  "skills.rite.cindrake-solar-pillar": "Cột Mặt Trời",
  "skills.rite.cindrake-solar-pillar.text":
    "Cột Lửa Mặt Trời phun trào ngay lập tức và rộng hơn 25%.",
  "skills.rite.cindrake-burning-cracks": "Nứt Bốc Cháy",
  "skills.rite.cindrake-burning-cracks.text": "Nứt Nhiệt làm địch bốc cháy.",
  "skills.rite.tidefin-deep-siphon": "Hút Sâu",
  "skills.rite.tidefin-deep-siphon.text": "Mang Hút kéo dài 3s thay vì 2,1s.",
  "skills.rite.tidefin-long-dash": "Lướt Xa",
  "skills.rite.tidefin-long-dash.text": "Lướt Sông đi xa hơn 25%.",
  "skills.rite.tidefin-slipstream": "Xuôi Dòng",
  "skills.rite.tidefin-slipstream.text":
    "Cú tăng tốc của Phân Thân Nước kéo dài 3s thay vì 2s.",
  "skills.rite.tidefin-long-needle": "Kim Dài",
  "skills.rite.tidefin-long-needle.text": "Kim Thủy Triều bay xa hơn 25%.",
  "skills.rite.tidefin-whitewater": "Nước Xiết",
  "skills.rite.tidefin-whitewater.text":
    "Lướt Sông hất văng địch nó xuyên qua (đẩy lùi cực mạnh) và gây 26 sát thương thay vì 20.",
  "skills.rite.tidefin-thirsty-gills": "Mang Khát",
  "skills.rite.tidefin-thirsty-gills.text":
    "Mang Hút hút lại toàn bộ sát thương nó gây ra thay vì một nửa.",
  "skills.rite.auralynx-swift-prism": "Lăng Kính Nhanh",
  "skills.rite.auralynx-swift-prism.text": "Bắn Lăng Kính bay nhanh hơn 35%.",
  "skills.rite.auralynx-long-paw": "Vuốt Dài",
  "skills.rite.auralynx-long-paw.text": "Vuốt Vỡ Vụn vươn xa hơn 20%.",
  "skills.rite.auralynx-steady-guard": "Khiên Vững",
  "skills.rite.auralynx-steady-guard.text":
    "Khiên Mặt Ngọc kéo dài 2,2s thay vì 1,6s.",
  "skills.rite.auralynx-hard-jab": "Đấm Cứng",
  "skills.rite.auralynx-hard-jab.text":
    "Đấm Lăng Kính gây 14 sát thương thay vì 12.",
  "skills.rite.auralynx-prism-burst": "Lăng Kính Nổ",
  "skills.rite.auralynx-prism-burst.text":
    "Bắn Lăng Kính nổ khi chạm, trúng mọi người xung quanh.",
  "skills.rite.auralynx-long-cage": "Lồng Bền",
  "skills.rite.auralynx-long-cage.text":
    "Lồng Pha Lê đứng 4s thay vì 2,5s và gây 28 sát thương thay vì 20.",
  "skills.rite.lumoth-dust-storm": "Bão Bụi",
  "skills.rite.lumoth-dust-storm.text":
    "Bụi Cánh bắn 7 hạt, mỗi hạt 7 sát thương, thay vì 5 hạt 8 sát thương.",
  "skills.rite.lumoth-wide-wings": "Cánh Rộng",
  "skills.rite.lumoth-wide-wings.text": "Mắt Cánh Lóe tỏa xa hơn 20%.",
  "skills.rite.lumoth-long-kindle": "Lửa Lâu",
  "skills.rite.lumoth-long-kindle.text": "Nhóm Lửa kéo dài 6,5s thay vì 5s.",
  "skills.rite.lumoth-bright-glint": "Lấp Lánh Rực",
  "skills.rite.lumoth-bright-glint.text":
    "Lấp Lánh gây 7 sát thương thay vì 6.",
  "skills.rite.lumoth-quick-flare": "Pháo Sáng Nhanh",
  "skills.rite.lumoth-quick-flare.text":
    "Pháo Sáng Rực gồng trong 0,15s thay vì 0,35s.",
  "skills.rite.lumoth-dazzle": "Lóa Mắt",
  "skills.rite.lumoth-dazzle.text":
    "Mắt Cánh Lóe gây choáng 0,9s thay vì 0,5s.",
  "skills.rite.mystowl-far-sight": "Nhìn Xa",
  "skills.rite.mystowl-far-sight.text": "Tia Mắt Thứ Ba bắn xa hơn 20%.",
  "skills.rite.mystowl-deep-hush": "Suỵt Vang",
  "skills.rite.mystowl-deep-hush.text": "Suỵt rộng hơn 20%.",
  "skills.rite.mystowl-long-cloak": "Áo Choàng Dài",
  "skills.rite.mystowl-long-cloak.text":
    "Áo Choàng Cánh kéo dài 4s thay vì 3s.",
  "skills.rite.mystowl-heavy-dart": "Phi Tiêu Nặng",
  "skills.rite.mystowl-heavy-dart.text":
    "Phi Tiêu Tâm Trí gây 10 sát thương thay vì 8.",
  "skills.rite.mystowl-mind-lock": "Khóa Tâm Trí",
  "skills.rite.mystowl-mind-lock.text":
    "Tia Mắt Thứ Ba gây choáng 0,5s thay vì làm chậm.",
  "skills.rite.mystowl-deep-maze": "Mê Cung Sâu",
  "skills.rite.mystowl-deep-maze.text": "Mê Cung Tâm Trí rộng hơn 35%.",
  "skills.rite.terradon-long-roll": "Lăn Xa",
  "skills.rite.terradon-long-roll.text":
    "Mai Rùa Bật Tường lăn 19 m thay vì 15 m.",
  "skills.rite.terradon-thick-moss": "Rêu Dày",
  "skills.rite.terradon-thick-moss.text": "Rụt Mai hồi 27 máu thay vì 21.",
  "skills.rite.terradon-wide-quake": "Động Đất Rộng",
  "skills.rite.terradon-wide-quake.text": "Dư Chấn lan xa hơn 20%.",
  "skills.rite.terradon-heavy-swipe": "Quét Nặng",
  "skills.rite.terradon-heavy-swipe.text":
    "Quét Tảng Đá gây 18 sát thương thay vì 15.",
  "skills.rite.terradon-old-mountain": "Núi Già",
  "skills.rite.terradon-old-mountain.text":
    "Núi Thức Giấc kéo dài 5,5s thay vì 4s.",
  "skills.rite.terradon-deep-fault": "Đứt Gãy Sâu",
  "skills.rite.terradon-deep-fault.text":
    "Dư Chấn gây 8 sát thương thay vì 6 lên địch đang di chuyển.",
  "skills.rite.duskveil-deep-crawl": "Bò Sâu",
  "skills.rite.duskveil-deep-crawl.text":
    "Bóng Trườn trói chân 0,7 giây thay vì 0,4.",
  "skills.rite.duskveil-five-flames": "Năm Ngọn Lửa",
  "skills.rite.duskveil-five-flames.text": "Lửa Ma ném 5 ngọn lửa thay vì 3.",
  "skills.rite.duskveil-long-watch": "Canh Lâu",
  "skills.rite.duskveil-long-watch.text":
    "Lồng Đèn Ma Ám kéo dài 5,5s thay vì 4s.",
  "skills.rite.duskveil-bright-wisp": "Đóm Sáng",
  "skills.rite.duskveil-bright-wisp.text":
    "Đóm Lồng Đèn gây 11 sát thương thay vì 9.",
  "skills.rite.duskveil-bright-lantern": "Đèn Sáng",
  "skills.rite.duskveil-bright-lantern.text":
    "Lồng Đèn Ma Ám bắn nhanh gấp đôi.",
  "skills.rite.duskveil-long-hunt": "Săn Lâu",
  "skills.rite.duskveil-long-hunt.text":
    "Oan hồn săn trong 4,5 giây thay vì 3.",
  "skills.rite.coilemur-long-lash": "Roi Dài",
  "skills.rite.coilemur-long-lash.text": "Roi Nam Châm vươn xa hơn 20%.",
  "skills.rite.coilemur-tight-clamp": "Kẹp Chặt",
  "skills.rite.coilemur-tight-clamp.text":
    "Kẹp Tĩnh Điện gây 32 sát thương thay vì 28.",
  "skills.rite.coilemur-long-wire": "Dây Dài",
  "skills.rite.coilemur-long-wire.text": "Dây Điện Sống giữ 3,5s thay vì 2,5s.",
  "skills.rite.coilemur-hot-coil": "Cuộn Nóng",
  "skills.rite.coilemur-hot-coil.text":
    "Quét Cuộn Điện gây 14 sát thương thay vì 12.",
  "skills.rite.coilemur-quick-lash": "Roi Nhanh",
  "skills.rite.coilemur-quick-lash.text": "Hồi chiêu Roi Nam Châm 11s → 9s.",
  "skills.rite.coilemur-superconductor": "Siêu Dẫn",
  "skills.rite.coilemur-superconductor.text":
    "Nam Châm Điện rộng hơn 25% và kéo mạnh hơn.",
  "skills.rite.pyranda-big-chestnut": "Hạt Dẻ Bự",
  "skills.rite.pyranda-big-chestnut.text":
    "Vụ nổ của Pháo Hạt Dẻ rộng hơn 25%.",
  "skills.rite.pyranda-slow-burn": "Cháy Âm Ỉ",
  "skills.rite.pyranda-slow-burn.text": "Than Hồng kéo dài 5,5s thay vì 4s.",
  "skills.rite.pyranda-long-curtain": "Màn Dài",
  "skills.rite.pyranda-long-curtain.text": "Màn Tàn Lửa đứng 4,5s thay vì 3s.",
  "skills.rite.pyranda-hot-lob": "Ném Nóng",
  "skills.rite.pyranda-hot-lob.text":
    "Ném Tàn Lửa gây 12 sát thương thay vì 10.",
  "skills.rite.pyranda-rapid-fire": "Bắn Liên Thanh",
  "skills.rite.pyranda-rapid-fire.text": "Hồi chiêu Pháo Hạt Dẻ 8s → 5,5s.",
  "skills.rite.pyranda-harvest-storm": "Bão Mùa Gặt",
  "skills.rite.pyranda-harvest-storm.text":
    "Các vụ nổ của Bão Hạt Dẻ rộng hơn 30%.",
  "skills.rite.glacelle-wide-ice": "Băng Rộng",
  "skills.rite.glacelle-wide-ice.text": "Băng Đen rộng hơn 25%.",
  "skills.rite.glacelle-wide-bloom": "Hoa Nở Rộng",
  "skills.rite.glacelle-wide-bloom.text": "Hoa Băng rộng hơn 20%.",
  "skills.rite.glacelle-long-breath": "Hơi Thở Dài",
  "skills.rite.glacelle-long-breath.text":
    "Hơi Thở Băng kéo dài 1,4s thay vì 1s.",
  "skills.rite.glacelle-sharp-rime": "Sương Sắc",
  "skills.rite.glacelle-sharp-rime.text":
    "Mảnh Sương Giá gây 9 sát thương thay vì 8.",
  "skills.rite.glacelle-glacier": "Sông Băng",
  "skills.rite.glacelle-glacier.text": "Băng Đen kéo dài 3,5s thay vì 2s.",
  "skills.rite.glacelle-permafrost": "Băng Vĩnh Cửu",
  "skills.rite.glacelle-permafrost.text":
    "Bão Tuyết Trắng kéo dài 3,6s và rộng hơn 15%.",
  "skills.rite.halcyra-heavy-quill": "Lông Vũ Nặng",
  "skills.rite.halcyra-heavy-quill.text":
    "Lông Vũ Ghim ghim 2,2s thay vì 1,4s.",
  "skills.rite.halcyra-steady-aim": "Ngắm Vững",
  "skills.rite.halcyra-steady-aim.text":
    "Phát Bắn Tập Trung gồng trong 0,25s thay vì 0,4s.",
  "skills.rite.halcyra-quick-rewind": "Tua Nhanh",
  "skills.rite.halcyra-quick-rewind.text": "Hồi chiêu Tua Ngược 17s → 12s.",
  "skills.rite.halcyra-keen-quill": "Lông Vũ Bén",
  "skills.rite.halcyra-keen-quill.text":
    "Lông Vũ Hào Quang gây 9 sát thương thay vì 8.",
  "skills.rite.halcyra-rapid-focus": "Tập Trung Nhanh",
  "skills.rite.halcyra-rapid-focus.text":
    "Hồi chiêu Phát Bắn Tập Trung 12s → 8s.",
  "skills.rite.halcyra-stunning-lance": "Thương Choáng",
  "skills.rite.halcyra-stunning-lance.text":
    "Thương Chân Trời còn gây choáng 0,6s.",
  "skills.rite.sunbara-deep-spring": "Suối Sâu",
  "skills.rite.sunbara-deep-spring.text": "Suối Ấm rộng hơn 25%.",
  "skills.rite.sunbara-big-yuzu": "Yuzu Bự",
  "skills.rite.sunbara-big-yuzu.text": "Vụ nổ của Ném Yuzu rộng hơn 30%.",
  "skills.rite.sunbara-wide-dawn": "Bình Minh Rộng",
  "skills.rite.sunbara-wide-dawn.text": "Bình Minh rộng hơn 20%.",
  "skills.rite.sunbara-bright-seed": "Hạt Sáng",
  "skills.rite.sunbara-bright-seed.text":
    "Hạt Nắng gây 8 sát thương thay vì 7.",
  "skills.rite.sunbara-hot-spring": "Suối Nóng",
  "skills.rite.sunbara-hot-spring.text":
    "Suối Ấm hồi cho đồng đội 7 máu mỗi nhịp thay vì 5.",
  "skills.rite.sunbara-long-summer": "Hè Dài",
  "skills.rite.sunbara-long-summer.text": "Dây Nắng kéo dài 5,5s thay vì 4s.",
  "skills.rite.astrabun-far-hop": "Nhảy Xa",
  "skills.rite.astrabun-far-hop.text": "Nhảy Trăng với tới 7,6 m thay vì 6 m.",
  "skills.rite.astrabun-sticky-mochi": "Mochi Dẻo Quẹo",
  "skills.rite.astrabun-sticky-mochi.text":
    "Giã Mochi gây choáng 0,7s thay vì 0,45s.",
  "skills.rite.astrabun-gooey-mochi": "Mochi Chảy Nhão",
  "skills.rite.astrabun-gooey-mochi.text":
    "Mochi Dính làm Dính Đất 1,5 giây thay vì 0,9.",
  "skills.rite.astrabun-big-bop": "Cốc Mạnh",
  "skills.rite.astrabun-big-bop.text": "Búa Cốc gây 16 sát thương thay vì 14.",
  "skills.rite.astrabun-double-hop": "Nhảy Đôi",
  "skills.rite.astrabun-double-hop.text": "Hồi chiêu Nhảy Trăng 7s → 5s.",
  "skills.rite.astrabun-harvest-moon": "Trăng Rằm",
  "skills.rite.astrabun-harvest-moon.text":
    "Trăng Tròn đáp xuống ngay lập tức và rộng hơn 20%.",
  "skills.rite.wombolder-long-burrow": "Đào Xa",
  "skills.rite.wombolder-long-burrow.text": "Lao Đào Hang đi xa hơn 20%.",
  "skills.rite.wombolder-heavy-boomerang": "Boomerang Nặng",
  "skills.rite.wombolder-heavy-boomerang.text":
    "Boomerang Bụi Cây gây 14 sát thương mỗi lượt thay vì 11.",
  "skills.rite.wombolder-long-grudge": "Thù Dai",
  "skills.rite.wombolder-long-grudge.text":
    "Dậm Hằn Học khiêu khích 1,6s thay vì 1,1s.",
  "skills.rite.wombolder-big-bump": "Huých Mạnh",
  "skills.rite.wombolder-big-bump.text":
    "Huých Mông gây 18 sát thương thay vì 16.",
  "skills.rite.wombolder-quick-burrow": "Đào Nhanh",
  "skills.rite.wombolder-quick-burrow.text":
    "Hồi chiêu Lao Đào Hang 9s → 6,5s.",
  "skills.rite.wombolder-avalanche": "Lở Đá",
  "skills.rite.wombolder-avalanche.text":
    "Vụ phun trào của Lở Đất rộng hơn 35%.",
  "skills.rite.shadopus-thick-ink": "Mực Đặc",
  "skills.rite.shadopus-thick-ink.text": "Phun Mực làm mù 1,1s thay vì 0,7s.",
  "skills.rite.shadopus-sharp-ink": "Mực Sắc",
  "skills.rite.shadopus-sharp-ink.text":
    "Đòn Mực gây 28 sát thương thay vì 24.",
  "skills.rite.shadopus-deep-ink": "Mực Sâu",
  "skills.rite.shadopus-deep-ink.text":
    "Tàng hình của Mây Mực kéo dài 3,5s thay vì 2,5s.",
  "skills.rite.shadopus-long-arms": "Tay Dài",
  "skills.rite.shadopus-long-arms.text": "Quất Xúc Tu vươn xa hơn 20%.",
  "skills.rite.shadopus-vanishing-act": "Ảo Thuật Biến Mất",
  "skills.rite.shadopus-vanishing-act.text": "Hồi chiêu Mây Mực 15s → 10s.",
  "skills.rite.shadopus-leviathan": "Thủy Quái",
  "skills.rite.shadopus-leviathan.text": "Kraken Tóm vươn xa hơn 25%.",
  "skills.rite.pangrove-long-tongue": "Lưỡi Dài",
  "skills.rite.pangrove-long-tongue.text": "Lưỡi Móc vươn xa hơn 25%.",
  "skills.rite.pangrove-sharp-plates": "Giáp Sắc",
  "skills.rite.pangrove-sharp-plates.text":
    "Lưỡi dao của Vảy Bắn Tung gây 7 sát thương thay vì 6.",
  "skills.rite.pangrove-deep-tunnel": "Hầm Sâu",
  "skills.rite.pangrove-deep-tunnel.text":
    "Đào Hầm kéo dài tối đa 1,4s thay vì 1s.",
  "skills.rite.pangrove-sharp-scales": "Vảy Sắc",
  "skills.rite.pangrove-sharp-scales.text":
    "Quét Vảy gây 17 sát thương thay vì 15.",
  "skills.rite.pangrove-upheaval": "Trồi Mạnh",
  "skills.rite.pangrove-upheaval.text":
    "Trồi lên từ Đào Hầm với tới 3 m thay vì 2,2 m.",
  "skills.rite.pangrove-gale-force": "Gió Giật",
  "skills.rite.pangrove-gale-force.text": "Bão Lá xoay 4 lưỡi thay vì 3.",
  "skills.rite.mossloth-thicket": "Bụi Rậm",
  "skills.rite.mossloth-thicket.text": "Tối đa 4 mầm cây cùng lúc thay vì 3.",
  "skills.rite.mossloth-wide-bubble": "Bong Bóng Rộng",
  "skills.rite.mossloth-wide-bubble.text":
    "Bong bóng của Giờ Lười rộng hơn 20%.",
  "skills.rite.mossloth-lazier": "Lười Hơn Nữa",
  "skills.rite.mossloth-lazier.text": "Hồi chiêu Đổi Chỗ Lười 11s → 9s.",
  "skills.rite.mossloth-hard-seed": "Hạt Cứng",
  "skills.rite.mossloth-hard-seed.text": "Nhổ Hạt gây 10 sát thương thay vì 9.",
  "skills.rite.mossloth-deep-roots": "Rễ Sâu",
  "skills.rite.mossloth-deep-roots.text": "Mầm cây trói chân lâu hơn 50%.",
  "skills.rite.mossloth-long-nap": "Ngủ Nướng",
  "skills.rite.mossloth-long-nap.text": "Giờ Lười kéo dài 4,5s thay vì 3s.",
};
export default lines;
