/** Japanese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { story } from "./en";

const lines: Lines<typeof story> = {
  "story.comic.label": "ストーリー",
  "story.comic.skip": "スキップ",
  "story.comic.auto": "オート",
  "story.comic.back": "戻る",
  "story.comic.next": "次へ",
  "story.comic.you": "あなた",

  "story.ch1.kicker": "第1章",
  "story.ch1.title": "山はたのまない",
  "story.ch1.opening.road": "ストーンウール谷。東への道はふさがってる。岩で。",
  "story.ch1.opening.newOnes": "見ない顔だね。新入りはまず一勝負。礼儀だよ。",
  "story.ch1.opening.bringIt": "かかってきな。",
  "story.ch1.opening.rockOkay": "…その岩、大丈夫？",
  "story.ch1.opening.itsFine": "あれはTerradon。平気だよ。二百年ずっと平気。",

  "story.rule.noUltimate": "ここでは必殺技なし。しーっ、山を起こさないで。",
};
export default lines;
