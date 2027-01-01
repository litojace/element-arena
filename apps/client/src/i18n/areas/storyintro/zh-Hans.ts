/** Simplified Chinese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { storyintro } from "./en";

const lines: Lines<typeof storyintro> = {
  "storyintro.card.chapter": "第{n}章",
  "storyintro.card.stage": "第{n}关",
  "storyintro.card.at": "第{n}章 · 第{stage}关",
  "storyintro.card.stars": "{won}/{of} 颗星",
  "storyintro.card.invite": "外面好像有个音跑调了。",
  "storyintro.card.next": "第{n}章开放了",
  "storyintro.card.done": "全部看完啦",
  "storyintro.card.done.line": "新章节敬请期待",
  "storyintro.results": "不知道哪里，有个音刚刚跑调了。",
  "storyintro.quip": "你听见没？有个音跑调啦。",
  "storyintro.film.world": "整个世界，都哼着同一首歌。",
  "storyintro.film.sea": "大海会唱。",
  "storyintro.film.soup": "汤也会唱。",
  "storyintro.film.seven": "七只守音兽，一只守一个音。",
  "storyintro.film.wrong": "后来，有一个音错了。",
  "storyintro.film.sheep": "不是那只羊。这次真不是。",
  "storyintro.film.off": "于是你包好点心，出发去看看。",
  "storyintro.skip": "点一下跳过",
  "storyintro.kicker": "全新剧情模式",
  "storyintro.first": "第1章 · {title}",
  "storyintro.start": "开始第1章",
  "storyintro.lobby": "回大厅",
};
export default lines;
