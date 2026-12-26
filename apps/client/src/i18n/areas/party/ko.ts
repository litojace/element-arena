/** Korean: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { party } from "./en";

const lines: Lines<typeof party> = {
  "party.note.paid": "오늘 친구와 거둔 첫 승리예요!",
  "party.note.already":
    "친구와 또 이겼네요! 오늘의 {n}코인은 이미 받았어요. 내일 또 만나요.",
  "party.note.guest":
    "지금은 게스트로 플레이 중이에요. 계정을 저장하면 매일 친구와의 첫 승리로 {n}코인을 받아요.",
  "party.note.no-friend": "서로 친구로 추가하면 다음부터 {n}코인을 받아요.",
  "party.note.sat-out":
    "이번엔 나설 틈이 별로 없었네요. 다음엔 보스를 때리거나 팀원을 부활시키고 {n}코인을 받아요.",
  "party.note.friend-guest":
    "친구가 게스트로 플레이 중이에요. 친구가 계정을 저장하면 함께 이길 때 {n}코인을 받아요.",
  "party.note.friend-sat-out":
    "이번엔 친구가 나설 틈이 별로 없었네요. 다음엔 나란히 싸우고 {n}코인을 받아요.",

  "party.card.label": "친구와 함께 승리",
  "party.card.kicker": "친구와 함께",
  "party.card.today": "오늘 친구와의 첫 승리",
  "party.card.how": "함께 레이드나 Spire 한 층을 클리어해요.",
  "party.card.done": "오늘 친구와 이겼어요!",
  "party.card.tomorrow": "내일 {n}코인이 또 있어요.",
  "party.card.play": "레이드",
  "party.card.rewards": "친구와 이기면 받는 보상 모두 보기",
  "party.card.next": "다음: {reward}",
  "party.card.all": "모든 보상을 다 모았어요!",
  "party.card.earned": "획득함",
  "party.card.rule": "서로 친구이고 둘 다 함께 싸워야 인정돼요.",

  "party.goal.days.one": "친구와 이기기",
  "party.goal.days.other": "서로 다른 {n}일에 친구와 이기기",
  "party.goal.friends": "친구 {n}명과 함께 이기기",
  "party.goal.floor": "친구와 Spire {n}층 클리어",
  "party.goal.bosses": "친구와 레이드 보스 {n}마리 모두 물리치기",
};
export default lines;
