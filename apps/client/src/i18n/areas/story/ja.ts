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
  "story.ch1.opening.place": "ストーンウール谷。",
  "story.ch1.opening.came":
    "闘技場が目当てで来た。でも道はふさがってる。岩で。",
  "story.ch1.opening.newOnes": "見ない顔だね。新入りはまず一勝負。礼儀だよ。",
  "story.ch1.opening.premise": "ぶつからなきゃ、音は聞こえない。そういうこと。",
  "story.ch1.opening.bringIt": "かかってきな。",
  "story.ch1.opening.rockOkay": "…その岩、大丈夫？",
  "story.ch1.opening.itsFine": "あれはTerradon。平気だよ。二百年ずっと平気。",

  "story.keeper.holding": "{title} · 踏ん張り中",
  "story.line.notLooking": "もう、きみを見ていない。",
  "story.line.roomForOne": "Terradon：…あと一人、入れるぞ。",
  "story.line.comingOrWhat": "Wombolder：来るの？来ないの？",
  "story.line.meteorShare": "Terradon：うむ。重い。分け合うか？",
  "story.line.meteorSquish": "Wombolder：円だ！みんなギュッと！",
  "story.line.scootOver": "Wombolder：ちょっと詰めて。",
  "story.line.sitsDown": "Cragmuffは座りこんだ。",
  "story.line.terradonBlocks": "Terradon：うむ。任せよ。",
  "story.line.wombolderRams": "Wombolder：柱！もらった！",
  "story.title.ally": "味方",
  "story.echo.name": "{name}のエコー",
  "story.rule.noUltimate": "ここでは必殺技なし。しーっ、山を起こさないで。",

  "story.result.kicker": "ストーリー · 第{chapter}章 · {stage}",
  "story.stage.main": "ステージ{n}",
  "story.stage.side": "サブステージ{n}",
  "story.stage.encore": "{stage} · Encore",
  "story.result.cleared": "ステージクリア！",
  "story.result.lost": "今回はダメだった。",
  "story.result.saving": "星を保存中…",
  "story.result.saved": "星を保存したよ。",
  "story.result.lostNote": "失うものはないよ。いつでももう一回。",
  "story.result.unavailable":
    "今回は星を保存できなかった。もう一度勝って残そう。",
  "story.result.new": "NEW",
  "story.result.time": "タイム {time}",
  "story.result.firstClear": "初クリア",
  "story.result.xp": "+{n} XP",
  "story.result.again": "もう一回",
  "story.result.leave": "やめる",
  "story.result.stars": "星 {n}/3",
  "story.goal.clear": "ステージをクリア",
  "story.goal.under": "{s}秒以内に勝つ",
  "story.goal.lastWaveUnder": "最後のウェーブを{s}秒以内に倒す",
  "story.goal.eachWaveUnder": "全ウェーブを{s}秒以内に倒す",
  "story.goal.noDown": "一度もダウンしない",
  "story.goal.teamNoDown": "味方が誰もダウンしない",
  "story.goal.allyNoDown": "{names}をダウンさせない",
  "story.goal.everyRound": "全ラウンド勝つ",
  "story.goal.roundAbove": "HP{pct}%超で1ラウンド勝つ",
  "story.goal.roundFromBelow": "HP{pct}%未満から1ラウンド勝つ",
  "story.goal.allKos": "1ラウンドで敵を全員自分で倒す",
  "story.goal.roundsOnCircle": "全ラウンドをサークルで勝つ",
  "story.goal.ultimate": "必殺技を{n}回当てる",
  "story.goal.teamUltimates": "味方全員が必殺技を当てたラウンドに勝つ",
  "story.goal.noUltimate": "必殺技なしで勝つ",
  "story.goal.hazardHits.one": "ステージの罠に当たるのは1回まで",
  "story.goal.hazardHits.other": "ステージの罠に当たるのは{n}回まで",
  "story.goal.hazardNone": "ステージの罠に一度も当たらない",
  "story.goal.hazardOnEnemy": "ステージの罠を敵に{n}回当てる",
  "story.goal.pillars": "突進を柱に{n}回ぶつけさせる",
  "story.goal.dodgeBorrowed": "エリートの借り技に当たらない",
  "story.goal.championOf": "{names}で勝つ",

  // Knockout finishes.
  "shop.preview.kind.knockout": "KO演出",
  "shop.reward.woolly-boulder-finish": "もふもふ岩",
  "shop.reward.woolly-boulder-finish.text":
    "KOすると、もふもふの岩が降ってくる。ほとんど毛なのに、Cragmuffは山だと言い張る",
  "shop.reward.royal-bubble-finish": "ロイヤルバブル",
  "shop.reward.royal-bubble-finish.text":
    "KOすると、王の命令で泡が相手を持ち上げて、ぽんっと割れる。Tidelotlいわくパレード",
  "shop.reward.copycat-splat-finish": "ニセネコべちゃっ",
  "shop.reward.copycat-splat-finish.text":
    "KOすると、インクのニセネコが3匹出てきてキメポーズ。Inkpurrいわく、本物はいないらしい",
  "shop.reward.nap-time-finish": "おひるねタイム",
  "shop.reward.nap-time-finish.text":
    "KOすると、クッションとおふとんと小さないびき付き。Snoozakuいわく、自分へのごほうび",
  "shop.reward.curtain-call-finish": "カーテンコール",
  "shop.reward.curtain-call-finish.text":
    "KOすると、虹とスポットライトとバラが届く。Prismellいわく、退場にも拍手を",
  "shop.reward.lights-out-finish": "消灯です",
  "shop.reward.lights-out-finish.text":
    "KOすると、小さなランタンがろうそくみたいにフーッと消す。Lumiwickいわく、願いごとをどうぞ",
  "shop.reward.bad-hair-day-finish": "爆発ヘア",
  "shop.reward.bad-hair-day-finish.text":
    "KOすると、双子が新しい髪型にしてくれる。お代は無料、ちょっとビリビリするだけ",
  "fighters.slot.knockout": "KO",
  "fighters.slot.none.knockout": "KO演出なし",
  "fighters.wardrobe.emptyStory":
    "ストーリーモードで手に入る。章の星を全部集めると、その章のキーパーのKO演出がもらえる。",
  "results.slot.knockout": "KO演出",
};
export default lines;
