/** Japanese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { settings } from "./en";

const lines: Lines<typeof settings> = {
  "common.on": "オン",
  "common.off": "オフ",
  "common.open": "開く",
  "common.add": "追加",

  "settings.title": "設定",
  "settings.tab.game": "ゲーム",
  "settings.tab.help": "ヘルプ",
  "settings.tab.account": "アカウント",
  "settings.tab.about": "情報",

  "settings.sound": "サウンド",
  "settings.music": "BGM",
  "settings.effects": "効果音",
  "settings.vibration": "バイブ",
  "settings.vibration.note": "攻撃が当たるとブルッと震えるよ。",
  "settings.motion": "モーションを減らす",
  "settings.motion.note":
    "消えずに、まったり：オーラも登場も演出も、止まったままふわっと出て消えるよ。",

  "settings.display": "表示",
  "settings.graphics": "グラフィック",
  "settings.graphics.auto": "オート",
  "settings.graphics.high": "高",
  "settings.graphics.low": "低",
  "settings.graphics.note.high":
    "全部のせプラザ：動物たち、夜の光、すべてのライトがキラキラ。高解像度の画面でもくっきり。",
  "settings.graphics.note.low":
    "攻撃も予兆も見た目もそのまま。画質と火花、プラザの景色を控えめに。",
  "settings.graphics.note.auto":
    "おまかせで選ぶよ。プラザが重いときは低に切り替え、バトルは自動で調整。下げたときはお知らせするね。",
  "settings.graphics.note.autoLow":
    "この端末のプラザには、オートが{level}を選んだよ（{why}）。バトルは自動で調整。もう一回試すなら高を選んでね。",
  "settings.graphics.lowered.battle":
    "オートがバトルの画質を下げたよ。見た目はそのまま。",
  "settings.graphics.lowered.plaza":
    "プラザが重かったから、オートが低に切り替えたよ。設定で戻せるよ。",
  "settings.graphics.why.gpu": "グラフィックカードなしで描画中",
  "settings.graphics.why.fps": "プラザが{fps}fpsだった",
  "settings.graphics.why.slow": "動きが重かった",

  "settings.fullscreen": "全画面",
  "settings.fullscreen.note": "プレイ中はブラウザのバーをかくすよ。",
  "settings.fullscreen.homeNote":
    "ホーム画面に追加すれば、ブラウザのバーなしで遊べるよ。",
  "settings.fullscreen.how": "やり方",
  "settings.fullscreen.unavailable":
    "このブラウザは全画面に対応してないみたい。",
  "settings.install": "ホーム画面",
  "settings.install.note": "ゲームを追加：アプリみたいに全画面で開くよ。",

  "settings.language": "言語",
  "settings.language.note": "ゲームがあなたの言葉でしゃべるよ。",

  "settings.appIcon": "アプリアイコン",

  "settings.match": "この試合",
  "settings.match.onlineNote":
    "ここを開いていても、オンライン試合は進んでるよ。",
  "settings.practice": "ソロ練習",
  "settings.practice.note": "キャラ、クールダウン、ターゲット、自分の数値。",
  "settings.practice.button": "ツール",
  "settings.skills": "自分のスキル",
  "settings.skills.note": "スキルごとの効果とクールダウン。",
  "settings.skills.button": "スキル",

  "settings.howto": "遊び方",
  "settings.howto.note": "キャラ、スキル、モード、プラザをまるっと解説。",
  "settings.controls": "操作",
  "settings.controlsKeys": "操作とキー",
  "settings.controls.touchNote":
    "レイドの視点、キーボード、マウス、コントローラー。",
  "settings.controls.keysNote": "キーボード、マウス、コントローラー、タッチ。",
  "settings.guide": "はじめてガイド",
  "settings.guide.note": "最初の一歩、どれもごほうび付き！",
  "settings.report": "不具合を報告",
  "settings.report.note": "何か変だったら教えてね。報告はぜんぶ読んでるよ。",
  "settings.report.button": "報告",

  "settings.profile.guestNote":
    "ゲストでプレイ中：プロフィールから進行状況をメールに保存できるよ。",
  "settings.profile.note":
    "名前、フレーム、称号、アカウントはプロフィールにあるよ。",
  "settings.profile.button": "プロフィール",
  "settings.logout": "ログアウト",
  "settings.logout.guestNote": "ゲストの進行状況は、この端末にしか残らないよ。",
  "settings.logout.note": "メールでいつでもログインし直せるよ。",

  "settings.server": "サーバー",
  "settings.server.note": "ゲームが自動で再接続中。ちょっと待ってね。",
  "settings.version": "バージョン",
  "settings.version.dev": "開発版",
  "settings.instagram.note": "@tussletails：最新情報、新キャラ、神クリップ。",
  "settings.credits": "クレジット",
  "settings.credits.note": "このゲームを作った人と、使ったもの。",
  // A break point: on two lines beside the Terms (terms-gate.ts).
  "settings.privacy": "プライバシー\u200bポリシー",
  "settings.privacy.note": "ゲームが何を保存して、それはなぜか。",

  "settings.leave.room": "部屋を出る",
  "settings.leave.raid": "レイドを抜ける",
  "settings.leave.raidTeam": "チームはあなた抜きで続行",
  "settings.leave.raidEnds": "この挑戦は終了",
  "settings.leave.match": "試合を抜ける",
  "settings.leave.matchCost": "降参あつかいになるよ",
  "settings.stopWatching": "観戦をやめる",

  "skills.title": "{name}のスキル",
  "skills.basic": "通常攻撃 · クールダウンなし",
  "skills.ultimate": "必殺技 · 戦うとたまる",
  "skills.slot": "スキル{n} · クールダウン{seconds}秒",
  "settings.gpuOff.title": "このブラウザはグラフィックカードを使ってないよ",
  "settings.gpuOff":
    "{title}。CPUで描いてるから、どの設定でもカクつくかも。ブラウザの設定 → システムで「ハードウェアアクセラレーション」をオンにして、ブラウザを再起動してね。もうオンなら、グラフィックドライバの更新が必要かも。",
};
export default lines;
