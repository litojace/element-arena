/** Japanese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { battle } from "./en";

const lines: Lines<typeof battle> = {
  "battle.float.gems.one": "+{n} ジェム預けた",
  "battle.float.gems.other": "+{n} ジェム預けた",
  "battle.float.ult": "+{n}% 必殺技",
  "battle.float.combo": "{name}コンボ！",
  "battle.float.ex": "EX {name}！",
  "battle.float.reaped": "刈り取りコンボ！",
  "battle.float.ambush": "不意打ち！",
  "battle.float.miss": "ミス",
  "battle.float.pound": "ぺったん！",
  "battle.float.wallSlam": "壁ドン！",
  "battle.float.pet": "{power}！",

  "battle.hud.skillTitle": "{name}：{text}",

  "battle.touch.fullscreen.enter": "全画面にする ⛶",
  "battle.touch.fullscreen.exit": "全画面をやめる ⛶",
  "battle.touch.fullscreen.toggle": "全画面の切りかえ",
  "battle.touch.settings": "タッチ操作 ⚙",
  "battle.touch.settings.label": "タッチ操作の設定",
  "battle.touch.aimNote": "相手を自動で狙うよ",
  "battle.touch.rotate": "スマホを横にすると、アリーナ全体が見えるよ",
  "battle.touch.joystick": "移動スティック",
  "battle.touch.target.none": "ターゲット：画面に敵がいない",
  "battle.touch.target.next": "ターゲット：画面の次の敵",
  "battle.touch.on": "タッチ操作：オン",
  "battle.touch.off": "タッチ操作：オフ",
  "battle.touch.noFullscreen":
    "「ホーム画面に追加」すると、アプリみたいに遊べるよ。このブラウザは全画面に対応していないよ。",
  "battle.touch.fullscreenFailed":
    "ここでは全画面にできないよ。タッチ操作はブラウザのままでも使えるよ。",
  "battle.touch.ultReady": "{name} · 必殺技OK",
  "battle.touch.charging": "{name} · チャージ中 {meter}",
  "battle.touch.chargingEx": "{name} · チャージ中 {meter} · タップでEX準備",
  "battle.touch.cooling": "{name} · あと{seconds}秒",

  "battle.dock.label": "バトルのオプション",

  "battle.picker.last": "{name}、前回のキャラ",
  "battle.picker.rematch": "{name}で再戦",
  "battle.picker.note": "選ぶとすぐに再戦スタート。",

  "battle.prism.turn": "鏡を回す",
  "battle.prism.turn.title": "近くの鏡を攻撃すると45°回るよ",
  "battle.prism.away": "目をそらす",
  "battle.prism.away.title": "長押しで、グレアのあいだPrismellから狙いをそらす",

  "battle.twins.group": "狙う双子を選ぶ",
  "battle.twins.target": "{name}を狙う",
  "battle.twins.target.title":
    "{name}を狙う。もう一度タップで自動ターゲットに。",
  "battle.twins.defeated": "撃破",
  "battle.twins.down": "ダウン",
  "battle.twins.revives": "{seconds}秒後に復活",
  "battle.twins.exposed": "コア露出",
  "battle.twins.health": "{name}の体力",
  "battle.twins.stagger": "{name}のスタッガー",

  "battle.dream.tide": "目覚めのパッド：コールして",
  "battle.dream.lucid": "明晰夢のヒント",
  "battle.dream.revealed": "夢が見えた",
  "battle.dream.half": "きみの半分",
  "battle.dream.yours": "きみの夢",
  "battle.dream.backwards": "右から左に読む：{runes}",
  "battle.dream.backwards.title": "右から左に読む",
  "battle.dream.hidden": "かくれてる",
  "battle.dream.seconds": "残り{seconds}秒",
  "battle.dream.call": "コール",
  "battle.dream.callGroup": "チームにルーンをコール",
  "battle.dream.callRune": "{rune}をコール（{n}）",
  "battle.dream.rune.circle": "まる",
  "battle.dream.rune.star": "ほし",
  "battle.dream.rune.moon": "つき",
  "battle.dream.rune.wave": "なみ",

  "battle.guide.ultReady": "必殺技OK",
  "battle.guide.meter": "ゲージ⅓",
  "battle.guide.hp": "+{n}% HP",
  "battle.guide.energy": "+{n} エネルギー",
  "battle.guide.lastMinute": "ラスト1分",
  "battle.guide.ranks": "ビギナー → レジェンド",
  // Rite cards: the kind of change, beside the tier.
  "battle.rite.effect.transform": "新技",
  "battle.rite.effect.status": "新効果",
  "battle.rite.effect.damage": "ダメージ",
  "battle.rite.effect.cooldown": "クールダウン",
  "battle.rite.effect.area": "範囲",
  "battle.rite.effect.reach": "射程・速度",
  "battle.rite.effect.duration": "効果時間アップ",
  "battle.rite.effect.count": "弾数アップ",
  "battle.rite.effect.cast": "発動が速く",
  "battle.rite.effect.heal": "回復",
  "battle.rite.effect.knockback": "ノックバック",
  "battle.rite.effect.combo": "コンボボーナス",
  // Want fullscreen? (fullscreen-help.ts); the labels are the browser's own.
  "battle.fullscreen.title": "全画面にする？",
  "battle.fullscreen.intro":
    "TussleTails をホーム画面に追加しよう。アプリみたいに開いて、アドレスバーやブラウザのボタンが場所をとらないし、次からは起動も速くなるよ。",
  "battle.fullscreen.oneTap": "このブラウザならワンタップでできるよ：",
  "battle.fullscreen.iphoneNote":
    "iPhone のブラウザはホーム画面のアプリでしかバーを隠さないから、全画面にするならこの方法だよ。",
  "battle.fullscreen.freeNote":
    "無料で、追加の設定もいらないよ。オンライン対戦にはネット接続が必要だよ。",
  "battle.fullscreen.already": "もう全画面だよ",
  "battle.fullscreen.already.phone":
    "TussleTails はホーム画面から動いているから、ブラウザのバーはじゃましないよ。スマホを横にするといちばん見やすいよ。",
  "battle.fullscreen.already.ipad":
    "TussleTails はホーム画面から動いているから、ブラウザのバーはじゃましないよ。iPad を横にするといちばん見やすいよ。",
  "battle.fullscreen.ipadNote":
    "上の時計とバッテリーは iPadOS のもので、ホーム画面のアプリでも表示されたままになるよ。Web ゲームからは隠せないんだ。ゲームがウィンドウで開いたら、ウィンドウのボタン（左上）で全画面にしてね。",
  "battle.fullscreen.openIn": "このページを {browser} で開く。",
  "battle.fullscreen.apple.share":
    "{share} をタップ（矢印つきの四角。新しい iOS では {more} ボタンの中にあるかも）。",
  "battle.fullscreen.apple.add": "{add} を選んで、{confirm} をタップ。",
  "battle.fullscreen.openHome":
    "ホーム画面から {game} を開いて、スマホを横にする。",
  "battle.fullscreen.android.menu": "上の角の {menu} メニューをタップ。",
  "battle.fullscreen.android.install": "{install}（または {add}）を選ぶ。",
  "battle.fullscreen.desktop.install":
    "Chrome か Edge で、アドレスバー右端の {install} アイコンをクリック。",
  "battle.fullscreen.desktop.f11":
    "または {key}（Mac は {macKey}）でブラウザを全画面に。",
  "battle.fullscreen.label.share": "共有",
  "battle.fullscreen.label.addHome": "ホーム画面に追加",
  "battle.fullscreen.label.add": "追加",
  "battle.fullscreen.label.installApp": "アプリをインストール",
  "battle.fullscreen.label.addHomeAndroid": "ホーム画面に追加",
  "battle.fullscreen.label.install": "インストール",
  "battle.fullscreen.button.install": "ホーム画面に追加",
  "battle.fullscreen.button.now": "とりあえず全画面",
  // A countdown in a sentence ("Next round in {seconds}").
  "battle.seconds.one": "{n}秒",
  "battle.seconds.other": "{n}秒",
};
export default lines;
