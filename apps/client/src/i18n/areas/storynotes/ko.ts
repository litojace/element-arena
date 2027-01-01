/** Korean: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { storynotes } from "./en";

const lines: Lines<typeof storynotes> = {
  "storynotes.button": "음 연주하기",
  "storynotes.close": "음 넣어두기",
  "storynotes.aria": "키퍼의 음",
  "storynotes.hearers": "듣는 사람",
  "storynotes.hearers.party": "파티",
  "storynotes.hearers.plaza": "광장 전체",
  "storynotes.hearers.solo": "아직 파티가 없어서 나만 들려요. 마음껏 연습해요!",
  "storynotes.setting": "다른 사람의 음",
  "storynotes.setting.note": "광장 분수에서 다른 사람이 연주하는 음 듣기",
  "storynotes.locked":
    "'{note}' 음은 {name} 거예요. 그 챕터의 마지막 스테이지를 이기면 빌릴 수 있어요.",
  "storynotes.locked.finale": "높은 '{note}'는 이야기 맨 끝에서 기다려요.",
  "storynotes.whole": "음계 완성! {names}, 브라보!",
  "storynotes.whole.solo":
    "혼자서 음계 완성! 친구랑 하면 분수가 더 오래 연주해요.",
  "storynotes.prize.card": "광장 분수에서 연주하는 '{note}' 음",
  "storynotes.prize.won": "'{note}' 음 획득! 광장 분수에서 연주해 봐요",
  "storynotes.name.do": "도",
  "storynotes.name.re": "레",
  "storynotes.name.mi": "미",
  "storynotes.name.fa": "파",
  "storynotes.name.sol": "솔",
  "storynotes.name.la": "라",
  "storynotes.name.ti": "시",
  "storynotes.name.high-do": "도",
};
export default lines;
