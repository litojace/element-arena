/** Japanese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { party } from "./en";

const lines: Lines<typeof party> = {
  "party.note.paid": "今日はじめてのフレンドとの勝利！",
  "party.note.already":
    "またフレンドと勝ったね！今日の{n}コインは受け取り済み、また明日ね。",
  "party.note.guest":
    "いまはゲストでプレイ中。アカウントを保存すると、毎日フレンドとの初勝利で{n}コインもらえるよ。",
  "party.note.no-friend":
    "おたがいフレンドになると、次から{n}コインもらえるよ。",
  "party.note.sat-out":
    "今回はあまり出番がなかったね。次はボスを攻撃するか仲間を復活させて{n}コインをゲットしよう。",
  "party.note.friend-guest":
    "フレンドはゲストでプレイ中。アカウントを保存したら、いっしょに勝って{n}コインもらえるよ。",
  "party.note.friend-sat-out":
    "今回はフレンドの出番があまりなかったね。次はいっしょに戦って{n}コインをゲットしよう。",

  "party.card.label": "フレンドと勝つ",
  "party.card.kicker": "フレンドと",
  "party.card.today": "今日のフレンドとの初勝利",
  "party.card.how": "いっしょにレイドかSpireのフロアをクリアしよう。",
  "party.card.done": "今日はフレンドと勝ったよ！",
  "party.card.tomorrow": "明日また{n}コイン。",
  "party.card.play": "レイド",
  "party.card.rewards": "フレンドと勝ってもらえるものを全部見る",
  "party.card.next": "次は：{reward}",
  "party.card.all": "ごほうびを全部集めたよ！",
  "party.card.earned": "獲得済み",
  "party.card.rule": "おたがいフレンドで、ふたりとも戦いに参加すると数えるよ。",

  "party.goal.days.one": "フレンドと勝つ",
  "party.goal.days.other": "別々の{n}日にフレンドと勝つ",
  "party.goal.friends": "フレンド{n}人といっしょに勝つ",
  "party.goal.floor": "フレンドとSpireの{n}階をクリア",
  "party.goal.bosses": "フレンドとレイドボス{n}体を全部倒す",
};
export default lines;
