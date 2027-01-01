/** Japanese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { storynotes } from "./en";

const lines: Lines<typeof storynotes> = {
  "storynotes.button": "音を鳴らす",
  "storynotes.close": "音をしまう",
  "storynotes.aria": "キーパーの音",
  "storynotes.hearers": "聞こえる人",
  "storynotes.hearers.party": "パーティー",
  "storynotes.hearers.plaza": "プラザ全体",
  "storynotes.hearers.solo":
    "パーティーがないので、聞こえるのは自分だけ。練習し放題！",
  "storynotes.setting": "ほかの人の音",
  "storynotes.setting.note": "プラザの噴水でほかの人が鳴らす音を聞く",
  "storynotes.locked":
    "「{note}」は{name}の音。その章の最後のステージに勝つと借りられるよ。",
  "storynotes.locked.finale":
    "高い「{note}」は、物語のいちばん最後で待ってるよ。",
  "storynotes.whole": "音階コンプリート！{names}、ブラボー！",
  "storynotes.whole.solo":
    "ひとりで音階コンプリート！友だちとなら、噴水はもっと長く演奏するよ。",
  "storynotes.prize.card": "プラザの噴水で鳴らせる「{note}」の音",
  "storynotes.prize.won": "「{note}」の音をゲット！プラザの噴水で鳴らそう",
  "storynotes.name.do": "ド",
  "storynotes.name.re": "レ",
  "storynotes.name.mi": "ミ",
  "storynotes.name.fa": "ファ",
  "storynotes.name.sol": "ソ",
  "storynotes.name.la": "ラ",
  "storynotes.name.ti": "シ",
  "storynotes.name.high-do": "ド",
};
export default lines;
