/** Korean: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { skills } from "./en";

const lines: Lines<typeof skills> = {
  // Voltkit
  "skills.role.voltkit": "원거리 스피드형",
  "skills.bio.voltkit":
    "더듬이에 정전기를 모아 두는 아기 슈가글라이더예요. 위험은 활공으로 넘고, 멀리서도 확실하게 무서워요.",
  "skills.name.spark-dart": "스파크 다트",
  "skills.text.spark-dart": "빠른 전기 탄이에요.",
  "skills.name.static-lance": "정전기 창",
  "skills.text.static-lance":
    "조준 방향으로 아주 빠른 전기 탄을 쏴요. 잠깐 마비시켜요.",
  "skills.name.lightning-rod": "피뢰침",
  "skills.text.lightning-rod":
    "조준한 곳에 피뢰침을 3초 동안 꽂아요. 나와 피뢰침을 잇는 선을 지나가는 적은 피해를 입고 마비돼요. 벽이 있으면 선이 끊겨요.",
  "skills.name.static-glide": "정전기 활공",
  "skills.text.static-glide":
    "전기 펑으로 주변 적을 밀치고 둔화시킨 뒤 활공해요. 공중에 뜨고 30% 빨라져요.",
  "skills.name.thunderstorm": "썬더스톰",
  "skills.text.thunderstorm":
    "조준점에서 가장 가까운 적에게, 아레나 어디에 있든 번개가 네 번 내리쳐요. 번개마다 마비시켜요.",
  "skills.combo.voltkit": "충전",
  "skills.combo.voltkit.text":
    "정전기 활공이 Voltkit을 충전해요. 충전 상태에서 던진 정전기 창은 마비 대신 기절시켜요.",

  // Cindrake
  "skills.role.cindrake": "폭딜형",
  "skills.bio.cindrake":
    "살아 있는 불꽃 볏을 단 통통한 마그마 도롱뇽이에요. 화상을 쌓고, 가까이 붙을수록 제일 아프게 때려요.",
  "skills.name.cinder-snap": "불씨 탁",
  "skills.text.cinder-snap": "앞쪽으로 짧게 불을 뿜어요.",
  "skills.name.crest-flare": "볏 불꽃",
  "skills.text.crest-flare":
    "0.5초 동안 짧은 원뿔 모양으로 불을 뿜어요. 화상을 입혀요.",
  "skills.name.magma-leap": "마그마 도약",
  "skills.text.magma-leap":
    "조준 방향으로 지면 공격을 넘어 뛰어올라 착지한 곳에서 폭발해요. 화상을 입혀요.",
  "skills.name.heat-cracks": "열 균열",
  "skills.text.heat-cracks":
    "몸의 균열이 2.5초 동안 벌어지며 가까운 적을 태워요.",
  "skills.name.sunfire-pillar": "태양불 기둥",
  "skills.text.sunfire-pillar":
    "3초 동안 조준을 따라 움직이는 불기둥이에요. 화상을 입혀요.",
  "skills.combo.cindrake": "그을림",
  "skills.combo.cindrake.text":
    "볏 불꽃이 적을 그을려요. 마그마 도약은 그을린 대상에게 35% 더 세게 들어가고 화상도 두 배로 오래가요.",

  // Tidefin
  "skills.role.tidefin": "민첩한 암살자",
  "skills.bio.tidefin":
    "강물 띠를 두른 우파루파 결투가예요. 제일 빠른 캐릭터! 찌르고, 빠지고, 재생하고, 마무리해요.",
  "skills.name.tide-needle": "물살 바늘",
  "skills.text.tide-needle": "빠른 물 탄이에요.",
  "skills.name.gill-siphon": "아가미 흡수",
  "skills.text.gill-siphon":
    "조준점에서 가장 가까운 적과 2초 동안 연결해 흡수해요. 준 피해의 절반만큼 회복해요.",
  "skills.name.river-dash": "강물 대시",
  "skills.text.river-dash":
    "조준 방향으로 적을 뚫고 대시해요. 적 하나를 통과하면 쿨타임이 3초로 줄어요.",
  "skills.name.tide-double": "물결 분신",
  "skills.text.tide-double":
    "공격 한 번을 막아 주는 분신을 남기고 더 빠르게 빠져나가며 조금 회복해요.",
  "skills.name.riptide-wave": "격류 파도",
  "skills.text.riptide-wave":
    "물의 벽 두 개가 조준 방향으로 벽을 넘어 아레나를 휩쓸며 적을 실어 가요. 벽에 부딪힌 적은 기절해요.",
  "skills.combo.tidefin": "흠뻑",
  "skills.combo.tidefin.text":
    "강물 대시가 통과한 적을 흠뻑 적셔요. 격류 파도는 흠뻑 젖은 대상에게 30% 더 큰 피해를 줘요.",

  // Auralynx
  "skills.role.auralynx": "카운터 전문",
  "skills.bio.auralynx":
    "수정 주먹을 지닌 스라소니 무도승이에요. 튼튼하고 참을성 있고, 대충 들어오는 공격엔 가차 없어요.",
  "skills.name.prism-jab": "프리즘 잽",
  "skills.text.prism-jab": "근거리 에너지 펀치예요.",
  "skills.name.prism-shot": "프리즘 샷",
  "skills.text.prism-shot": "둔화시키는 수정 조각을 던져요.",
  "skills.name.shatter-paw": "와장창 앞발",
  "skills.text.shatter-paw": "앞발 강타! 크게 넉백시키고 잠깐 기절시켜요.",
  "skills.name.facet-guard": "패싯 가드",
  "skills.text.facet-guard":
    "조준 방향으로 뛰어들어요. 1.6초 동안 투사체 피해는 절반이 되고 35%를 튕겨 내요. 근접 공격 피해는 30% 줄어요.",
  "skills.name.crystal-cage": "수정 감옥",
  "skills.text.crystal-cage":
    "2.5초 동안 주변에 수정 고리가 솟아요. 아무것도 넘지 못해요. 안에 있는 적은 피해를 입고 끌려와요.",
  "skills.combo.auralynx": "준비 완료",
  "skills.combo.auralynx.text":
    "패싯 가드로 투사체를 굴절시키면 와장창 앞발이 준비 완료! 피해 40% 증가, 기절도 더 길어요.",

  // Lumoth
  "skills.role.lumoth": "만능형",
  "skills.bio.lumoth":
    "반짝이는 가루를 흩뿌리는 복슬복슬 나방이에요. 어떤 거리에서도 균형 잡혀 있고, 점화를 켜면 모든 싸움이 스피드 승부가 돼요.",
  "skills.name.glint": "반짝",
  "skills.text.glint": "빛나는 별 탄이에요.",
  "skills.name.wing-dust": "날개 가루",
  "skills.text.wing-dust": "날개 가루 다섯 알을 부채꼴로 뿌려요.",
  "skills.name.eyespot-flash": "눈무늬 섬광",
  "skills.text.eyespot-flash":
    "가까운 적을 때려요. 나를 조준하고 있던 적은 기절해요.",
  "skills.name.kindle": "점화",
  "skills.text.kindle": "5초 동안 피해가 25% 늘고 공격이 30% 빨라져요.",
  "skills.name.radiant-flare": "찬란한 조명탄",
  "skills.text.radiant-flare":
    "조준한 곳의 조명탄이 2초 동안 주변 적을 끌어당긴 뒤 터지며 기절시켜요.",
  "skills.combo.lumoth": "점화됨",
  "skills.combo.lumoth.text":
    "점화 상태에서 쓴 찬란한 조명탄은 끌어당기기와 폭발 범위가 25% 넓어져요.",

  // Mystowl
  "skills.role.mystowl": "고화력 결투가",
  "skills.bio.mystowl":
    "둥둥 떠다니는 눈 셋 달린 올빼미예요. 느리지만 묵직한 공격, 제3의 눈 광선과 침묵시키는 쉿, 날개 망토로 공간을 장악해요.",
  "skills.name.mind-dart": "마인드 다트",
  "skills.text.mind-dart": "초능력 탄이에요.",
  "skills.name.third-eye-ray": "제3의 눈 광선",
  "skills.text.third-eye-ray":
    "조준 방향으로 즉시 닿는 광선이에요. 둔화시켜요. 벽에 막혀요.",
  "skills.name.hush": "쉿",
  "skills.text.hush":
    "주변 적을 밀어내고 침묵시켜요. 1.2초 동안 스킬을 못 써요.",
  "skills.name.wing-cloak": "날개 망토",
  "skills.text.wing-cloak": "3초 동안 피해의 60%를 막아요.",
  "skills.name.mind-maze": "마음 미로",
  "skills.text.mind-maze":
    "조준한 곳에 미로를 펼쳐요. 걸린 적은 피해를 입고 혼란에 빠져 이동이 반대로 돼요.",
  "skills.combo.mystowl": "멍함",
  "skills.combo.mystowl.text":
    "쉿이 적을 멍하게 만들어요. 마음 미로는 멍한 대상에게 40% 더 큰 피해를 줘요.",

  // Terradon
  "skills.role.terradon": "방어 탱커",
  "skills.bio.terradon":
    "땅 자체를 움직이는 졸린 바위 거북이에요. 등껍질 속에서 벽을 튕겨 다니고, 아레나를 흔들고, 걸어 다니는 산으로 깨어나요.",
  "skills.name.boulder-swipe": "바위 휘두르기",
  "skills.text.boulder-swipe": "앞쪽을 넓게 휘둘러요.",
  "skills.name.shell-ricochet": "등껍질 튕기기",
  "skills.text.shell-ricochet":
    "등껍질 속에서 조준 방향으로 날아가 벽에 최대 2번 튕기며 적을 옆으로 쳐내요.",
  "skills.name.shell-up": "등껍질 숨기",
  "skills.text.shell-up":
    "1.5초 동안 등껍질에 숨어요(움직일 수 없음). 받는 피해가 45% 줄고 투사체의 40%를 튕겨 내며 회복한 뒤, 튀어나오며 적을 밀쳐요.",
  "skills.name.aftershock": "여진",
  "skills.text.aftershock":
    "3초 동안 주변 땅이 흔들려요. 움직이는 적은 피해를 입고 둔화돼요. 대시나 점프를 하면 기절해요.",
  "skills.name.mountain-wake": "깨어난 산",
  "skills.text.mountain-wake":
    "4초 동안 산이 돼요. 40% 빨라지고, 커지고, 저지 불가! 부딪힌 적은 옆으로 내던져져요.",
  "skills.combo.terradon": "흔들림",
  "skills.combo.terradon.text":
    "여진이 적을 흔들어요. 등껍질 튕기기는 흔들린 적에게 30% 더 세게 들어가고 0.8초 기절시켜요.",

  // Duskveil
  "skills.role.duskveil": "트릭스터 / 지역 장악",
  "skills.bio.duskveil":
    "후드를 쓴 랜턴 유령이에요. 귀신 들린 랜턴을 걸어 자리를 지키고, 유령불이 비춘 상대를 그림자 속에서 덮쳐요.",
  "skills.name.lantern-wisp": "랜턴 혼불",
  "skills.text.lantern-wisp": "유령 탄이에요.",
  "skills.name.shade-crawl": "그림자 기어가기",
  "skills.text.shade-crawl":
    "그림자가 처음 닿은 적을 붙잡아요. 피해와 짧은 속박(이동도 대시도 불가)을 줘요.",
  "skills.name.ghostfire": "유령불",
  "skills.text.ghostfire": "유령 불꽃 세 개가 대상을 태우고 밝혀요(밝혀짐).",
  "skills.name.haunted-lantern": "귀신 들린 랜턴",
  "skills.text.haunted-lantern":
    "조준한 곳에 랜턴을 걸어요. 4초 동안 불빛 안에서 가장 가까운 적을 쏴요.",
  "skills.name.wraith-hunt": "망령 사냥",
  "skills.text.wraith-hunt":
    "망령이 3초 동안 벽을 뚫고 가장 가까운 적을 쫓아요. 체력 20% 미만인 적은 바로 쓰러뜨려요.",
  "skills.combo.duskveil": "밝혀짐",
  "skills.combo.duskveil.text":
    "유령불이 적을 밝혀요. 그림자 기어가기는 밝혀진 대상에게 25% 더 큰 피해를 주고 0.9초 속박해요.",

  // Coilemur
  "skills.role.coilemur": "그래플러",
  "skills.bio.coilemur":
    "줄무늬 꼬리가 살아 있는 전자석인 알락꼬리여우원숭이예요. 도망치는 상대를 끌어오고, 절대 안 놔줘요.",
  "skills.name.coil-swipe": "코일 할퀴기",
  "skills.text.coil-swipe": "앞쪽을 찌릿찌릿 빠르게 할퀴어요.",
  "skills.name.magnet-lash": "자석 채찍",
  "skills.text.magnet-lash":
    "조준 방향으로 꼬리를 휘둘러요. 처음 맞은 적을 내 쪽으로 끌어와요.",
  "skills.name.static-clamp": "정전기 집게",
  "skills.text.static-clamp":
    "앞에 있는 적에게 전하를 붙여요. 잠시 뒤 터지며 마비시키고 주변 적에게 튀어요.",
  "skills.name.live-wire": "살아있는 전선",
  "skills.text.live-wire":
    "30% 빨리 달리고, 조준점에서 가장 가까운 적과 2.5초 동안 전선으로 이어져요. 너무 멀어지면 전선이 끌어당기고 마비시켜요.",
  "skills.name.electromagnet": "전자석",
  "skills.text.electromagnet": "2초 동안 주변 적을 전부 끌어당기며 감전시켜요.",
  "skills.combo.coilemur": "자화",
  "skills.combo.coilemur.text":
    "자석 채찍이 적을 자화시켜요. 자화된 대상의 정전기 집게는 바로 터지고 피해 35% 증가에 기절까지!",

  // Pyranda
  "skills.role.pyranda": "포격수",
  "skills.bio.pyranda":
    "꼬리 끝에 불꽃이 달린 수줍은 레서판다예요. 영어 별명은 ‘파이어폭스’. 뒷줄에서 불타는 밤을 던지고, 잡히면 꼬리 속으로 동그랗게 말려요.",
  "skills.name.ember-lob": "불씨 던지기",
  "skills.text.ember-lob":
    "멀리 날아가는 불씨예요. 가까이서 맞은 적은 넉백돼요.",
  "skills.name.chestnut-mortar": "군밤 박격포",
  "skills.text.chestnut-mortar":
    "불타는 밤을 벽 너머 조준한 곳으로 던져요. 화상을 입혀요.",
  "skills.name.hot-coals": "뜨거운 숯불",
  "skills.text.hot-coals":
    "4초 동안 뜨거운 숯을 뿌려요. 위에 서 있는 누구든 화상을 입어요.",
  "skills.name.ember-curtain": "불씨 장막",
  "skills.text.ember-curtain":
    "조준한 곳을 가로지르는 불씨 장막을 3초 동안 펼쳐요. 적 투사체를 태워 없애고, 위에 있는 적에게 화상과 넉백을 줘요.",
  "skills.name.chestnut-storm": "군밤 폭풍",
  "skills.text.chestnut-storm":
    "밤 폭발 다섯 번이 벽을 넘어 조준 방향으로 퍼져 나가요. 피해, 화상, 밀치기까지!",
  "skills.combo.pyranda": "노릇노릇",
  "skills.combo.pyranda.text":
    "뜨거운 숯불이 적을 노릇노릇하게 구워요. 군밤 박격포는 노릇노릇한 대상에게 30% 더 큰 피해를 줘요.",

  // Glacelle
  "skills.role.glacelle": "냉기 컨트롤러",
  "skills.bio.glacelle":
    "빙붕에서 온 둥둥 떠다니는 클리오네예요. 둔화시킨 다음 꽁꽁 얼려요. 진짜 빙결을 쓰는 유일한 캐릭터예요.",
  "skills.name.rime-shard": "서리 파편",
  "skills.text.rime-shard": "작은 얼음 조각이에요.",
  "skills.name.black-ice": "블랙 아이스",
  "skills.text.black-ice":
    "조준한 곳에 2초 동안 블랙 아이스가 깔려요. 위에 있는 적은 이리저리 미끄러지며 피해를 입어요.",
  "skills.name.frost-bloom": "서리꽃",
  "skills.text.frost-bloom":
    "조준한 곳에 서리꽃이 피고, 잠시 뒤 안에 있는 모두를 얼려요.",
  "skills.name.frost-breath": "서리 숨결",
  "skills.text.frost-breath":
    "1초 동안 둔화시키는 차가운 원뿔 숨결이에요. 네 번 연속 맞으면 적이 꽁꽁 얼어요.",
  "skills.name.whiteout": "화이트아웃",
  "skills.text.whiteout":
    "조준한 곳에 2.6초 동안 눈보라가 몰아쳐요. 첫 돌풍은 얼리고, 나머지는 따끔해요.",
  "skills.combo.glacelle": "오싹",
  "skills.combo.glacelle.text":
    "블랙 아이스가 적을 오싹하게 해요. 서리꽃은 오싹한 대상에게 30% 더 세게 들어가고 더 오래 얼려요.",

  // Halcyra
  "skills.role.halcyra": "저격수",
  "skills.bio.halcyra":
    "수정 부리로 오라를 모으는 물총새예요. 아레나에서 제일 긴 사거리, 그리고 제일 약한 몸.",
  "skills.name.aura-quill": "오라 깃털",
  "skills.text.aura-quill":
    "빠르고 멀리 가는 깃털이에요. 멀리 날아갈수록 피해가 최대 50% 늘어요.",
  "skills.name.pinning-quill": "고정 깃털",
  "skills.text.pinning-quill":
    "무거운 깃털이 대상을 1.4초 동안 묶어요. 맞은 자리에서 멀리 못 가요.",
  "skills.name.focus-shot": "집중 사격",
  "skills.text.focus-shot":
    "잠깐 조준한 뒤 아레나를 가로지르는 즉발 광선을 쏴요. 멀수록 피해가 커요. 벽에 막혀요.",
  "skills.name.halcyon-rewind": "물총새 되감기",
  "skills.text.halcyon-rewind":
    "2초 전에 있던 자리로 돌아가고, 그동안 잃은 체력 일부를 되찾아요.",
  "skills.name.skyline-lance": "지평선 창",
  "skills.text.skyline-lance":
    "길게 충전한 뒤 오라의 창이 아레나 전체를 꿰뚫어요. 벽과 미끼에 막혀요.",
  "skills.combo.halcyra": "고정",
  "skills.combo.halcyra.text":
    "고정 깃털이 대상을 묶어 둬요. 집중 사격은 고정된 대상에게 35% 더 큰 피해를 줘요.",

  // Sunbara
  "skills.role.sunbara": "서포터",
  "skills.bio.sunbara":
    "머리에 빛나는 유자를 얹고 햇볕을 쬐는 카피바라예요. 모두의 친구! 멀리서 팀원을 회복시켜요.",
  "skills.name.sunseed": "햇살 씨앗",
  "skills.text.sunseed": "따스한 빛의 씨앗이에요.",
  "skills.name.yuzu-toss": "유자 던지기",
  "skills.text.yuzu-toss":
    "톡 터지는 유자예요. 준 피해의 5분의 1만큼 회복해요.",
  "skills.name.warm-spring": "따끈 온천",
  "skills.text.warm-spring":
    "조준한 곳에 3.5초 동안 따끈한 온천을 열어요. 안에 있는 아군을 회복하고, 나는 절반만큼 회복해요.",
  "skills.name.daybreak": "새벽빛",
  "skills.text.daybreak": "주변에 빛이 번쩍이며 잠깐 기절시켜요.",
  "skills.name.sunlink": "햇살 연결",
  "skills.text.sunlink":
    "조준점에서 가장 가까운 아군과 햇살로 연결해 4초 동안 회복시켜요. 닿는 아군이 없으면 나를 회복해요(조금 덜).",
  "skills.combo.sunbara": "유자향",
  "skills.combo.sunbara.text":
    "유자 던지기가 적에게 유자향을 묻혀요. 새벽빛은 유자향 대상을 거의 두 배 오래 기절시켜요.",

  // Astrabun
  "skills.role.astrabun": "순간이동 결투가",
  "skills.bio.astrabun":
    "떡메를 든 달토끼예요. 공간을 깡충 넘어 바로 머리 위에 착지해요.",
  "skills.name.mallet-bop": "떡메 콩",
  "skills.text.mallet-bop": "떡메로 콩 때려요.",
  "skills.name.moon-hop": "달 점프",
  "skills.text.moon-hop":
    "조준 방향으로 순간이동해요(벽은 못 넘어요). 착지한 곳에 작은 폭발이 일어나요.",
  "skills.name.mochi-pound": "떡방아",
  "skills.text.mochi-pound":
    "떡메 세 번! 1.4초 안에 다시 쓰면 다음 방아를 찧어요. 세 번째는 기절과 넉백을 줘요.",
  "skills.name.sticky-mochi": "쫀득 떡",
  "skills.text.sticky-mochi":
    "쫀득쫀득한 떡! 처음 맞은 적은 0.9초 동안 이동기가 봉인돼요(대시도 점프도 불가).",
  "skills.name.full-moon": "보름달",
  "skills.text.full-moon":
    "높이 솟았다가 조준한 곳에 거대한 충격파와 함께 내려꽂혀요.",
  "skills.combo.astrabun": "달빛",
  "skills.combo.astrabun.text":
    "달 점프 후 2초 안의 첫 떡방아는 피해가 35% 늘어요.",

  // Wombolder
  "skills.role.wombolder": "돌격형",
  "skills.bio.wombolder":
    "바위 같은 엉덩이를 가진 웜뱃이에요. 불도저처럼 밀고 들어와 엉덩이로 막고, 땅 파기를 절대 멈추지 않아요.",
  "skills.name.rump-bump": "엉덩이 쿵",
  "skills.text.rump-bump": "엉덩이로 넓게 밀쳐요.",
  "skills.name.burrow-rush": "굴착 돌진",
  "skills.text.burrow-rush":
    "조준 방향으로 돌진해요. 처음 맞은 적은 넉백되고 기절해요. 벽에 부딪히면 더 세게!",
  "skills.name.bush-boomerang": "덤불 부메랑",
  "skills.text.bush-boomerang":
    "갈 때 한 번, 돌아올 때 또 한 번 적을 때리는 부메랑이에요.",
  "skills.name.grudge-thump": "앙심 쿵쿵",
  "skills.text.grudge-thump":
    "주변 적을 1.1초 동안 도발해 나에게 걸어오게 해요. 나는 버티기 상태! 넉백도 끌어당기기도 안 통해요.",
  "skills.name.landslide": "산사태",
  "skills.text.landslide":
    "길고 저지 불가인 돌진이 부딪히는 순간 폭발해요. 벽에 박으면 피해가 더 커요.",
  "skills.combo.wombolder": "콩콩",
  "skills.combo.wombolder.text":
    "덤불 부메랑이 적을 콩콩 때려요. 굴착 돌진은 콩콩 맞은 대상에게 30% 더 세게 들어가고 더 오래 기절시켜요.",

  // Shadopus
  "skills.role.shadopus": "은신 암살자",
  "skills.bio.shadopus":
    "자기 먹물 속으로 사라지는 한밤의 문어예요. 약하고 빠르고, 돌아보면 이미 없어요.",
  "skills.name.tentacle-lash": "촉수 채찍",
  "skills.text.tentacle-lash": "촉수로 빠르게 휘갈겨요.",
  "skills.name.ink-jet": "먹물 분사",
  "skills.text.ink-jet":
    "눈에 먹물을 쏴요. 0.7초 동안 실명 상태가 되어 기본 공격이 빗나가요.",
  "skills.name.ink-strike": "먹물 일격",
  "skills.text.ink-strike": "앞쪽으로 날카로운 여덟 팔 일격을 날려요.",
  "skills.name.ink-cloud": "먹물 구름",
  "skills.text.ink-cloud":
    "2.5초 동안 사라지며 순간 가속해요. 스킬을 쓰거나 피해를 입으면 드러나요. 그 뒤 첫 공격은 30% 더 세요.",
  "skills.name.kraken-grasp": "크라켄의 손아귀",
  "skills.text.kraken-grasp":
    "앞의 적을 붙잡아 조준 방향으로 던져요. 벽에 박으면 피해가 더 크고, 떨어진 곳의 적도 절반의 피해를 입어요.",
  "skills.combo.shadopus": "먹물투성이",
  "skills.combo.shadopus.text":
    "먹물 분사가 적을 먹물투성이로 만들어요(실명도). 먹물 일격은 먹물투성이 대상에게 40% 더 큰 피해를 줘요.",

  // Pangrove
  "skills.role.pangrove": "갑옷 굴착꾼",
  "skills.bio.pangrove":
    "비늘이 살아 있는 잎사귀인 천산갑이에요. 장갑판 세 장이 공격을 받아 내요. 혀로 달라붙고, 바닥 아래로 땅굴을 파서 발밑에서 솟아오르고, 장갑판을 칼날로 날리고, 폭풍처럼 휘몰아쳐요.",
  "skills.name.scale-swipe": "비늘 할퀴기",
  "skills.text.scale-swipe": "앞쪽을 잎사귀 비늘로 할퀴어요.",
  "skills.name.tongue-grapple": "혀 갈고리",
  "skills.text.tongue-grapple":
    "끈끈한 혀! 처음 맞은 적은 둔화되고 나는 그쪽으로 쓩 날아가요. 벽에 맞으면 벽으로 날아가요.",
  "skills.name.scale-shrapnel": "비늘 파편",
  "skills.text.scale-shrapnel":
    "장갑판 두 장을 부채꼴 칼날로 날려요. 장갑판이 많을수록 칼날도 많아요. 장갑판은 다시 자라요.",
  "skills.name.tunnel": "땅굴",
  "skills.text.tunnel":
    "최대 1초 동안 땅속에 숨어요(다시 쓰면 올라와요). 아무것도 맞지 않아요. 올라오면서 주변 적을 날려 보내고 장갑판이 하나 자라요.",
  "skills.name.leaf-storm": "잎사귀 폭풍",
  "skills.text.leaf-storm":
    "잎사귀 칼날 세 개가 2.5초 동안 주위를 돌며 적을 둔화시키고 밀어낸 뒤 터져요. 그동안 넉백당하지 않아요.",
  "skills.combo.pangrove": "달라붙음",
  "skills.combo.pangrove.text":
    "혀 갈고리로 Pangrove가 달라붙어요. 2.5초 안에 쓴 비늘 파편은 피해가 35% 늘어요.",

  // Mossloth
  "skills.role.mossloth": "시간 정원사",
  "skills.bio.mossloth":
    "등에 이끼 정원을 키우는 세발가락나무늘보예요. 가만히 있으면 이끼가 자라요. 자라는 씨앗을 심고, 시간 자체를 느리게 하고, 느긋하게 자리를 바꿔요.",
  "skills.name.seed-spit": "씨앗 뱉기",
  "skills.text.seed-spit": "딱딱한 씨앗을 퉤 뱉어요.",
  "skills.name.seedling": "새싹",
  "skills.text.seedling":
    "조준한 곳에 씨앗을 심어요(최대 3개). 처음 밟은 적은 피해를 입고 속박돼요. 많이 자랄수록 더 세요.",
  "skills.name.sloth-time": "나무늘보 타임",
  "skills.text.sloth-time":
    "조준한 곳에 3초 동안 거품이 생겨요. 안에 있는 적과 투사체는 속도가 3분의 1이 돼요.",
  "skills.name.lazy-swap": "느긋한 자리바꿈",
  "skills.text.lazy-swap":
    "조준점에서 가장 가까운 적이나 내 새싹과 자리를 바꿔요. 자리가 바뀐 적은 둔화돼요.",
  "skills.name.overgrowth": "무성한 정원",
  "skills.text.overgrowth":
    "조준한 곳에 2.5초 동안 야생 정원이 펼쳐져 위의 적을 둔화시키고, 끝까지 남아 있는 적을 속박해요. 내 새싹이 꽃을 피워요.",
  "skills.combo.mossloth": "시간 정지",
  "skills.combo.mossloth.text":
    "해로운 상태(나무늘보 타임 안, 자리바꿈 둔화, 속박)인 적이 밟은 새싹은 피해가 40% 늘어요.",

  // Passives
  "skills.passive.plates": "잎사귀 장갑판",
  "skills.passive.plates.text":
    "등에 잎사귀 장갑판 세 장이 있어요. 피해 10 이상의 공격은 한 장을 깨고, 40%만 들어와요. 2.5초 동안 피해를 안 받으면 2초마다 한 장씩 다시 자라요. 비늘 파편이 장갑판을 쓰고, 땅굴에서 올라오면 한 장이 자라요.",
  "skills.passive.moss": "이끼",
  "skills.passive.moss.text":
    "가만히 있으면 이끼가 자라요. 0.5초마다 한 겹씩, 최대 5겹. 한 겹마다 받는 피해가 5% 줄고 초당 체력 0.6을 회복해요. 움직이면 떨어져요. 무성한 정원이 이끼를 한 번에 꽉 채워요.",
  // PvP rites: name, then what it changes.
  "skills.rite.voltkit-quick-lance": "빠른 창",
  "skills.rite.voltkit-quick-lance.text": "정전기 창 쿨타임 8초 → 6.5초.",
  "skills.rite.voltkit-tall-rod": "키다리 피뢰침",
  "skills.rite.voltkit-tall-rod.text": "피뢰침이 3초 대신 4초 동안 서 있어요.",
  "skills.rite.voltkit-long-glide": "긴 활공",
  "skills.rite.voltkit-long-glide.text":
    "정전기 활공이 1.4초 대신 2초 지속돼요.",
  "skills.rite.voltkit-hot-darts": "뜨거운 다트",
  "skills.rite.voltkit-hot-darts.text": "스파크 다트 피해 6 → 7.",
  "skills.rite.voltkit-tailwind": "순풍",
  "skills.rite.voltkit-tailwind.text": "정전기 활공 쿨타임 12초 → 8초.",
  "skills.rite.voltkit-high-voltage": "고전압",
  "skills.rite.voltkit-high-voltage.text": "피뢰침 연결선 피해 10 → 11.",
  "skills.rite.cindrake-long-breath": "긴 숨",
  "skills.rite.cindrake-long-breath.text":
    "볏 불꽃이 0.5초 대신 0.7초 지속돼요.",
  "skills.rite.cindrake-wide-eruption": "넓은 분화",
  "skills.rite.cindrake-wide-eruption.text":
    "마그마 도약의 분화가 30% 넓어져요.",
  "skills.rite.cindrake-deep-cracks": "깊은 균열",
  "skills.rite.cindrake-deep-cracks.text":
    "열 균열이 2.5초 대신 3.5초 지속돼요.",
  "skills.rite.cindrake-searing-snap": "이글이글 탁",
  "skills.rite.cindrake-searing-snap.text": "불씨 탁 피해 14 → 18.",
  "skills.rite.cindrake-solar-pillar": "태양 기둥",
  "skills.rite.cindrake-solar-pillar.text":
    "태양불 기둥이 바로 솟아오르고 25% 넓어져요.",
  "skills.rite.cindrake-burning-cracks": "불타는 균열",
  "skills.rite.cindrake-burning-cracks.text": "열 균열이 적에게 불을 붙여요.",
  "skills.rite.tidefin-deep-siphon": "깊은 흡수",
  "skills.rite.tidefin-deep-siphon.text":
    "아가미 흡수가 2.1초 대신 3초 지속돼요.",
  "skills.rite.tidefin-long-dash": "긴 대시",
  "skills.rite.tidefin-long-dash.text": "강물 대시가 25% 더 멀리 가요.",
  "skills.rite.tidefin-slipstream": "슬립스트림",
  "skills.rite.tidefin-slipstream.text":
    "물결 분신의 가속이 2초 대신 3초 지속돼요.",
  "skills.rite.tidefin-long-needle": "긴 바늘",
  "skills.rite.tidefin-long-needle.text": "물살 바늘이 25% 더 멀리 날아가요.",
  "skills.rite.tidefin-whitewater": "급류",
  "skills.rite.tidefin-whitewater.text":
    "강물 대시가 지나친 적을 옆으로 날려 버리고(강한 넉백) 피해 20 → 26.",
  "skills.rite.tidefin-thirsty-gills": "목마른 아가미",
  "skills.rite.tidefin-thirsty-gills.text":
    "아가미 흡수가 준 피해의 절반 대신 전부를 흡수해요.",
  "skills.rite.auralynx-swift-prism": "재빠른 프리즘",
  "skills.rite.auralynx-swift-prism.text": "프리즘 샷이 35% 더 빨리 날아가요.",
  "skills.rite.auralynx-long-paw": "긴 앞발",
  "skills.rite.auralynx-long-paw.text": "와장창 앞발이 20% 더 멀리 닿아요.",
  "skills.rite.auralynx-steady-guard": "든든한 가드",
  "skills.rite.auralynx-steady-guard.text":
    "패싯 가드가 1.6초 대신 2.2초 지속돼요.",
  "skills.rite.auralynx-hard-jab": "강한 잽",
  "skills.rite.auralynx-hard-jab.text": "프리즘 잽 피해 12 → 14.",
  "skills.rite.auralynx-prism-burst": "프리즘 폭발",
  "skills.rite.auralynx-prism-burst.text":
    "프리즘 샷이 맞으면 터져서 주변 모두를 맞혀요.",
  "skills.rite.auralynx-long-cage": "긴 감옥",
  "skills.rite.auralynx-long-cage.text":
    "수정 감옥이 2.5초 대신 4초 서 있고 피해 20 → 28.",
  "skills.rite.lumoth-dust-storm": "가루 폭풍",
  "skills.rite.lumoth-dust-storm.text":
    "날개 가루가 8 피해 5개 대신 7 피해 7개를 뿌려요.",
  "skills.rite.lumoth-wide-wings": "넓은 날개",
  "skills.rite.lumoth-wide-wings.text": "눈무늬 섬광이 20% 더 멀리 닿아요.",
  "skills.rite.lumoth-long-kindle": "긴 점화",
  "skills.rite.lumoth-long-kindle.text": "점화가 5초 대신 6.5초 지속돼요.",
  "skills.rite.lumoth-bright-glint": "환한 반짝",
  "skills.rite.lumoth-bright-glint.text": "반짝 피해 6 → 7.",
  "skills.rite.lumoth-quick-flare": "빠른 조명탄",
  "skills.rite.lumoth-quick-flare.text":
    "찬란한 조명탄 충전이 0.35초 대신 0.15초.",
  "skills.rite.lumoth-dazzle": "눈부심",
  "skills.rite.lumoth-dazzle.text": "눈무늬 섬광 기절이 0.5초 대신 0.9초.",
  "skills.rite.mystowl-far-sight": "천리안",
  "skills.rite.mystowl-far-sight.text": "제3의 눈 광선이 20% 더 멀리 닿아요.",
  "skills.rite.mystowl-deep-hush": "깊은 쉿",
  "skills.rite.mystowl-deep-hush.text": "쉿이 20% 넓어져요.",
  "skills.rite.mystowl-long-cloak": "긴 망토",
  "skills.rite.mystowl-long-cloak.text": "날개 망토가 3초 대신 4초 지속돼요.",
  "skills.rite.mystowl-heavy-dart": "묵직한 다트",
  "skills.rite.mystowl-heavy-dart.text": "마인드 다트 피해 8 → 10.",
  "skills.rite.mystowl-mind-lock": "마인드 락",
  "skills.rite.mystowl-mind-lock.text":
    "제3의 눈 광선이 둔화 대신 0.5초 기절시켜요.",
  "skills.rite.mystowl-deep-maze": "깊은 미로",
  "skills.rite.mystowl-deep-maze.text": "마음 미로가 35% 넓어져요.",
  "skills.rite.terradon-long-roll": "긴 구르기",
  "skills.rite.terradon-long-roll.text":
    "등껍질 튕기기가 15m 대신 19m 굴러가요.",
  "skills.rite.terradon-thick-moss": "두툼한 이끼",
  "skills.rite.terradon-thick-moss.text": "등껍질 숨기 회복 21 → 27.",
  "skills.rite.terradon-wide-quake": "넓은 지진",
  "skills.rite.terradon-wide-quake.text": "여진이 20% 더 멀리 닿아요.",
  "skills.rite.terradon-heavy-swipe": "묵직한 휘두르기",
  "skills.rite.terradon-heavy-swipe.text": "바위 휘두르기 피해 15 → 18.",
  "skills.rite.terradon-old-mountain": "오래된 산",
  "skills.rite.terradon-old-mountain.text":
    "깨어난 산이 4초 대신 5.5초 지속돼요.",
  "skills.rite.terradon-deep-fault": "깊은 단층",
  "skills.rite.terradon-deep-fault.text":
    "여진이 움직이는 적에게 주는 피해 6 → 8.",
  "skills.rite.duskveil-deep-crawl": "깊은 기어가기",
  "skills.rite.duskveil-deep-crawl.text":
    "그림자 기어가기 속박이 0.4초 대신 0.7초.",
  "skills.rite.duskveil-five-flames": "다섯 불꽃",
  "skills.rite.duskveil-five-flames.text": "유령불이 3개 대신 5개를 던져요.",
  "skills.rite.duskveil-long-watch": "긴 보초",
  "skills.rite.duskveil-long-watch.text":
    "귀신 들린 랜턴이 4초 대신 5.5초 지속돼요.",
  "skills.rite.duskveil-bright-wisp": "환한 혼불",
  "skills.rite.duskveil-bright-wisp.text": "랜턴 혼불 피해 9 → 11.",
  "skills.rite.duskveil-bright-lantern": "환한 랜턴",
  "skills.rite.duskveil-bright-lantern.text":
    "귀신 들린 랜턴이 두 배 자주 쏴요.",
  "skills.rite.duskveil-long-hunt": "긴 사냥",
  "skills.rite.duskveil-long-hunt.text": "망령이 3초 대신 4.5초 동안 쫓아가요.",
  "skills.rite.coilemur-long-lash": "긴 채찍",
  "skills.rite.coilemur-long-lash.text": "자석 채찍이 20% 더 멀리 닿아요.",
  "skills.rite.coilemur-tight-clamp": "꽉 집게",
  "skills.rite.coilemur-tight-clamp.text": "정전기 집게 피해 28 → 32.",
  "skills.rite.coilemur-long-wire": "긴 전선",
  "skills.rite.coilemur-long-wire.text":
    "살아있는 전선이 2.5초 대신 3.5초 유지돼요.",
  "skills.rite.coilemur-hot-coil": "뜨거운 코일",
  "skills.rite.coilemur-hot-coil.text": "코일 할퀴기 피해 12 → 14.",
  "skills.rite.coilemur-quick-lash": "빠른 채찍",
  "skills.rite.coilemur-quick-lash.text": "자석 채찍 쿨타임 11초 → 9초.",
  "skills.rite.coilemur-superconductor": "초전도체",
  "skills.rite.coilemur-superconductor.text":
    "전자석이 25% 넓어지고 더 세게 끌어당겨요.",
  "skills.rite.pyranda-big-chestnut": "왕밤",
  "skills.rite.pyranda-big-chestnut.text": "군밤 박격포 폭발이 25% 넓어져요.",
  "skills.rite.pyranda-slow-burn": "은근한 불",
  "skills.rite.pyranda-slow-burn.text":
    "뜨거운 숯불이 4초 대신 5.5초 지속돼요.",
  "skills.rite.pyranda-long-curtain": "긴 장막",
  "skills.rite.pyranda-long-curtain.text":
    "불씨 장막이 3초 대신 4.5초 서 있어요.",
  "skills.rite.pyranda-hot-lob": "뜨거운 던지기",
  "skills.rite.pyranda-hot-lob.text": "불씨 던지기 피해 10 → 12.",
  "skills.rite.pyranda-rapid-fire": "속사",
  "skills.rite.pyranda-rapid-fire.text": "군밤 박격포 쿨타임 8초 → 5.5초.",
  "skills.rite.pyranda-harvest-storm": "수확 폭풍",
  "skills.rite.pyranda-harvest-storm.text": "군밤 폭풍의 폭발이 30% 넓어져요.",
  "skills.rite.glacelle-wide-ice": "넓은 얼음",
  "skills.rite.glacelle-wide-ice.text": "블랙 아이스가 25% 넓어져요.",
  "skills.rite.glacelle-wide-bloom": "만개",
  "skills.rite.glacelle-wide-bloom.text": "서리꽃이 20% 넓어져요.",
  "skills.rite.glacelle-long-breath": "긴 숨결",
  "skills.rite.glacelle-long-breath.text":
    "서리 숨결이 1초 대신 1.4초 지속돼요.",
  "skills.rite.glacelle-sharp-rime": "날카로운 서리",
  "skills.rite.glacelle-sharp-rime.text": "서리 파편 피해 8 → 9.",
  "skills.rite.glacelle-glacier": "빙하",
  "skills.rite.glacelle-glacier.text": "블랙 아이스가 2초 대신 3.5초 지속돼요.",
  "skills.rite.glacelle-permafrost": "영구 동토",
  "skills.rite.glacelle-permafrost.text":
    "화이트아웃이 3.6초 지속되고 15% 넓어져요.",
  "skills.rite.halcyra-heavy-quill": "묵직한 깃털",
  "skills.rite.halcyra-heavy-quill.text":
    "고정 깃털이 1.4초 대신 2.2초 고정해요.",
  "skills.rite.halcyra-steady-aim": "흔들림 없는 조준",
  "skills.rite.halcyra-steady-aim.text": "집중 사격 충전이 0.4초 대신 0.25초.",
  "skills.rite.halcyra-quick-rewind": "빠른 되감기",
  "skills.rite.halcyra-quick-rewind.text": "물총새 되감기 쿨타임 17초 → 12초.",
  "skills.rite.halcyra-keen-quill": "예리한 깃털",
  "skills.rite.halcyra-keen-quill.text": "오라 깃털 피해 8 → 9.",
  "skills.rite.halcyra-rapid-focus": "빠른 집중",
  "skills.rite.halcyra-rapid-focus.text": "집중 사격 쿨타임 12초 → 8초.",
  "skills.rite.halcyra-stunning-lance": "기절의 창",
  "skills.rite.halcyra-stunning-lance.text": "지평선 창이 0.6초 기절도 시켜요.",
  "skills.rite.sunbara-deep-spring": "깊은 온천",
  "skills.rite.sunbara-deep-spring.text": "따끈 온천이 25% 넓어져요.",
  "skills.rite.sunbara-big-yuzu": "왕유자",
  "skills.rite.sunbara-big-yuzu.text": "유자 던지기의 터짐이 30% 넓어져요.",
  "skills.rite.sunbara-wide-dawn": "넓은 새벽",
  "skills.rite.sunbara-wide-dawn.text": "새벽빛이 20% 넓어져요.",
  "skills.rite.sunbara-bright-seed": "환한 씨앗",
  "skills.rite.sunbara-bright-seed.text": "햇살 씨앗 피해 7 → 8.",
  "skills.rite.sunbara-hot-spring": "뜨끈 온천",
  "skills.rite.sunbara-hot-spring.text":
    "따끈 온천이 아군을 틱당 5 대신 7 회복해요.",
  "skills.rite.sunbara-long-summer": "긴 여름",
  "skills.rite.sunbara-long-summer.text":
    "햇살 연결이 4초 대신 5.5초 지속돼요.",
  "skills.rite.astrabun-far-hop": "멀리 점프",
  "skills.rite.astrabun-far-hop.text": "달 점프가 6m 대신 7.6m 닿아요.",
  "skills.rite.astrabun-sticky-mochi": "쫀쫀 떡",
  "skills.rite.astrabun-sticky-mochi.text": "떡방아 기절이 0.45초 대신 0.7초.",
  "skills.rite.astrabun-gooey-mochi": "말랑 떡",
  "skills.rite.astrabun-gooey-mochi.text":
    "쫀득 떡 이동기 봉인이 0.9초 대신 1.5초.",
  "skills.rite.astrabun-big-bop": "왕 콩",
  "skills.rite.astrabun-big-bop.text": "떡메 콩 피해 14 → 16.",
  "skills.rite.astrabun-double-hop": "더블 점프",
  "skills.rite.astrabun-double-hop.text": "달 점프 쿨타임 7초 → 5초.",
  "skills.rite.astrabun-harvest-moon": "한가위 달",
  "skills.rite.astrabun-harvest-moon.text":
    "보름달이 바로 떨어지고 20% 넓어져요.",
  "skills.rite.wombolder-long-burrow": "긴 굴착",
  "skills.rite.wombolder-long-burrow.text": "굴착 돌진이 20% 더 멀리 가요.",
  "skills.rite.wombolder-heavy-boomerang": "묵직한 부메랑",
  "skills.rite.wombolder-heavy-boomerang.text":
    "덤불 부메랑이 한 번 지날 때마다 피해 11 → 14.",
  "skills.rite.wombolder-long-grudge": "오래가는 앙심",
  "skills.rite.wombolder-long-grudge.text":
    "앙심 쿵쿵 도발이 1.1초 대신 1.6초.",
  "skills.rite.wombolder-big-bump": "왕 엉덩이",
  "skills.rite.wombolder-big-bump.text": "엉덩이 쿵 피해 16 → 18.",
  "skills.rite.wombolder-quick-burrow": "빠른 굴착",
  "skills.rite.wombolder-quick-burrow.text": "굴착 돌진 쿨타임 9초 → 6.5초.",
  "skills.rite.wombolder-avalanche": "눈사태",
  "skills.rite.wombolder-avalanche.text": "산사태의 폭발 범위가 35% 넓어져요.",
  "skills.rite.shadopus-thick-ink": "진한 먹물",
  "skills.rite.shadopus-thick-ink.text": "먹물 분사 실명이 0.7초 대신 1.1초.",
  "skills.rite.shadopus-sharp-ink": "날카로운 먹물",
  "skills.rite.shadopus-sharp-ink.text": "먹물 일격 피해 24 → 28.",
  "skills.rite.shadopus-deep-ink": "깊은 먹물",
  "skills.rite.shadopus-deep-ink.text": "먹물 구름 은신이 2.5초 대신 3.5초.",
  "skills.rite.shadopus-long-arms": "긴 팔",
  "skills.rite.shadopus-long-arms.text": "촉수 채찍이 20% 더 멀리 닿아요.",
  "skills.rite.shadopus-vanishing-act": "사라지기 마술",
  "skills.rite.shadopus-vanishing-act.text": "먹물 구름 쿨타임 15초 → 10초.",
  "skills.rite.shadopus-leviathan": "리바이어던",
  "skills.rite.shadopus-leviathan.text":
    "크라켄의 손아귀가 25% 더 멀리 닿아요.",
  "skills.rite.pangrove-long-tongue": "긴 혀",
  "skills.rite.pangrove-long-tongue.text": "혀 갈고리가 25% 더 멀리 닿아요.",
  "skills.rite.pangrove-sharp-plates": "날카로운 장갑판",
  "skills.rite.pangrove-sharp-plates.text": "비늘 파편 칼날 피해 6 → 7.",
  "skills.rite.pangrove-deep-tunnel": "깊은 땅굴",
  "skills.rite.pangrove-deep-tunnel.text":
    "땅굴이 최대 1초 대신 1.4초 지속돼요.",
  "skills.rite.pangrove-sharp-scales": "날카로운 비늘",
  "skills.rite.pangrove-sharp-scales.text": "비늘 할퀴기 피해 15 → 17.",
  "skills.rite.pangrove-upheaval": "대융기",
  "skills.rite.pangrove-upheaval.text": "땅굴에서 나올 때 범위 2.2m → 3m.",
  "skills.rite.pangrove-gale-force": "질풍",
  "skills.rite.pangrove-gale-force.text":
    "잎사귀 폭풍이 칼날 3개 대신 4개를 돌려요.",
  "skills.rite.mossloth-thicket": "덤불숲",
  "skills.rite.mossloth-thicket.text": "새싹을 한 번에 3개 대신 4개까지.",
  "skills.rite.mossloth-wide-bubble": "넓은 거품",
  "skills.rite.mossloth-wide-bubble.text":
    "나무늘보 타임의 거품이 20% 넓어져요.",
  "skills.rite.mossloth-lazier": "더 느긋하게",
  "skills.rite.mossloth-lazier.text": "느긋한 자리바꿈 쿨타임 11초 → 9초.",
  "skills.rite.mossloth-hard-seed": "단단한 씨앗",
  "skills.rite.mossloth-hard-seed.text": "씨앗 뱉기 피해 9 → 10.",
  "skills.rite.mossloth-deep-roots": "깊은 뿌리",
  "skills.rite.mossloth-deep-roots.text": "새싹의 속박이 50% 길어져요.",
  "skills.rite.mossloth-long-nap": "긴 낮잠",
  "skills.rite.mossloth-long-nap.text":
    "나무늘보 타임이 3초 대신 4.5초 지속돼요.",
};
export default lines;
