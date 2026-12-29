/** Korean: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { weekly } from "./en";

const lines: Lines<typeof weekly> = {
  "weekly.tab": "주간",
  "weekly.kicker": "주간 도전",
  "weekly.every": "매주 월요일 새 규칙",
  "weekly.rule.zoomies.name": "씽씽 대시",
  "weekly.rule.zoomies.line":
    "대시가 거의 바로 돌아오지만 체력은 절반이에요. 멈추지 말고 씽씽!",
  "weekly.rule.big-friends.name": "덩치 친구들",
  "weekly.rule.big-friends.line":
    "에코가 엄청 크고 느리고 더 튼튼해요. 맞히긴 쉽지만 안기면 아파요.",
  "weekly.rule.ult-oclock.name": "궁극기 타임",
  "weekly.rule.ult-oclock.line":
    "궁극기가 {ult}배 빨리 차고, 에코는 조금 더 튼튼해요. 언제나 궁극기 타임!",
  "weekly.rule.glass-day.name": "유리의 날",
  "weekly.rule.glass-day.line":
    "나도 에코도 공격이 훨씬 아파요. 눈 깜빡하지 마세요.",
  "weekly.rule.snack-attack.name": "냠냠 어택",
  "weekly.rule.snack-attack.line":
    "때리면 체력이 차지만 전체 체력은 줄어요. 계속 냠냠!",
  "weekly.rule.button-mash.name": "버튼 연타",
  "weekly.rule.button-mash.line":
    "스킬이 절반 시간에 돌아오고, 위력은 조금 약해요. 마음껏 연타!",
  "weekly.rule.bubble-wrap.name": "뽁뽁이",
  "weekly.rule.bubble-wrap.line":
    "내 공격은 더 세지만, 에코마다 {guard}초 보호막을 두르고 나와요. 뽁 터질 때까지 기다려요!",
  "weekly.rule.rush-hour.name": "러시아워",
  "weekly.rule.rush-hour.line":
    "에코가 빠르지만 쉽게 쓰러져요. 교통 체증 조심!",
  "weekly.floors": "다섯 층 · {zone}",
  "weekly.place": "{place}층",
  "weekly.placeLabel": "{of}층 중 {place}층, {name}, {state}",
  "weekly.captain": "대장",
  "weekly.once": "보상은 주마다 한 번씩, 보통이든 어려움이든 받을 수 있어요.",
  "weekly.allDone":
    "이번 주 보상을 모두 받았어요. 월요일에 새 규칙으로 만나요!",
  "weekly.weeks": "완료한 주",
  "weekly.weeksDone.one": "{n}주 완료",
  "weekly.weeksDone.other": "{n}주 완료",
  "weekly.next.one": "{n}주만 더 하면 칭호!",
  "weekly.next.other": "{n}주만 더 하면 칭호!",
  "weekly.level": "난이도",
  "weekly.normal": "보통",
  "weekly.hard": "어려움",
  "weekly.hard.how":
    "어려움은 에코가 더 강하고 보상은 같아요. 해냈다는 표시도 하나 생겨요.",
  "weekly.hard.locked": "등반에서 {floor}층을 클리어하면 어려움이 열려요.",
  "weekly.hard.done": "이번 주 어려움 클리어",
  "weekly.hard.weeks.one": "어려움 {n}주 클리어",
  "weekly.hard.weeks.other": "어려움 {n}주 클리어",
  "weekly.start.solo": "도전 시작",
  "weekly.start.party": "파티로 도전",
  "weekly.note.solo": "혼자서 · 약 10분",
  "weekly.note.seats": "{size}/{seats}자리 · 약 10분",
  "weekly.note.room": "최대 {seats}명 방 · 약 10분",
  "weekly.loss":
    "또 지면 도전이 끝나요. 클리어한 층의 보상은 남고, 일주일 내내 다시 해도 돼요.",
  "weekly.brief.label": "도전 안내",
  "weekly.brief.ready": "준비 완료 — 도전 시작",
  "weekly.room": "주간 도전 · {rule}",
  "weekly.end.won": "도전 성공!",
  "weekly.end.wonHard": "어려움 도전 성공!",
  "weekly.end.held": "{place}/{of}층에서 에코에게 막혔어요",
  "weekly.end.again": "다시 도전",
  "weekly.end.floors": "클리어한 층",
  "weekly.end.prize": "이번 주 보상",
  "weekly.end.saved": "계정에 저장했어요.",
  "weekly.end.saveFailed": "일부 층을 저장하지 못해서 보상이 아직 없어요.",
  "weekly.end.weeks": "완료한 주",
  "weekly.end.next": "{place}층 보상은 {coins}코인, 일주일에 한 번이에요.",
  "weekly.end.mark": "이번 주 어려움 표시 획득!",
};
export default lines;
