/** Korean: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { battle } from "./en";

const lines: Lines<typeof battle> = {
  "battle.float.gems.one": "+{n} 보석 저장!",
  "battle.float.gems.other": "+{n} 보석 저장!",
  "battle.float.ult": "+{n}% 궁극기",
  "battle.float.combo": "{name} 콤보!",
  "battle.float.ex": "EX {name}!",
  "battle.float.reaped": "수확 콤보!",
  "battle.float.ambush": "기습!",
  "battle.float.miss": "빗나감",
  "battle.float.pound": "쿵덕!",
  "battle.float.wallSlam": "벽꿍!",
  "battle.float.pet": "{power}!",

  "battle.hud.skillTitle": "{name}: {text}",

  "battle.touch.fullscreen.enter": "전체 화면 ⛶",
  "battle.touch.fullscreen.exit": "전체 화면 끄기 ⛶",
  "battle.touch.fullscreen.toggle": "전체 화면 켜고 끄기",
  "battle.touch.settings": "터치 조작 ⚙",
  "battle.touch.settings.label": "터치 조작 설정",
  "battle.touch.aimNote": "상대를 자동 조준해요",
  "battle.touch.rotate": "폰을 가로로 돌리면 아레나 전체가 보여요",
  "battle.touch.joystick": "이동 조이스틱",
  "battle.touch.target.none": "타깃: 화면에 적이 없어요",
  "battle.touch.target.next": "타깃: 화면의 다음 적",
  "battle.touch.on": "터치 조작: 켬",
  "battle.touch.off": "터치 조작: 끔",
  "battle.touch.noFullscreen":
    "홈 화면에 추가하면 앱처럼 따로 플레이할 수 있어요. 이 브라우저는 전체 화면을 지원하지 않아요.",
  "battle.touch.fullscreenFailed":
    "여기선 전체 화면을 쓸 수 없어요. 터치 조작은 브라우저에서도 잘 돼요.",
  "battle.touch.ultReady": "{name} · 궁극기 준비 완료",
  "battle.touch.charging": "{name} · 충전 중 {meter}",
  "battle.touch.chargingEx": "{name} · 충전 중 {meter} · 탭해서 EX 준비",
  "battle.touch.cooling": "{name} · {seconds}초",

  "battle.dock.label": "전투 옵션",

  "battle.picker.last": "{name}, 지난번 캐릭터",
  "battle.picker.rematch": "{name}(으)로 재대결",
  "battle.picker.note": "고르면 바로 재대결이 시작돼요.",

  "battle.prism.turn": "거울 돌리기",
  "battle.prism.turn.title": "가까운 거울을 공격하면 45° 돌아가요",
  "battle.prism.away": "눈 돌리기",
  "battle.prism.away.title": "꾹 누르면 섬광 동안 Prismell에게서 조준을 돌려요",

  "battle.twins.group": "조준할 쌍둥이 고르기",
  "battle.twins.target": "{name} 조준",
  "battle.twins.target.title":
    "{name}을(를) 조준해요. 한 번 더 탭하면 자동 조준이에요.",
  "battle.twins.defeated": "처치",
  "battle.twins.down": "다운",
  "battle.twins.revives": "{seconds}초 후 부활",
  "battle.twins.exposed": "코어 노출",
  "battle.twins.health": "{name} 체력",
  "battle.twins.stagger": "{name} 그로기",

  "battle.dream.tide": "깨어난 발판: 외쳐요",
  "battle.dream.lucid": "자각몽 힌트",
  "battle.dream.revealed": "드러난 꿈",
  "battle.dream.half": "내 절반",
  "battle.dream.yours": "내 꿈",
  "battle.dream.backwards": "오른쪽에서 왼쪽으로 읽기: {runes}",
  "battle.dream.backwards.title": "오른쪽에서 왼쪽으로 읽기",
  "battle.dream.hidden": "숨겨짐",
  "battle.dream.seconds": "{seconds}초 남음",
  "battle.dream.call": "외치기",
  "battle.dream.callGroup": "팀에게 룬 외치기",
  "battle.dream.callRune": "{rune} 외치기 ({n})",
  "battle.dream.rune.circle": "동그라미",
  "battle.dream.rune.star": "별",
  "battle.dream.rune.moon": "달",
  "battle.dream.rune.wave": "물결",

  "battle.guide.ultReady": "궁극기 준비",
  "battle.guide.meter": "게이지 ⅓",
  "battle.guide.hp": "+{n}% 체력",
  "battle.guide.energy": "+{n} 에너지",
  "battle.guide.lastMinute": "마지막 1분",
  "battle.guide.ranks": "뉴비 → 레전드",
  // Rite cards: the kind of change, beside the tier.
  "battle.rite.effect.transform": "새 기술",
  "battle.rite.effect.status": "새 효과",
  "battle.rite.effect.damage": "피해",
  "battle.rite.effect.cooldown": "쿨타임",
  "battle.rite.effect.area": "범위",
  "battle.rite.effect.reach": "사거리·속도",
  "battle.rite.effect.duration": "지속 증가",
  "battle.rite.effect.count": "발사 수 증가",
  "battle.rite.effect.cast": "시전 가속",
  "battle.rite.effect.heal": "회복",
  "battle.rite.effect.knockback": "넉백",
  "battle.rite.effect.combo": "콤보 보너스",
  // A countdown in a sentence ("Next round in {seconds}").
  "battle.seconds.one": "{n}초",
  "battle.seconds.other": "{n}초",
};
export default lines;
