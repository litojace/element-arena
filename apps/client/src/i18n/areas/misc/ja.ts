/** Japanese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { misc } from "./en";

const lines: Lines<typeof misc> = {
  "misc.pwa.updateNow": "今すぐ更新",
  "misc.pwa.later": "あとで",
  "misc.pwa.readyKicker": "アップデート準備OK",
  "misc.pwa.newVersion": "新バージョン",
  "misc.pwa.takeoverNote": "更新は数秒で終わるよ。コインと進行状況はそのまま。",
  "misc.pwa.updating": "最新のアリーナに更新中…",
  "misc.pwa.accepted":
    "アップデート受付済み · メニューを閉じてロビーかプラザに戻ると適用されるよ。",
  "misc.pwa.asking": "新バージョンの準備OK。更新は数秒で終わるよ。",
  "misc.pwa.ready":
    "アップデート準備OK · メニューを閉じてロビーかプラザに戻ればインストールできるよ。",
  "misc.pwa.afterPractice": "練習のあとで更新",
  "misc.pwa.afterMatch": "この試合のあとで更新",
  "misc.pwa.installOff":
    "今はアプリをインストールできないよ。ブラウザでならそのまま遊べる。",
  "misc.pwa.installed":
    "TussleTailsをインストールしたよ。ホーム画面から開いてね。",
  "misc.pwa.noProblem": "大丈夫！いつでもホーム画面に追加できるよ。",
  "misc.pwa.blocked":
    "このブラウザは全画面をブロックしたよ。代わりにゲームをホーム画面に追加してね。",
  "misc.pwa.offline":
    "オフラインだよ。リアルタイムバトルには接続が必要。ゲームが再接続を試すね。",

  "misc.fs.alreadyTitle": "もう全画面だよ",
  "misc.fs.already.phone":
    "TussleTailsはホーム画面から動いているから、ブラウザのバーはジャマしないよ。スマホを横にすると一番見やすい。",
  "misc.fs.already.ipad":
    "TussleTailsはホーム画面から動いているから、ブラウザのバーはジャマしないよ。iPadを横にすると一番見やすい。",
  "misc.fs.ipadNote":
    "上の時計とバッテリーはiPadOSのもので、ホーム画面のアプリでは常に表示されるよ。Webゲームでは隠せないんだ。ゲームがウィンドウで開いたら、ウィンドウのボタン（左上）で全画面にしてね。",
  "misc.fs.openIn": "このページを{app}で開いてね。",
  "misc.fs.apple.share":
    "{share}をタップ（矢印つきの四角。新しいiOSでは{more}ボタンの中にあるかも）。",
  "misc.fs.apple.add": "{add}を選んで、{confirm}。",
  "misc.fs.openGame": "ホーム画面から{app}を開いて、スマホを横にしてね。",
  "misc.fs.android.menu": "上の隅にある{menu}メニューをタップ。",
  "misc.fs.android.install": "{install}（または{add}）を選んでね。",
  "misc.fs.desktop.install":
    "ChromeかEdgeで、アドレスバーの右端にある{install}アイコンをクリック。",
  "misc.fs.desktop.key":
    "または{key}（Macでは{mac}）を押してブラウザを全画面に。",
  "misc.fs.ui.share": "共有",
  "misc.fs.ui.addHome": "ホーム画面に追加",
  "misc.fs.ui.add": "追加",
  "misc.fs.ui.installApp": "アプリをインストール",
  "misc.fs.ui.addHomeAndroid": "ホーム画面に追加",
  "misc.fs.ui.install": "インストール",
  "misc.fs.addButton": "ホーム画面に追加",
  "misc.fs.nowButton": "とりあえず全画面",
  "misc.fs.title": "全画面にする？",
  "misc.fs.intro":
    "TussleTailsをホーム画面に追加しよう。アプリみたいに開いて、アドレスバーもブラウザのボタンも場所を取らないし、次からの起動も速くなるよ。",
  "misc.fs.oneTap": "ブラウザならワンタップでできるよ：",
  "misc.fs.iphoneNote":
    "iPhoneのブラウザはホーム画面のアプリでしかバーを隠さないから、全画面にするにはこれが一番。",
  "misc.fs.free":
    "無料で、追加の設定もいらないよ。オンラインバトルにはネット接続が必要だよ。",

  "misc.connect.connected": "接続したよ",
  "misc.connect.waitingYou": "あなたの接続を待っています",
  "misc.connect.pausedRetry": "接続が一時停止中。もう一度試してね。",
  "misc.connect.waitingServer": "ゲームサーバーを待っています",
  "misc.connect.entering": "接続完了。アリーナに入るよ…",
  "misc.connect.aria": "TussleTailsに接続中",
  "misc.connect.opening": "アリーナを開いています…",
  "misc.connect.barAria": "ゲームサーバーへの接続",
  "misc.connect.tryAgain": "もう一度",
  "misc.connect.connecting": "ゲームサーバーに接続中…",
  "misc.connect.waking":
    "サーバーが起きるところだよ。準備ができたら自動で入れるよ。",
  "misc.connect.offline": "オフラインだよ。接続が戻ったら再接続するね。",
  "misc.connect.failed":
    "接続にいつもより時間がかかってるよ。接続を確認してもう一度試してね。",
  "misc.connect.paused": "接続が一時停止中",
  "misc.connect.offlineTitle": "オフラインだよ",
  "misc.connect.enteringArena": "アリーナに入るよ…",
  "misc.connect.slow":
    "ゲームサーバーへの接続に時間がかかってるよ。もう一度試してね。",
  "misc.curtain.account": "アカウントを確認中…",
  "misc.curtain.profile": "プロフィールを読み込み中…",
  "misc.curtain.connecting": "Elemental Plazaに入るよ…",
  "misc.curtain.fighter": "ファイターを準備中…",
  "misc.curtain.lobby": "ロビーを準備中…",

  "misc.drop.hidden": "ゲームがバックグラウンドの間に接続が切れたよ。再接続中…",
  "misc.drop.offline": "端末のネット接続が切れたよ。再接続中…",
  "misc.drop.timeout": "接続が応答しなくなったよ。再接続中…",
  "misc.drop.dropped": "ネットワーク接続が切れたよ。再接続中…",
  "misc.renderer.restoring": "アリーナの画面を復元中…",
  "misc.renderer.reload": "再読み込みして再接続",

  "misc.invite.room": "ルームへの招待",
  "misc.invite.partyTitle": "パーティーへの招待",
  "misc.invite.waiting": "{n}件待ち",
  "misc.invite.play": "{name}があなたを遊びに誘ってるよ",
  "misc.invite.party": "{name}が自分のパーティーに誘ってるよ",
  "misc.invite.partyOf": "{name}が{leader}のパーティーに誘ってるよ",
  "misc.invite.partyNote": "ロビーで一緒に並んで、それから遊ぼう",
  "misc.invite.joinParty": "パーティーに参加",
  "misc.invite.joinRoom": "ルームに参加",
  "misc.invite.joining": "参加中…",
  "misc.invite.leaveFirst": "参加する前に今のルームを出てね。",
  "misc.invite.partyGone": "そのパーティーは満員か、もう開いていないよ。",
  "misc.invite.roomGone": "ルームに入れないよ。満員か、もう始まっているかも。",
  "misc.invite.joinFailed":
    "参加できなかったよ。接続を確認してもう一度試してね。",
  "misc.invite.readyTitle": "準備確認",
  "misc.invite.seconds": "{n}秒",
  "misc.invite.readyAsk": "{name}が遊ぶ準備できたか聞いてるよ",
  "misc.invite.readyNote": "時間切れになる前に答えてね",
  "misc.invite.notReady": "まだ",
  "misc.invite.ready": "準備OK",
  "misc.invite.askTitle": "参加リクエスト",
  "misc.invite.ask": "{name}があなたのパーティーに入りたいって",
  "misc.invite.askNote": "ロビーであなたと一緒に並ぶよ",
  "misc.invite.accepting": "承認中…",

  "misc.rank.unrankedLabel": "あなたのランク：ランクなし",
  "misc.rank.placing": "ランク決定 {n}/{of}",
  "misc.rank.placingLabel": "ランク決定戦：{of}戦中{n}戦プレイ",
  "misc.rank.label": "あなたのランク：{rank}",
  "misc.rank.labelShield": "あなたのランク：{rank}。シールド準備OK",
  "misc.rank.shieldHeld": "シールドが守ったよ：{tier}のまま。",
  "misc.rank.placed": "ランク決定：{rank}。{tier}の称号はずっとあなたのもの。",
  "misc.rank.newTier": "新ティア：{tier}！称号とシールドをゲット。",
  "misc.rank.newTierCoins":
    "新ティア：{tier}！称号と{coins}コインとシールドをゲット。",
  "misc.rank.up": "ランクアップ！今は{rank}だよ。",

  "misc.share.lastStanding": "最後まで生き残った！",
  "misc.share.victory": "勝利 {mine}–{best}",
  "misc.share.foughtHard": "健闘 {mine}–{best}",
  "misc.share.won":
    "TussleTailsで{versus}に{mine}–{best}で勝ったよ。私に勝てる？",
  "misc.share.wonWith":
    "TussleTailsで{fighter}を使って{versus}に{mine}–{best}で勝ったよ。私に勝てる？",
  "misc.share.lost":
    "TussleTailsで{versus}と惜しい勝負（{mine}–{best}）。リベンジさせて！",
  "misc.share.you": "あなた",
  "misc.share.stats": "{dmg}ダメージ · {kos} KO",
  "misc.share.statsRounds": "{rounds}ラウンド · {dmg}ダメージ · {kos} KO",
  "misc.share.mvp": "{stats} · MVP",
  "misc.share.playFree": "無料で遊べる · {site}",
  "misc.share.scan": "スキャンして遊ぼう",
  "misc.share.scanTop": "スキャンして",
  "misc.share.scanBottom": "遊ぼう",
  "misc.share.label": "試合結果の画像",
  "misc.share.close": "閉じる",
  "misc.share.save": "画像を保存",
  "misc.share.share": "共有",
  "misc.share.failedSave":
    "ここでは共有が開かなかったよ。画像を保存で残せるよ。",
  "misc.share.failedHold":
    "ここでは共有が開かなかったよ。画像を長押しして保存してね。",
  "misc.share.saved": "ダウンロードに保存したよ。",
  "misc.share.holdPhotos": "画像を長押しして、{photos}を選んでね。",
  "misc.share.ui.photos": "写真に保存",
  "misc.share.holdDownload": "または画像を長押ししてダウンロード。",

  "misc.app.outTitle": "新しいバージョンが出たよ",
  "misc.app.outText":
    "TussleTails {version}がApp Storeに登場。最新のファイター、スキル、修正入り。コインと進行状況はそのままだよ。",
  "misc.app.update": "アップデート",
  "misc.app.comingTitle": "アップデート準備中",
  "misc.app.comingText":
    "このバージョンのアプリがまだ知らない新スキルがゲームに入ったよ。遊び続けられるけど、バトルでは見えないんだ。新しいアプリはもうすぐ届くよ。",
  "misc.beta.kicker": "iPhoneベータ",
  "misc.beta.title": "アプリで遊ぼう",
  "misc.beta.text":
    "iPhone版TussleTailsはTestFlight（新しいアプリを試すためのAppleのアプリ）でベータ中、枠は{places}人。同じアカウント、同じ進行状況：App StoreからTestFlightを入れて参加してね。",
  "misc.beta.join": "ベータに参加",
  "misc.beta.notNow": "今はいい",

  "misc.appIcon.failed": "アプリアイコンが変わらなかったよ：{reason}。",
  "misc.appIcon.tryAgain": "もう一度試してね",

  "misc.xp.aria": "獲得した経験値",
  "misc.xp.run": "今回のプレイで{n}",
  "misc.xp.firstWin": "初勝利ボーナス{n}",
  "misc.xp.missions": "デイリーミッションで{n}",
  "misc.xp.spark": "デイリースパークボーナス{n}",
  "misc.xp.levelUp": "レベルアップ · {before} → {after}",

  "misc.news.event": "イベント",
  "misc.news.warning": "注意",
  "misc.news.info": "お知らせ",
  "misc.news.ok": "OK",

  "misc.price.was": "通常価格",
  "misc.price.coins": "コイン",
  "misc.price.shards": "虚空のカケラ",

  "misc.moved.room":
    "ゲームが新しいバージョンになったよ：ルームをもう一度開くか参加してね。",
  "misc.records.failed": "この試合を戦績に保存できなかったよ。",
  "misc.gpu.off": "このブラウザはグラフィックカードを使っていません",
  "misc.gpu.note":
    "{off}。そのためゲームはプロセッサーで描画され、どの設定でもカクつくことがあります。Edgeでは：設定 → システムとパフォーマンス →「グラフィックス アクセラレータが使用可能な場合は使用する」をオンにして、Edgeを再起動（Chromeでは：設定 → システム）。すでにオンなら、パソコンのグラフィックドライバーの更新が必要かもしれません。",
  "misc.credits.title": "クレジット",
  "misc.credits.tagline":
    "Elemental Plazaから、リアルタイムのクリーチャー対決。",
  "misc.credits.world": "クリーチャーと世界",
  "misc.credits.worldText":
    "{n}体のオリジナルクリーチャー。どれも関節と陰影のあるベクターリグで、正面・背面・側面の姿を持つ。さらにプラザとコロシアムも。",
  "misc.credits.music": "音楽",
  "misc.credits.musicText":
    "オリジナル音楽は、{vcsl}と{vsco}の楽器録音で演奏（CC0 パブリックドメイン）。",
  "misc.credits.built": "使用技術",

  "misc.photo.pick": "写真（画像ファイル）を選んでね。",
  "misc.photo.big": "その写真は10 MBを超えてるよ。もっと小さいのを選んでね。",
  "misc.photo.open": "その写真は開けなかったよ。別のを試してね。",
  "misc.photo.small": "その写真は十分小さくできなかったよ。別のを試してね。",
};
export default lines;
