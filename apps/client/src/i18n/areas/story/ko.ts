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
  "story.ch1.opening.road":
    "돌양털 골짜기. 동쪽 길이 막혔어요. 바위 하나 때문에요.",
  "story.ch1.opening.newOnes":
    "처음 보는 얼굴이네요. 신입은 한판 붙는 게 예의예요.",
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
};
export default lines;
