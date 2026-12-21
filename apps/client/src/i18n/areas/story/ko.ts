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
  "story.line.formsAgain":
    "그게 그들 위로 떨어진다. 그들이 일어서자, 다시 생겨난다.",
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
  "story.goal.hazardHits": "필드 함정에 최대 {n}번만 맞기",
  "story.goal.hazardNone": "필드 함정에 한 번도 안 맞기",
  "story.goal.hazardOnEnemy": "필드 함정으로 적 {n}회 맞히기",
  "story.goal.pillars": "돌진을 기둥에 {n}번 부딪히게 하기",
  "story.goal.dodgeBorrowed": "엘리트의 빌린 기술에 안 맞기",
  "story.goal.championOf": "{names}(으)로 승리",
};
export default lines;
