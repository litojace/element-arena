/** Japanese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import c1 from "./c1-ja";
import c2 from "./c2-ja";
import c3 from "./c3-ja";
import c4 from "./c4-ja";
import c5 from "./c5-ja";
import c6 from "./c6-ja";
import c7 from "./c7-ja";
import type { story } from "./en";
import finale from "./finale-ja";

const lines: Lines<typeof story> = {
  ...c1,
  ...c2,
  ...c3,
  ...c4,
  ...c5,
  ...c6,
  ...c7,
  ...finale,

  "story.comic.label": "ストーリー",
  "story.comic.skip": "スキップ",
  "story.comic.auto": "オート",
  "story.comic.back": "戻る",
  "story.comic.next": "次へ",
  "story.comic.you": "あなた",

  "story.title.ally": "味方",
  "story.escort.mortar": "臼",
  "story.echo.name": "{name}のエコー",
  "story.rule.noUltimate": "ここでは必殺技なし。",
  "story.keeper.count": "フェーズの進み具合",
  "story.hud.wave.one": "ウェーブ{wave}/{waves} · エコー{n}体",
  "story.hud.wave.other": "ウェーブ{wave}/{waves} · エコー{n}体",
  "story.hud.echoes.one": "エコー残り{n}体",
  "story.hud.echoes.other": "エコー残り{n}体",
  "story.hud.beat": "エコーを全部倒そう！",
  "story.brief.label": "ステージの説明",
  "story.brief.waves.one":
    "エコーが1組。キャラのコピーで、スキルも全部使うよ。まとめてお帰りいただこう。",
  "story.brief.waves.other":
    "エコーが{n}ウェーブ。キャラのコピーで、スキルも全部使うよ。まとめてお帰りいただこう。",
  "story.rule.turbo": "スキルのクールダウンが2倍速く終わる。",
  "story.rule.glass": "どの攻撃もダメージ50%アップ。",
  "story.rule.orbs": "オーブが2倍出る。",
  "story.rule.crown": "真ん中の円を独り占めするとラウンド勝利。",
  "story.rule.random": "サプライズ！毎ラウンド、ランダムなキャラ。",
  "story.rule.speed": "みんな足がすごく速い。",
  "story.rule.giants": "みんな巨大に見える。当たり判定はそのまま。",
  "story.rule.rush": "ジェムを拾って持ち帰ろう。",
  "story.rule.crown-chase": "動く円を独り占めするとラウンド勝利。",
  "story.rule.meteor-mayhem": "星が降ってくる。印の円をよけて！",
  "story.rule.ultimate-overload": "必殺技が4倍速くたまる。",

  "story.result.kicker": "ストーリー · 第{chapter}章 · {stage}",
  "story.result.kickerFinale": "ストーリー · {finale} · {stage}",
  "story.stage.main": "ステージ{n}",
  "story.stage.side": "サブステージ{n}",
  "story.stage.encore": "{stage} · アンコール",
  "story.result.cleared": "ステージクリア！",
  "story.result.lost": "今回はダメだった。",
  "story.result.saving": "スターを保存中…",
  "story.result.saved": "スターを保存したよ。",
  "story.result.lostNote": "失うものはないよ。いつでももう一回。",
  "story.result.unavailable":
    "今回はスターを保存できなかった。もう一度勝って残そう。",
  "story.result.new": "NEW",
  "story.result.time": "タイム {time}",
  "story.result.firstClear": "初クリア",
  "story.result.xp": "+{n} XP",
  "story.result.again": "もう一回",
  "story.result.leave": "やめる",
  "story.result.stars": "スター {n}/3",
  "story.goal.clear": "ステージをクリア",
  "story.goal.under": "{s}秒以内に勝つ",
  "story.goal.lastWaveUnder": "最後のウェーブを{s}秒以内に倒す",
  "story.goal.eachWaveUnder": "全ウェーブを{s}秒以内に倒す",
  "story.goal.noDown": "一度もダウンしない",
  "story.goal.teamNoDown": "自分も味方も誰もダウンしない",
  "story.goal.allyNoDown": "{names}をダウンさせない",
  "story.goal.everyRound": "全ラウンド勝つ",
  "story.goal.roundAbove": "HP{pct}%超で1ラウンド勝つ",
  "story.goal.roundFromBelow": "HP{pct}%未満から1ラウンド逆転勝ち",
  "story.goal.allKos": "1ラウンドで敵を全員自分で倒す",
  "story.goal.roundsOnCircle": "全ラウンド、円を独り占めして勝つ",
  "story.goal.ultimate": "必殺技を{n}回当てる",
  "story.goal.teamUltimates": "自分も味方も全員が必殺技を当てて1ラウンド勝つ",
  "story.goal.noUltimate": "必殺技なしで勝つ",
  "story.goal.hazardHits.one": "ステージの罠に当たるのは1回まで",
  "story.goal.hazardHits.other": "ステージの罠に当たるのは{n}回まで",
  "story.goal.hazardNone": "ステージの罠に一度も当たらない",
  "story.goal.hazardOnEnemy": "ステージの罠を敵に{n}回当てる",
  "story.goal.dodgeBorrowed": "隊長が覚えた技に一度も当たらない",
  "story.goal.pillars.grumblecrag": "Cragmuffの突進を{n}回、柱に誘導する",
  "story.goal.pillars.tidewyrm": "Tidelotlを島に{n}回座礁させる",
  "story.goal.pillars.gloomshade": "自分でランタンを{n}回灯し直す",
  "story.goal.pillars.somnara": "自分で正しいルーンを{n}回踏む",
  "story.goal.pillars.prismatail": "シールドを砕く光を{n}回つなぐ",
  "story.goal.pillars.emberwing": "自分でかがり火を{n}回灯す",
  "story.goal.pillars.storm-twins": "自分の極性の記号を{n}回打ち消す",
  "story.goal.feat.grumblecrag":
    "Cragmuffの突進を全部、柱に誘導する（3回以上）",
  "story.goal.feat.tidewyrm": "Tidelotlを4回座礁させる",
  "story.goal.feat.gloomshade": "自分は一度も分身を叩かない",
  "story.goal.feat.somnara": "ルーンのミスも時間切れもなしで夢を解く",
  "story.goal.feat.prismatail": "8秒以内にシールドを砕くのを3回",
  "story.goal.feat.emberwing": "離陸から20秒以内にLumiwickを落とすのを3回",
  "story.goal.feat.storm-twins": "双子を2秒以内に続けて倒す",
  "story.goal.firstTry": "キーパーの最後の大技を一発でクリア",
  "story.goal.answer.bubbles": "隊長の泡を{n}回割る",
  "story.goal.answer.polarity": "味方のそばで極性を{n}回打ち消す",
  "story.goal.answer.dive": "ダイブ直後の隊長に{n}回当てる",
  "story.goal.skillHits.none": "{skill}に一度も当たらない",
  "story.goal.skillHits.one": "{skill}に当たるのは1回まで",
  "story.goal.skillHits.other": "{skill}に当たるのは{n}回まで",
  "story.goal.skillHitsRound.none": "{skill}に当たらずに1ラウンド勝つ",
  "story.goal.skillHitsRound.one":
    "{skill}に当たるのを1回までに抑えて1ラウンド勝つ",
  "story.goal.skillHitsRound.other":
    "{skill}に当たるのを{n}回までに抑えて1ラウンド勝つ",
  "story.goal.bankGems": "1ラウンドで自分がジェムを{n}個預ける",
  "story.goal.bankGemsKept":
    "1ラウンドで自分がジェムを{n}個預け、1個も落とさない",
  "story.goal.orbs": "オーブを{n}個取る",
  "story.goal.orbsRound": "1ラウンドでオーブを{n}個取る",
  "story.goal.noDash": "ダッシュなしで勝つ",
  "story.goal.noDashRound": "ダッシュなしで1ラウンド勝つ",
  "story.goal.kosWithin": "敵{n}人を{s}秒以内に続けて倒す",
  "story.goal.roundElements": "違う属性のキャラで{n}ラウンド勝つ",
  "story.goal.escortAbove.mortar": "臼のHPをずっと{pct}%超に保つ",
  "story.goal.escortAbove.fawnfare": "その子のHPをずっと{pct}%超に保つ",
  "story.goal.noNoteMissed": "音を一つも外さない",
  "story.goal.bumpBack": "頭突きされたら0.5秒以内にこつんと返す",
  "story.goal.landsUnder": "{s}秒以内にその子の頭突きを受けてあげる",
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
