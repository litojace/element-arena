/** Japanese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { training } from "./en";

const lines: Lines<typeof training> = {
  "training.skip": "スキップ",
  "training.count": "ステップ {n}/{total}",
  "training.loading": "トレーニング",
  "training.move.touch": "ここで親指をスライド。金色の光まで歩こう！",
  "training.move.keys": "{keys} で歩くよ。金色の光へ行こう！",
  "training.move.touch.idle":
    "画面の左側ならどこでもOK。触れてスライドしてね。",
  "training.move.keys.idle": "{keys} を押し続けてね。光は真ん中だよ。",
  "training.attack.before": "Glacelleが遊びたいみたい！",
  "training.attack.touch": "このボタンを長押し！火をどんどん投げよう！",
  "training.attack.keys": "{key} を長押し！火をどんどん投げよう！",
  "training.coals.touch": "タップ！Glacelleの足元を熱くしよう！",
  "training.coals.keys": "{key} を押そう！Glacelleの足元を熱くするよ！",
  "training.mortar.touch": "次はタップ！熱い炭の上だと栗がもっと痛い！",
  "training.mortar.keys": "次は {key}！熱い炭の上だと栗がもっと痛い！",
  "training.curtain.touch": "氷が飛んでくる！タップで火の壁を出そう！",
  "training.curtain.keys": "氷が飛んでくる！{key} で火の壁を出そう！",
  "training.dash.touch": "氷で固まっちゃう！タップしてダッシュ！",
  "training.dash.keys": "氷で固まっちゃう！{key} でダッシュ！",
  "training.ultimate.touch": "必殺技が満タン！タップで栗の嵐だ！",
  "training.ultimate.keys": "必殺技が満タン！{key} で栗の嵐だ！",
  "training.finish": "きみの番！覚えた技を全部使おう！",
  "training.finish.idle": "通常攻撃を長押ししてね。狙いは自動だよ。",
  "training.idle.touch": "金色の輪のボタンをタップしてね。",
  "training.idle.keys": "{key} を押すと続くよ。",
  "training.letGo": "はなして！",
  "training.ask.kicker": "トレーニング",
  "training.ask.title": "トレーニングをスキップする？",
  "training.ask.text": "移動、攻撃、スキル、ダッシュのやり方はもう分かる？",
  "training.ask.coins": "最後までやると",
  "training.ask.stay": "続ける",
  "training.ask.skip": "スキップ",
  "training.end.title": "準備ばっちり！",
  "training.end.line": "これでボタンは全部。Glacelleはもう再戦したいって。",
  "training.end.coins": "トレーニング完了",
  "training.end.pick": "キャラを選ぶ",
  "training.end.lobby": "ロビーへ戻る",
  "training.end.again": "もう一度",
  "training.locked":
    "先にトレーニングを終えよう。そのあと好きなキャラを選べるよ！",
  "training.help": "トレーニングをプレイ",
};
export default lines;
