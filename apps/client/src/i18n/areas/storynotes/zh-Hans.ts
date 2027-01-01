/** Simplified Chinese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { storynotes } from "./en";

const lines: Lines<typeof storynotes> = {
  "storynotes.button": "奏响音符",
  "storynotes.close": "收起音符",
  "storynotes.aria": "守音兽的音符",
  "storynotes.hearers": "谁能听到",
  "storynotes.hearers.party": "队伍",
  "storynotes.hearers.plaza": "整个广场",
  "storynotes.hearers.solo": "还没有队伍，只有你自己听得到，放心练吧！",
  "storynotes.setting": "其他玩家的音符",
  "storynotes.setting.note": "听到别人在广场喷泉边的演奏",
  "storynotes.locked":
    "{note} 是 {name} 的音符。通关那一章的最后一关就能借来用。",
  "storynotes.locked.finale": "高音 {note} 在故事的最后等着你。",
  "storynotes.whole": "整个音阶齐了！{names}，真棒！",
  "storynotes.whole.solo": "一个人奏完整个音阶！叫上朋友，喷泉还会演得更久。",
  "storynotes.prize.card": "音符 {note}，可在广场喷泉奏响",
  "storynotes.prize.won": "音符 {note} 归你了，去广场喷泉奏响吧",
  "storynotes.name.do": "哆",
  "storynotes.name.re": "来",
  "storynotes.name.mi": "咪",
  "storynotes.name.fa": "发",
  "storynotes.name.sol": "索",
  "storynotes.name.la": "拉",
  "storynotes.name.ti": "西",
  "storynotes.name.high-do": "哆",
};
export default lines;
