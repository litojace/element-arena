/** Japanese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { rankings } from "./en";

const lines: Lines<typeof rankings> = {
  "rankings.pages": "ランキングの種類",
  "rankings.page.mine": "マイランク",
  "rankings.page.pvp": "対戦",
  "rankings.page.spire": "Spire",
  "rankings.page.fishing": "釣り",
  "rankings.page.together": "いっしょに",
  "rankings.page.kindness": "やさしさ",
  "rankings.views": "表示するもの",
  "rankings.view.ladder": "ランク",
  "rankings.view.friends": "フレンド",
  "rankings.unit.spire": "{n}階",
  "rankings.unit.fishing.one": "{n}種類",
  "rankings.unit.fishing.other": "{n}種類",
  "rankings.unit.together.one": "{n}日",
  "rankings.unit.together.other": "{n}日",
  "rankings.unit.kindness.one": "{n}人",
  "rankings.unit.kindness.other": "{n}人",
  "rankings.unit.matches.one": "{n}試合",
  "rankings.unit.matches.other": "{n}試合",
  "rankings.unit.wins.one": "{n}勝",
  "rankings.unit.wins.other": "{n}勝",
  "rankings.none": "まだなし",
  "rankings.next": "あと{n}で{rank}",
  "rankings.top": "最高ランク！もう登る先がないよ",
  "rankings.progress": "次のランクまで",
  "rankings.gives.title": "バッジ + 称号",
  "rankings.rank.good-egg": "いい子",
  "rankings.rank.besties-frame": "親友",
  "rankings.rank.high-five-finale": "ハイタッチ",
  "rankings.together.days": "フレンドと勝った日",
  "rankings.kindness.note":
    "あなたを称賛してくれた人の数。ここでは誰とも比べないよ。",
  "rankings.board": "あなたとフレンド",
  "rankings.catch": "あと{n}で{name}に追いつく",
  "rankings.board.empty": "このボードにフレンドはまだいないよ",
  "rankings.board.empty.note": "誰かを誘って、のぼり比べしよう。",
  "rankings.loading": "ランクを集計中",
  "rankings.problem": "ランクを読み込めなかったよ",
  "rankings.failed":
    "ランクを集計できなかったよ。少ししてからもう一度試してね。",
};
export default lines;
