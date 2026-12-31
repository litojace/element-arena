/** Simplified Chinese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { storynotes } from "./en";

const lines: Lines<typeof storynotes> = {
  "storynotes.button": "奏响音符",
  "storynotes.close": "收起音符",
  "storynotes.aria": "守护者的音符",
  "storynotes.locked":
    "{note} 是 {name} 的音符。通关那一章的最后一关就能借来用。",
  "storynotes.locked.finale": "高音 {note} 在故事的最后等着你。",
  "storynotes.whole": "整个音阶齐了！{names}，太绝了！",
  "storynotes.whole.solo": "一个人奏完整个音阶！叫上朋友，喷泉还会演得更久。",
  "storynotes.prize.card": "音符 {note}，可在广场喷泉奏响",
  "storynotes.prize.won": "音符 {note} 归你了，去广场喷泉奏响吧",
  "storynotes.name.do": "DO",
  "storynotes.name.re": "RE",
  "storynotes.name.mi": "MI",
  "storynotes.name.fa": "FA",
  "storynotes.name.sol": "SOL",
  "storynotes.name.la": "LA",
  "storynotes.name.ti": "TI",
  "storynotes.name.high-do": "DO",
};
export default lines;
