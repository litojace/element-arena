/** Japanese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { storykeepers } from "./en";

const lines: Lines<typeof storykeepers> = {
  "keepers.say.grumblecrag": "フン。ここはワシの場所だ。",
  "keepers.say.tidewyrm": "王の命令：あわをもっと！",
  "keepers.say.gloomshade": "呼んだ？…んだ？…だ？",
  "keepers.say.somnara": "むにゃ…おやつある？…すぴー",
  "keepers.say.prismatail": "撮影はダメよ、ダーリン。…一枚だけね。",
  "keepers.say.emberwing": "とどかないよーだ！ケケッ！",
  "keepers.say.fizz": "やっほー！！ねえねえ！",
  "keepers.say.crackle": "…やほ。以上。",
  // What a twin says when it was the other that was tapped.
  "keepers.aside.fizz": "つぎこっち！こっちこっち！",
  "keepers.aside.crackle": "そうそう、Fizzと遊んでて。",

  "keepers.pick.title": "キーパー",
  "keepers.pick.note": "タップでおでかけ・ただいまを切りかえ",
  "keepers.pick.home": "{name}：アジトにいるよ",
  "keepers.pick.waiting": "{name}：新しい友だち、よばれるのを待ってるよ",
  "keepers.pick.away": "{name}：おさんぽ中",
  "keepers.pick.locked": "{name}：まだ友だちじゃない",
  "keepers.pick.how": "ストーリーで{name}に勝つと、引っこしてくるよ！",
  "keepers.pick.failed": "{name}に聞こえなかったみたい。もう一回？",
  "keepers.prize.kind": "アジトのなかま",
  "keepers.prize.card": "{name}がアジトに引っこしてくる",
  "keepers.prize.won": "{name}がアジトに引っこしてきた！",
  "keepers.prize.waits":
    "{name}と友だちになった！「マイアジト」からよんであげて",
};
export default lines;
