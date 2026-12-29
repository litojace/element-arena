/** Japanese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { weekly } from "./en";

const lines: Lines<typeof weekly> = {
  "weekly.tab": "週替わり",
  "weekly.kicker": "週替わりチャレンジ",
  "weekly.every": "毎週月曜に新ルール",
  "weekly.rule.zoomies.name": "ダッシュ祭り",
  "weekly.rule.zoomies.line":
    "ダッシュがほぼすぐ戻るけど、体力は半分。止まらず駆け抜けて！",
  "weekly.rule.big-friends.name": "でっかいお友だち",
  "weekly.rule.big-friends.line":
    "エコーが特大でのっそり、しかもタフ。当てやすいけど、ハグは危険。",
  "weekly.rule.ult-oclock.name": "必殺技タイム",
  "weekly.rule.ult-oclock.line":
    "必殺技のたまる速さが{ult}倍、エコーは少しだけタフ。いつでも必殺技の時間だよ。",
  "weekly.rule.glass-day.name": "ガラスの日",
  "weekly.rule.glass-day.line":
    "キミもエコーも、攻撃がぐっと痛くなる。まばたき禁止。",
  "weekly.rule.snack-attack.name": "もぐもぐアタック",
  "weekly.rule.snack-attack.line":
    "攻撃を当てると回復するけど、体力は少なめ。もぐもぐし続けて！",
  "weekly.rule.button-mash.name": "ボタン連打",
  "weekly.rule.button-mash.line":
    "スキルが半分の時間で戻るけど、威力は少し控えめ。連打しちゃおう。",
  "weekly.rule.bubble-wrap.name": "プチプチ",
  "weekly.rule.bubble-wrap.line":
    "攻撃は強くなるけど、エコーは登場から{guard}秒シールドつき。プチッと消えるまで待とう！",
  "weekly.rule.rush-hour.name": "ラッシュアワー",
  "weekly.rule.rush-hour.line": "エコーは速いけど、倒しやすい。混雑に注意！",
  "weekly.floors": "5フロア · {zone}",
  "weekly.place": "{place}階",
  "weekly.placeLabel": "{of}階中{place}階、{name}、{state}",
  "weekly.captain": "隊長",
  "weekly.once": "報酬はそれぞれ週に1回。ノーマルでもハードでもOK。",
  "weekly.allDone": "今週の報酬はぜんぶゲット。月曜の新ルールでまたね！",
  "weekly.weeks": "クリアした週",
  "weekly.weeksDone.one": "{n}週クリア",
  "weekly.weeksDone.other": "{n}週クリア",
  "weekly.next.one": "あと{n}週で称号ゲット",
  "weekly.next.other": "あと{n}週で称号ゲット",
  "weekly.level": "難易度",
  "weekly.normal": "ノーマル",
  "weekly.hard": "ハード",
  "weekly.hard.how":
    "ハードはエコーが強くなって、報酬は同じ。やりきった証のマークがつくよ。",
  "weekly.hard.locked": "挑戦で{floor}階をクリアするとハードが開くよ。",
  "weekly.hard.done": "今週はハードもクリア",
  "weekly.hard.weeks.one": "ハードを{n}週クリア",
  "weekly.hard.weeks.other": "ハードを{n}週クリア",
  "weekly.start.solo": "チャレンジ開始",
  "weekly.start.party": "パーティーで挑戦",
  "weekly.note.solo": "ソロ · 約10分",
  "weekly.note.seats": "{size}/{seats}人 · 約10分",
  "weekly.note.room": "最大{seats}人の部屋 · 約10分",
  "weekly.loss":
    "もう一度負けると挑戦は終了。クリアした階の報酬は残るし、今週中なら何度でも挑めるよ。",
  "weekly.brief.label": "チャレンジの説明",
  "weekly.brief.ready": "準備OK — チャレンジスタート",
  "weekly.room": "週替わりチャレンジ · {rule}",
  "weekly.end.won": "チャレンジ達成！",
  "weekly.end.wonHard": "ハードチャレンジ達成！",
  "weekly.end.held": "エコーが{place}/{of}階を守り抜いた",
  "weekly.end.again": "もう一度挑戦",
  "weekly.end.floors": "クリアした階",
  "weekly.end.prize": "今週の報酬",
  "weekly.end.saved": "アカウントに保存したよ。",
  "weekly.end.saveFailed":
    "一部の階を保存できなくて、報酬がまだ届いていないよ。",
  "weekly.end.weeks": "クリアした週",
  "weekly.end.next": "{place}階の報酬は{coins}コイン。週に1回もらえるよ。",
  "weekly.end.mark": "今週のハードマークをゲット！",
};
export default lines;
