/** Simplified Chinese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { storykeepers } from "./en";

const lines: Lines<typeof storykeepers> = {
  "keepers.say.grumblecrag": "哼。这地方归我了。",
  "keepers.say.tidewyrm": "朕有旨：多来点泡泡！",
  "keepers.say.gloomshade": "你叫我？…叫我？…我？",
  "keepers.say.somnara": "唔…有零食吗？…呼噜",
  "keepers.say.prismatail": "别拍啦，亲爱的。好吧，就一张。",
  "keepers.say.emberwing": "够不着我吧！嘿嘿！",
  "keepers.say.fizz": "嗨！！嗨嗨嗨！",
  "keepers.say.crackle": "……嗨。就这样。",
  // What a twin says when it was the other that was tapped.
  "keepers.aside.fizz": "下一个点我！我我我！",
  "keepers.aside.crackle": "对，去烦 Fizz 吧。",

  "keepers.pick.title": "守音兽",
  "keepers.pick.note": "点一下，让它出门或回家",
  "keepers.pick.home": "{name}，在你的小窝里",
  "keepers.pick.waiting": "{name}，新朋友，等着进门",
  "keepers.pick.away": "{name}，出门溜达了",
  "keepers.pick.locked": "{name}，还没成为朋友",
  "keepers.pick.how": "在剧情模式打败{name}，它就搬来住！",
  "keepers.pick.failed": "{name}没听见，再试一次？",
  "keepers.prize.kind": "小窝伙伴",
  "keepers.prize.card": "{name}会搬进你的小窝",
  "keepers.prize.won": "{name}刚搬进你的小窝啦！",
  "keepers.prize.waits": "{name}成为你的朋友啦！去“我的小窝”叫它进来吧",
};
export default lines;
