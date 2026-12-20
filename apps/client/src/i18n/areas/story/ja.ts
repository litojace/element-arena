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

  "story.keeper.holding": "{title} · 踏ん張り中",
  "story.line.notLooking": "もう、きみを見ていない。",
  "story.line.formsAgain":
    "それは彼らの上に落ちた。立ち上がると、また形になる。",
  "story.line.scootOver": "Wombolder：ちょっと詰めて。",
  "story.line.sitsDown": "Cragmuffは座りこんだ。",
  "story.line.terradonBlocks": "Terradon：うむ。任せよ。",
  "story.line.wombolderRams": "Wombolder：柱！もらった！",
  "story.title.ally": "味方",
  "story.echo.name": "{name}のエコー",
  "story.rule.noUltimate": "ここでは必殺技なし。しーっ、山を起こさないで。",
};
export default lines;
