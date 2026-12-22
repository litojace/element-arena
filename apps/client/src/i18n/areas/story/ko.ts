/** Korean: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { story } from "./en";

const lines: Lines<typeof story> = {
  "story.comic.label": "스토리",
  "story.comic.skip": "건너뛰기",
  "story.comic.auto": "자동",
  "story.comic.back": "이전",
  "story.comic.next": "다음",
  "story.comic.you": "나",

  "story.ch1.kicker": "1장",
  "story.ch1.title": "산은 부탁하지 않아요",
  "story.ch1.opening.place": "돌양털 골짜기.",
  "story.ch1.opening.came":
    "콜로세움 보러 왔는데 길이 막혔어요. 바위 하나 때문에요.",
  "story.ch1.opening.newOnes":
    "처음 보는 얼굴이네요. 신입은 한판 붙는 게 예의예요.",
  "story.ch1.opening.premise": "부딪혀 봐야 서로의 음이 들려요. 그러니까요.",
  "story.ch1.opening.bringIt": "덤벼요!",
  "story.ch1.opening.rockOkay": "…저 바위, 괜찮아요?",
  "story.ch1.opening.itsFine":
    "저건 Terradon이에요. 괜찮아요. 이백 년째 괜찮아요.",

  "story.keeper.holding": "{title} · 버티는 중",
  "story.line.notLooking": "이제 너를 보고 있지 않아.",
  "story.line.roomForOne": "Terradon: …한 명 더 들어올 자리 있다.",
  "story.line.comingOrWhat": "Wombolder: 올 거야, 말 거야?",
  "story.line.meteorShare": "Terradon: 음. 무겁군. 나눠 들까?",
  "story.line.meteorSquish": "Wombolder: 원이다! 다들 꽉 붙어!",
  "story.line.scootOver": "Wombolder: 좀 비켜 봐.",
  "story.line.sitsDown": "Cragmuff가 털썩 앉는다.",
  "story.line.terradonBlocks": "Terradon: 음. 맡겨라.",
  "story.line.wombolderRams": "Wombolder: 기둥! 내 거!",
  "story.title.ally": "아군",
  "story.echo.name": "{name} 에코",
  "story.rule.noUltimate": "이 스테이지는 궁극기 금지. 쉿, 산을 깨우지 마.",

  "story.result.kicker": "스토리 · {chapter}장 · {stage}",
  "story.stage.main": "스테이지 {n}",
  "story.stage.side": "서브 스테이지 {n}",
  "story.stage.encore": "{stage} · Encore",
  "story.result.cleared": "스테이지 클리어!",
  "story.result.lost": "이번엔 아쉽네.",
  "story.result.saving": "별 저장 중…",
  "story.result.saved": "별 저장 완료.",
  "story.result.lostNote": "잃은 건 없어. 언제든 다시 도전해.",
  "story.result.unavailable":
    "이번엔 별을 저장하지 못했어. 다시 이기면 남길 수 있어.",
  "story.result.new": "NEW",
  "story.result.time": "시간 {time}",
  "story.result.firstClear": "첫 클리어",
  "story.result.xp": "+{n} XP",
  "story.result.again": "다시 하기",
  "story.result.leave": "나가기",
  "story.result.stars": "별 {n}/3",
  "story.goal.clear": "스테이지 클리어",
  "story.goal.under": "{s}초 안에 승리",
  "story.goal.lastWaveUnder": "마지막 웨이브를 {s}초 안에 처치",
  "story.goal.eachWaveUnder": "모든 웨이브를 {s}초 안에 처치",
  "story.goal.noDown": "한 번도 쓰러지지 않기",
  "story.goal.teamNoDown": "우리 편 아무도 쓰러지지 않기",
  "story.goal.allyNoDown": "{names} 쓰러지지 않게 하기",
  "story.goal.everyRound": "모든 라운드 승리",
  "story.goal.roundAbove": "체력 {pct}% 초과로 한 라운드 승리",
  "story.goal.roundFromBelow": "체력 {pct}% 미만에서 한 라운드 승리",
  "story.goal.allKos": "한 라운드에 적을 전부 직접 쓰러뜨리기",
  "story.goal.roundsOnCircle": "모든 라운드를 원 점령으로 승리",
  "story.goal.ultimate": "궁극기 {n}회 적중",
  "story.goal.teamUltimates": "우리 편 모두 궁극기를 맞힌 라운드 승리",
  "story.goal.noUltimate": "궁극기 없이 승리",
  "story.goal.hazardHits.one": "필드 함정에 최대 1번만 맞기",
  "story.goal.hazardHits.other": "필드 함정에 최대 {n}번만 맞기",
  "story.goal.hazardNone": "필드 함정에 한 번도 안 맞기",
  "story.goal.hazardOnEnemy": "필드 함정으로 적 {n}회 맞히기",
  "story.goal.pillars": "돌진을 기둥에 {n}번 부딪히게 하기",
  "story.goal.dodgeBorrowed": "엘리트의 빌린 기술에 안 맞기",
  "story.goal.championOf": "{names}(으)로 승리",

  // Knockout finishes.
  "shop.preview.kind.knockout": "KO 연출",
  "shop.reward.woolly-boulder-finish": "복슬 바위",
  "shop.reward.woolly-boulder-finish.text":
    "KO시키면 복슬복슬한 바위가 떨어져요. 거의 다 털인데 Cragmuff는 산이라고 우겨요",
  "shop.reward.royal-bubble-finish": "로열 버블",
  "shop.reward.royal-bubble-finish.text":
    "KO시키면 왕명에 따라 거품이 상대를 들어 올리고 퐁 터져요. Tidelotl은 퍼레이드래요",
  "shop.reward.copycat-splat-finish": "짝퉁냥 철퍼덕",
  "shop.reward.copycat-splat-finish.text":
    "KO시키면 잉크 고양이 셋이 튀어나와 포즈를 잡아요. Inkpurr는 진짜는 없다고 맹세해요",
  "shop.reward.nap-time-finish": "낮잠 시간",
  "shop.reward.nap-time-finish.text":
    "KO시키면 방석과 이불, 작은 코골이까지 챙겨 줘요. Snoozaku는 이게 힐링이래요",
  "shop.reward.curtain-call-finish": "커튼콜",
  "shop.reward.curtain-call-finish.text":
    "KO시키면 무지개와 조명, 장미가 쏟아져요. Prismell은 퇴장에도 박수가 필요하대요",
  "shop.reward.lights-out-finish": "소등 시간",
  "shop.reward.lights-out-finish.text":
    "KO시키면 작은 등불이 촛불처럼 후 불어 꺼요. Lumiwick은 소원을 빌래요",
  "shop.reward.bad-hair-day-finish": "폭탄 머리",
  "shop.reward.bad-hair-day-finish.text":
    "KO시키면 쌍둥이가 새 머리를 해 줘요. 공짜예요, 전기만 조금 들어요",
  "fighters.slot.knockout": "KO",
  "fighters.slot.none.knockout": "KO 연출 없음",
  "fighters.wardrobe.emptyStory":
    "스토리 모드에서 얻어요. 챕터의 별을 전부 모으면 그 키퍼의 KO 연출이 와요.",
  "results.slot.knockout": "KO 연출",
};
export default lines;
