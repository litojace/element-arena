/** Korean: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { storykeepers } from "./en";

const lines: Lines<typeof storykeepers> = {
  "keepers.say.grumblecrag": "흥. 여긴 내 자리다.",
  "keepers.say.tidewyrm": "어명이다: 거품 더!",
  "keepers.say.gloomshade": "불렀어? …렀어? …어?",
  "keepers.say.somnara": "음냐… 간식 있어? …쿨쿨",
  "keepers.say.prismatail": "사진은 안 돼, 달링. 그래, 한 장만.",
  "keepers.say.emberwing": "나 못 잡겠지롱! 깔깔!",
  "keepers.say.fizz": "안녕!! 안녕안녕!",
  "keepers.say.crackle": "…안녕. 끝.",
  // What a twin says when it was the other that was tapped.
  "keepers.aside.fizz": "다음은 나! 나나나!",
  "keepers.aside.crackle": "그래, Fizz랑 놀아.",

  "keepers.pick.title": "키퍼",
  "keepers.pick.note": "탭해서 내보내거나 다시 불러와요",
  "keepers.pick.home": "{name}, 내 아지트에 있음",
  "keepers.pick.waiting": "{name}, 새 친구, 불러주길 기다리는 중",
  "keepers.pick.away": "{name}, 산책 중",
  "keepers.pick.locked": "{name}, 아직 친구 아님",
  "keepers.pick.how": "스토리에서 {name}에게 이기면 바로 이사 와요!",
  "keepers.pick.failed": "{name}에게 안 들렸나 봐요. 다시 해볼까요?",
  "keepers.prize.kind": "아지트 친구",
  "keepers.prize.card": "{name} 내 아지트로 이사",
  "keepers.prize.won": "{name}, 내 아지트로 이사 완료!",
  "keepers.prize.waits": "{name}, 이제 친구예요! 내 아지트에서 불러주세요",
};
export default lines;
