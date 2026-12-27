/** Japanese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { storyintro } from "./en";

const lines: Lines<typeof storyintro> = {
  "storyintro.card.chapter": "第{n}章",
  "storyintro.card.stage": "{chapter}-{n}",
  "storyintro.card.at": "第{n}章 · ステージ{stage}",
  "storyintro.card.stars": "スター {won}/{of}",
  "storyintro.card.invite": "どこかで音がずれてる。",
  "storyintro.card.next": "第{n}章オープン",
  "storyintro.card.done": "ぜんぶクリア！",
  "storyintro.card.done.line": "新しい章も近日公開",
  "storyintro.results": "どこかで今、音がひとつずれた。",
  "storyintro.quip": "今の聞こえた？音、ずれてるよね。",
  "storyintro.film.world": "この世界はみんな、ひとつの歌を口ずさんでる。",
  "storyintro.film.seven": "七人のキーパー。七つの音。",
  "storyintro.film.wrong": "ある日、ひとつの音がまちがった。",
  "storyintro.skip": "タップでスキップ",
  "storyintro.kicker": "新ストーリーモード",
  "storyintro.first": "第1章 · {title}",
  "storyintro.start": "第1章をはじめる",
  "storyintro.lobby": "ロビーへ",
};
export default lines;
