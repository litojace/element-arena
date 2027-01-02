/** Japanese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { welcome } from "./en";

const lines: Lines<typeof welcome> = {
  "welcome.cancel": "キャンセル",
  "welcome.age.month": "月",
  "welcome.age.year": "年",
  "welcome.age.cancel": "キャンセル",
  "welcome.age.continue": "続ける",
  "welcome.tools.aria": "クイックメニュー",
  "welcome.tools.menu": "メニュー",
  "welcome.auth.login.title": "おかえり！",
  "welcome.auth.login.lead": "ログインしてElemental Plazaに戻ろう。",
  "welcome.auth.signup.title": "アカウントを作成",
  "welcome.auth.signup.lead":
    "基本無料。レベルもスキンもフレンドも、どこでも一緒だよ。",
  "welcome.auth.forgot.title": "パスワードを再設定",
  "welcome.auth.forgot.lead":
    "メールアドレスを入れてね。再設定リンクを送るよ。",
  "welcome.auth.reset.title": "新しいパスワード",
  "welcome.auth.reset.lead": "8文字以上にしてね。",
  "welcome.auth.tabs": "アカウント",
  "welcome.auth.login": "ログイン",
  "welcome.auth.signup": "新規登録",
  "welcome.auth.displayName": "表示名",
  "welcome.auth.displayName.placeholder": "お名前",
  "welcome.auth.email": "メール",
  "welcome.auth.email.placeholder": "アドレス",
  "welcome.auth.password": "パスワード",
  "welcome.auth.newPassword": "新しいパスワード",
  "welcome.auth.password.placeholder": "8字〜",
  "welcome.auth.confirmPassword": "パスワード確認",
  "welcome.auth.confirmPassword.placeholder": "再入力",
  "welcome.auth.showPassword": "パスワードを表示",
  "welcome.auth.hidePassword": "パスワードを隠す",
  "welcome.auth.remember": "ログインしたまま",
  "welcome.auth.forgot": "パスワードを忘れた？",
  "welcome.auth.forgot.submit": "リンクを送る",
  "welcome.auth.reset.submit": "パスワードを更新",
  "welcome.auth.or": "または",
  "welcome.auth.guest": "ゲストで遊ぶ",
  "welcome.auth.guest.placeholder": "あだ名",
  "welcome.auth.guest.aria": "ゲストのニックネーム（任意）",
  "welcome.auth.guest.note":
    "メール不要。あとでプロフィールから保存すれば、進行状況も残せるよ。",
  "welcome.auth.back": "← ログインに戻る",
  "welcome.auth.appleReveal": "Appleで登録した？",
  "welcome.auth.apple": "Appleで続ける",
  "welcome.auth.google": "Googleで続ける",
  "welcome.auth.unavailable":
    "今はログインできないよ。少しあとでまた試してね。",
  "welcome.auth.signingIn": "ログイン中…",
  "welcome.auth.appleFailed": "Appleでのサインインに失敗したよ。",
  "welcome.auth.googleFailed": "Googleでのサインインに失敗したよ。",
  "welcome.auth.guest.wait": "ゲストパスを準備中…",
  "welcome.auth.guest.off":
    "ゲストプレイはまだオフだよ。登録かログインしてね。",
  "welcome.auth.mismatch": "パスワードが一致しないよ。",
  "welcome.auth.nameNotAllowed": "その名前は使えないよ。別の名前にしてね。",
  "welcome.auth.wait": "ちょっと待ってね…",
  "welcome.auth.created": "アカウントができたよ。ログイン済み！",
  "welcome.auth.problem.wrong":
    "メールかパスワードが違うみたい。両方見直してもう一度試してね。",
  "welcome.auth.problem.inUse":
    "このメールはもう登録されてるよ。ログインするか別のを使ってね。",
  "welcome.auth.problem.weak":
    "このパスワードは簡単すぎるよ。長くするか、数字や記号を混ぜてね。",
  "welcome.auth.problem.leaked":
    "このパスワードは過去に流出したことがあって危険だよ。別のものにしてね。",
  "welcome.auth.problem.samePassword":
    "それは今のパスワードだよ。新しいものにしてね。",
  "welcome.auth.problem.email":
    "このメールは使えないよ。入力を見直すか、別のを使ってね。",
  "welcome.auth.problem.tries":
    "試しすぎちゃったみたい。数分休んでからもう一度試してね。",
  "welcome.auth.problem.emails":
    "メールの送信が多すぎるよ。しばらく待ってから、また試してね。",
  "welcome.auth.reset.needLink": "先にメールの再設定リンクを開いてね。",
  "welcome.auth.reset.done": "パスワードを更新したよ。",
  "welcome.auth.profileFailed": "プロフィールを読み込めなかったよ。",
  "welcome.nav.shopCoins": "ショップ：{coins}コイン",
  "welcome.nav.shopUnlimited": "ショップ：コイン無制限",
  "welcome.nav.shopYour": "ショップ：あなたのコイン",
  "welcome.nav.level": "Lv {level}",
  "welcome.nav.logout": "ログアウト",
  "welcome.nav.signup": "新規登録",
  "welcome.guestLogout.kicker": "ゲストアカウント",
  "welcome.guestLogout.title": "ゲストパスからログアウトする？",
  "welcome.guestLogout.text":
    "ゲストアカウントはログアウトすると戻せないよ。記録も称号もなくなっちゃう。残したいなら先にメールで保存してね。",
  "welcome.guestLogout.save": "アカウントを保存",
  "welcome.guestLogout.leave": "それでもログアウト",
  "welcome.block.kicker": "プレイヤーをブロック",
  "welcome.block.title": "{name}をブロックする？",
  "welcome.block.friends": "フレンド",
  "welcome.block.friendsWhat": "申請ごと削除",
  "welcome.block.requests": "申請と招待",
  "welcome.block.requestsWhat": "あなたに送れなくなる",
  "welcome.block.plaza": "プラザ",
  "welcome.block.plazaWhat": "相手が見えなくなる",
  "welcome.block.note":
    "相手には通知されないよ。フレンド → 最近 から解除できるよ。",
  "welcome.block.confirm": "ブロック",
  "welcome.photo.needAccount": "自分の写真を使うにはアカウントを作ってね。",
  "welcome.photo.saveFailed": "その写真は保存できなかったよ。",
  "welcome.avatar.pick": "ライブラリからアバターを選んでね。",
  "welcome.photoReport.kicker": "写真を通報",
  "welcome.photoReport.title": "{name}の写真を通報する？",
  "welcome.photoReport.what": "このあと",
  "welcome.photoReport.whatText":
    "チームが確認するよ。ルール違反の写真は削除されるよ。",
  "welcome.photoReport.confirm": "通報",
  "welcome.photoReport.done": "ありがとう。写真を通報したよ。",
  "welcome.party.unavailable": "パーティーは今使えないよ。",
  "welcome.invites.unavailable": "ここでは招待できないよ。",
  "welcome.raids.unavailable":
    "レイドの記録を読み込めなくて、ボスがロック中に見えるかも。一度出て入り直してね。",
  "welcome.fit.raidsFailed":
    "レイド報酬を読み込めなかったよ。閉じてもう一度開いてみてね。",
  "welcome.fit.shopFailed":
    "ショップのシャッターが引っかかったみたい。「再試行」でもう一押ししてね。",
  "welcome.journey.unavailable":
    "レベルとシーズンが迷子になったみたい。「もう一回」で呼んでみてね。",
  "welcome.missions.unavailable":
    "ミッションがちょっと遅刻してるみたい。「もう一回」で急かしてね。",
  "welcome.accounts.unavailable": "アカウントは今使えないよ。",
  "welcome.records.failed": "今は記録を読み込めなかったよ。",
  "welcome.ranks.failed": "ランキングを読み込めなかったよ。",
  "welcome.ranks.friendsFailed": "フレンドのランクを読み込めなかったよ。",
  "welcome.session.shop": "セッションが変わったよ。ショップを開き直してね。",
  "welcome.session.journey": "セッションが変わったよ。旅路を開き直してね。",
  "welcome.session.missions":
    "セッションが変わったよ。ミッションを開き直してね。",
  "welcome.session.card":
    "セッションが変わったよ。プロフィールを開き直してね。",
  "welcome.session.friendCard":
    "セッションが変わったよ。カードを開き直してね。",
  "welcome.friends.now": "フレンドになったよ！",
  "welcome.friends.already": "もうフレンドだよ。",
  "welcome.friends.sent": "フレンド申請を送ったよ。",
  "welcome.friends.sendFailed": "申請を送れなかったよ。",
  "welcome.friends.failed": "フレンドを読み込めなかったよ。",
  "welcome.friends.recentFailed": "最近のプレイヤーを読み込めなかったよ。",
  "welcome.friends.onlyFriends": "試合を見られるのはフレンド同士だけだよ。",
  "welcome.friends.incoming.one":
    "{name}がフレンドになりたいって。フレンドを開いて返事してね。",
  "welcome.friends.incoming.other":
    "{count}人がフレンドになりたいって。フレンドを開いて返事してね。",
  "welcome.report.needLogin": "報告するにはログインしてね。",
  "welcome.report.kicker": "直すのを手伝って",
  "welcome.report.title": "不具合を報告",
  "welcome.report.player": "{name}を通報",
  "welcome.report.intro":
    "何があったか運営に教えてね。今の画面は自動で添付されるよ。",
  "welcome.report.intro.player":
    "何があったか運営に教えてね。今の画面と通報する相手は自動で添付されるよ。",
  "welcome.report.intro.room":
    "何があったか運営に教えてね。今の画面と部屋コード{room}は自動で添付されるよ。",
  "welcome.report.intro.playerRoom":
    "何があったか運営に教えてね。今の画面、通報する相手、部屋コード{room}は自動で添付されるよ。",
  "welcome.report.kind": "どんな問題？",
  "welcome.report.category.bug": "バグ・不具合",
  "welcome.report.category.player": "プレイヤーの行動",
  "welcome.report.category.account": "アカウント・ログイン",
  "welcome.report.category.other": "その他",
  "welcome.report.what": "何があった？",
  "welcome.report.placeholder": "何をしていて、何がおかしくなった？",
  "welcome.report.send": "報告を送る",
  "welcome.report.thanks": "ありがとう！報告は運営に届いたよ。",
  "welcome.report.failed": "報告を送れなかったよ。",
  "welcome.shards.gained": "虚空のカケラ+{got} · {fighter} {have}/{need}",
  "welcome.shards.gainedOne": "虚空のカケラ+1 · {fighter} {have}/{need}",
  "welcome.shards.ready":
    "虚空のカケラ+{got} · {fighter} {have}/{need}：ミシック解放OK",
  "welcome.rival.beat": "ライバルに勝った！[coins]+{coins}コイン[/coins]",
  "welcome.cup.points": "+{got}カップpt · 今週末{points}pt",
  "welcome.cup.prize": "週末カップ：{place}位 · [coins]+{coins}コイン[/coins]",
  "welcome.cup.prizeShards":
    "週末カップ：{place}位 · [coins]+{coins}コイン[/coins]、虚空のカケラ+{shards}",
  "welcome.cup.prizeChampion":
    "週末カップ優勝！[coins]+{coins}コイン[/coins]、虚空のカケラ+{shards}、カップのフレームもゲット！",
  "welcome.bounty.claimed": "賞金ゲット：[coins]+{coins}コイン[/coins]",
  "welcome.bounty.onYou":
    "{wins}連勝！賞金首になったよ：[coins]{coins}コイン[/coins]",
  "welcome.guide.title": "はじめてガイド",
  "welcome.guide.kicker": "{count}/{total}",
  "welcome.guide.cardKicker": "はじめてガイド · {count}/{total}",
  "welcome.guide.allDone": "ぜんぶ完了",
  "welcome.guide.bot.title": "初めての試合",
  "welcome.guide.bot.hint":
    "かんたんボットとの短い試合。動いて、よけて、スキルを使おう。",
  "welcome.guide.story.title": "ストーリーの最初のステージをクリア",
  "welcome.guide.story.hint":
    "音がひとつ、外れちゃった。だれの音か、見に行こう。",
  "welcome.guide.raid.title": "Cragmuffを倒す",
  "welcome.guide.raid.hint": "初めてのボス。ソロでもOK：自己復活が1回あるよ。",
  "welcome.guide.wear.title": "初めての報酬を装備",
  "welcome.guide.wear.hint":
    "Cragmuffから登場演出がもらえるよ。「着替え」で装備してね。",
  "welcome.guide.lead":
    "数分でゲームの中身をチェック。順番は自由、スキップもOK。",
  "welcome.guide.leadDone":
    "準備バッチリ！新人さんに必要なことはぜんぶ試したよ。楽しんでね！",
  "welcome.guide.done": "完了",
  "welcome.guide.go": "行く",
  "welcome.guide.goAria": "{step}：行く",
  "welcome.guide.opensAt": "レベル{level}で解放",
  "welcome.guide.footDone": "{count}/{total} 完了",
  "welcome.guide.footHidden": "{count}/{total} 完了 · ロビーでは非表示",
  "welcome.guide.hide": "ガイドを隠す",
  "welcome.guide.show": "ロビーに表示",
  "welcome.guide.complete": "はじめてガイド完了。準備バッチリ！",
  "welcome.guide.progressToast": "はじめてガイド · {count}/{total} 完了",
  "welcome.tour.play.title": "「対戦」でバトル開始",
  "welcome.tour.play.text":
    "「対戦」から全モードへ。ソロでもパーティーでも：クイック対戦、ボット、部屋、ボスレイド、Spire、練習。",
  "welcome.tour.rail.title": "ほかは全部ここ",
  "welcome.tour.rail.text":
    "キャラ（全スキルとスキン）、ショップ、デイリーミッション、ランク、フレンド。鍵はレベルアップで開くよ。",
  "welcome.tour.cards.title": "次のステップ",
  "welcome.tour.cards.text":
    "はじめてガイドが次のステップを教えてくれるよ。そのあとはこの星でシーズンの旅路へ。×2が付いてたら今日のXPは2倍！",
  "welcome.tour.fighter.title": "あなたのキャラ",
  "welcome.tour.fighter.text":
    "矢印でキャラを切り替え。それぞれ通常攻撃、スキル3つ、必殺技を持ってるよ。",
  "welcome.tour.scenes.title": "ロビーとプラザ",
  "welcome.tour.scenes.text":
    "プラザはほかのプレイヤーとお散歩できる広場。コインがもらえる小さなデイリークエストもあるよ。",
  "welcome.tour.menu.title": "設定とヘルプ",
  "welcome.tour.menu.text":
    "歯車で設定が開くよ。ヘルプタブに遊び方、操作、はじめてガイド。遊び方からこのツアーをもう一度見られるよ。",
  "welcome.tour.skip": "スキップ",
  "welcome.tour.back": "戻る",
  "welcome.tour.next": "次へ",
  "welcome.tour.done": "OK！",
  "welcome.help.title": "遊び方",
  "welcome.help.topics": "トピック",
  "welcome.help.replayTour": "ロビーツアーをもう一度",
  "welcome.help.guide": "はじめてガイド",
  "welcome.help.basics": "基本",
  "welcome.help.basics.lead":
    "属性キャラたちのリアルタイムバトル。まずはここから。",
  "welcome.help.win.title": "試合に勝つ",
  "welcome.help.win.text":
    "1v1と2v2は{bestOf}本勝負：先に{rounds}ラウンド取った方の勝ち。乱戦は先に{rounds}勝した人の勝ち、何ラウンドかかってもOK。1ラウンドは最大{minutes}分。",
  "welcome.help.play.title": "「対戦」を押す",
  "welcome.help.play.text":
    "「対戦」で上のバーのモードが始まるよ。クイック対戦はほかのプレイヤーを探して、誰もいなければ練習ボットを用意するよ。",
  "welcome.help.fighter.title": "キャラを選ぶ",
  "welcome.help.fighter.text":
    "キャラは{count}体。それぞれ通常攻撃、スキル3つ、必殺技を持ってるよ。ロビーの矢印で切り替え、キャラ画面で全スキルとコンボをチェック。",
  "welcome.help.practise.title": "まずは練習",
  "welcome.help.practise.text":
    "ソロ練習では的のあるコートで全スキルを試せるよ。AI戦のかんたんは最初の本番にぴったり。",
  "welcome.help.battle": "バトル",
  "welcome.help.battle.lead":
    "勝つためのコツ。どのキャラもこのルールで戦うよ。",
  "welcome.help.attack.title": "攻撃し続けよう",
  "welcome.help.attack.text":
    "通常攻撃にクールダウンはなし。1発当てるごとにスキル3つのクールダウンが{seconds}秒縮むよ。",
  "welcome.help.ultimate.title": "必殺技をためる",
  "welcome.help.ultimate.text":
    "金のゲージはダメージを与えても受けてもたまるよ。満タンで4つめのスキルが使える。ラウンドを落とすと次は少したまった状態で始まるよ。",
  "welcome.help.ex.title": "EXでパワーアップ",
  "welcome.help.ex.text":
    "満タン前に必殺技を押すとEX発動（ゲージ{cost}%）：次のスキルが{damage}%強く、{radius}%広くなるよ。",
  "welcome.help.jump.title": "ダッシュとジャンプ",
  "welcome.help.jump.text":
    "ダッシュ（{seconds}秒ごと）で弾をよけよう。光る地面はジャンプで飛び越えて。",
  "welcome.help.cover.title": "物陰に隠れる",
  "welcome.help.cover.text":
    "石ブロックは弾を止めるよ。自分のも相手のも。うまく回り込もう。",
  "welcome.help.orbs.title": "オーブを取ろう",
  "welcome.help.orbs.text":
    "オーブはコートの上と下に出るよ。緑はHPを{heal}%回復、金は必殺技ゲージ{energy}。1v1では1つずつ、2v2と乱戦では全部の場所に1つずつ出るよ。",
  "welcome.help.ring.title": "リングの中にいよう",
  "welcome.help.ring.text":
    "ラウンド最後の{seconds}秒、安全な円が真ん中に縮むよ。外にいるとHPが減るよ。",
  "welcome.help.time.title": "時間切れ",
  "welcome.help.time.text":
    "HPが多く残った方がラウンドの勝ち。同点なら延長戦：誰かが倒れるまで全員のHPが減るよ。",
  "welcome.help.controls": "操作",
  "welcome.help.controls.lead":
    "この端末での操作だよ。切り替えてほかも見てね。",
  "welcome.help.modes": "モード",
  "welcome.help.modes.lead":
    "「対戦」で始められるものぜんぶ。「対戦」の上のバーで選んでね。",
  "welcome.help.quick.title": "クイック対戦",
  "welcome.help.quick.text":
    "ほかのプレイヤーと1v1。誰も探してなければ、待ってる間にボットと練習できるよ。",
  "welcome.help.bots.title": "AI戦",
  "welcome.help.bots.text":
    "かんたん・ふつう・むずかしいのボットと5本勝負。最初の2戦は短め：1ラウンド、次は2本先取。ボット戦でランクは変わらないよ。",
  "welcome.help.rooms.title": "プライベート部屋",
  "welcome.help.rooms.text":
    "1v1、2v2チーム、乱戦（3〜4人）。部屋コードをシェアすれば、フレンドが参加も観戦もできるよ。",
  "welcome.help.raids.title": "ボスレイド",
  "welcome.help.raids.text":
    "チーム（1〜4人）で巨大ボスに挑もう。戦闘前に{offer}個の秘儀から{picks}個選ぶよ。倒れた仲間のそばに立つと復活できる。やさしめのボスはソロに自己復活1回つき。",
  "welcome.help.spire.title": "Spire",
  "welcome.help.spire.text":
    "1階ずつ登って、エコーの群れと各ゾーン頂上のボスに挑もう。毎階のあとに加護を1つ選んで、クリアした階はすぐ保存されるよ。",
  "welcome.help.progress": "成長",
  "welcome.help.progress.lead":
    "遊んでもらえるもの。レベルで戦闘ステータスは変わらないよ。",
  "welcome.help.level.title": "レベルとXP",
  "welcome.help.level.text":
    "試合、レイド、ミッションでXPゲット。レベルで着られる報酬が解放されるよ。バトルはみんな公平。",
  "welcome.help.missions.title": "デイリーミッション",
  "welcome.help.missions.text":
    "毎日新しいミッション、報酬はコインとXP。タップで何がカウントされるか見られるよ。",
  "welcome.help.journey.title": "旅路",
  "welcome.help.journey.text":
    "シーズンのトラック：遊んでティアを上がり、フレームや報酬を解放しよう。",
  "welcome.help.ranks.title": "ランク",
  "welcome.help.ranks.text":
    "対人戦でレートが変わるよ。SproutからLegendまで登ろう：各段階の称号はずっとあなたのもの。",
  "welcome.help.shop.title": "ショップと着替え",
  "welcome.help.shop.text":
    "コインでスキンや見た目をゲット。持ってるもの（レイド報酬も）は「着替え」で装備してね。",
  "welcome.help.social": "プラザとフレンド",
  "welcome.help.social.lead": "一緒に遊んでも、まったりしてもOK。",
  "welcome.help.plaza.title": "プラザ",
  "welcome.help.plaza.text":
    "ほかのプレイヤーとお散歩、エモート、チャット。今日のプラザには小さなデイリークエスト（ゴール、1周、落ちてくるオーブキャッチ）があって、コインがもらえるよ。",
  "welcome.help.gifts.title": "ギフトボックス",
  "welcome.help.gifts.text":
    "プラザでギフトボタン（T）をタップして箱を投げよう：中のオーブは近くのプレイヤーへ。{every}個キャッチされるごとに{coins}コイン（1日{daily}まで）。1日{free}個もらえて、クエストやレアな魚でもっと増えるよ。",
  "welcome.help.catch.title": "オーブをキャッチ",
  "welcome.help.catch.text":
    "ほかの人のギフトオーブの上を歩こう。金のコインオーブは{coins}コイン（1日{daily}個）。オーブシャワーの{orbs}個ぜんぶキャッチで無料ギフトボックス。レアな虹の箱は近くのみんなをキラキラにするよ。",
  "welcome.help.friends.title": "フレンドとパーティー",
  "welcome.help.friends.text":
    "フレンドを追加して、誰がオンラインか見て、ロビーの空き枠から招待しよう。パーティーなら一緒に対戦もレイドもできるよ。",
  "welcome.help.chat.title": "チャット",
  "welcome.help.chat.text":
    "プロフィールの隣のチャットボタン：パーティー、チーム、部屋、プラザで話したり、フレンドにメッセージしたり。",
  "welcome.help.go.mode": "モードを選ぶ",
  "welcome.help.go.fighters": "キャラを見る",
  "welcome.help.go.practice": "ソロ練習",
  "welcome.help.go.raids": "レイドを開く",
  "welcome.help.go.spire": "Spireを開く",
  "welcome.help.go.missions": "ミッションを開く",
  "welcome.help.go.journey": "旅路を開く",
  "welcome.help.go.ranks": "ランクを開く",
  "welcome.help.go.shop": "ショップを開く",
  "welcome.help.go.plaza": "プラザへ",
  "welcome.help.go.friends": "フレンドを開く",
  "welcome.help.go.keys": "キーを変える",
  "welcome.help.device": "端末",
  "welcome.help.device.touch": "タッチ",
  "welcome.help.device.keys": "キーボード",
  "welcome.help.device.pad": "コントローラー",
  "welcome.help.touch.move": "左側",
  "welcome.help.touch.moveWhat": "画面の左半分のどこでもドラッグして移動",
  "welcome.help.touch.attack": "攻撃",
  "welcome.help.touch.attackWhat":
    "大きいボタン。長押しで攻撃し続けるよ。一番近い敵を自動で狙う",
  "welcome.help.touch.skills": "スキル",
  "welcome.help.touch.skillsWhat":
    "丸いボタン3つ。大きい4つめが必殺技（満タン前はEX）",
  "welcome.help.touch.dash": "ダッシュ · ジャンプ",
  "welcome.help.touch.dashWhat": "弾をよける · 地面の攻撃を飛び越える",
  "welcome.help.touch.target": "ターゲット",
  "welcome.help.touch.targetWhat": "照準ボタンで狙う敵を選ぶ",
  "welcome.help.touch.settings": "設定",
  "welcome.help.touch.settingsWhat": "歯車：サウンド、グラフィック、操作など",
  "welcome.help.keys.move": "移動 · マウスで照準",
  "welcome.help.keys.movePad": "移動 · 右スティックで照準",
  "welcome.help.keys.basic": "通常攻撃 · 長押しで連続攻撃",
  "welcome.help.keys.skills": "スキル · 最後が必殺技（満タン前はEX）",
  "welcome.help.keys.skillsPreview":
    "スキル · 最後が必殺技（満タン前はEX）· 長押しでプレビュー、離して発動",
  "welcome.help.keys.dash": "ダッシュ",
  "welcome.help.keys.jump": "ジャンプ",
  "welcome.help.keys.settings": "設定 · キーは「操作」で変更",
  "welcome.controls.title": "操作",
  "welcome.controls.heading": "自分好みに。",
  "welcome.controls.back": "設定に戻る",
  "welcome.controls.touch": "タッチ",
  "welcome.controls.raidCourt": "レイドでコート全体",
  "welcome.controls.raidCourtHint":
    "ボス戦で自分のキャラを追わずに、コート全体を表示するよ。キャラは小さめに見えるよ。",
  "welcome.controls.touchNote":
    "スティックとボタンは画面に合わせて自動で配置。一番近い相手を狙って、照準ボタンで別の相手に切り替え。",
  "welcome.controls.more": "キーボード、マウス、コントローラー",
  "welcome.controls.cast": "スキルの発動",
  "welcome.controls.cast.preview": "照準プレビュー",
  "welcome.controls.cast.previewHint":
    "スキルキーを長押しで着弾点を表示、離して発動。サッと押せばすぐ発動。",
  "welcome.controls.cast.instant": "即発動",
  "welcome.controls.cast.instantHint": "キーを押した瞬間に発動。",
  "welcome.controls.assist": "エイムアシスト（マウス）",
  "welcome.controls.assistHint":
    "通常攻撃はカーソル近くの相手に吸い付くよ。スキルはいつも狙ったところへ。",
  "welcome.controls.bindingsAria": "キー設定",
  "welcome.controls.groupAria": "{group}のキー",
  "welcome.controls.group.movement": "移動",
  "welcome.controls.group.combat": "戦闘",
  "welcome.controls.head.action": "アクション",
  "welcome.controls.head.main": "メイン",
  "welcome.controls.head.backup": "サブ",
  "welcome.controls.mainKeyAria": "{action}、メインキー",
  "welcome.controls.backupKeyAria": "{action}、サブキー",
  "welcome.controls.action.up": "上へ移動",
  "welcome.controls.action.left": "左へ移動",
  "welcome.controls.action.down": "下へ移動",
  "welcome.controls.action.right": "右へ移動",
  "welcome.controls.action.basic": "通常攻撃（長押し）",
  "welcome.controls.action.skill1": "スキル1",
  "welcome.controls.action.skill2": "スキル2",
  "welcome.controls.action.skill3": "スキル3",
  "welcome.controls.action.skill4": "必殺技（スキル4）",
  "welcome.controls.action.dash": "ダッシュ",
  "welcome.controls.action.jump": "ジャンプ",
  "welcome.controls.bindingNote":
    "枠をクリックして、キーを押すか使いたいマウスボタンでクリックしてね。Deleteで消去、Escでキャンセル。",
  "welcome.controls.reset": "初期設定に戻す",
  "welcome.controls.resetDone": "初期のキーに戻したよ。",
  "welcome.controls.listening": "キーを押してね…",
  "welcome.controls.reserved":
    "{key}はブラウザが使ってるよ。別のキーにしてね。",
  "welcome.controls.clearedMain": "{action}：メインキーを消去したよ。",
  "welcome.controls.clearedBackup": "{action}：サブキーを消去したよ。",
  "welcome.controls.bound": "{key}が{action}になったよ。",
  "welcome.controls.boundTaken":
    "{key}が{action}になったよ（{from}から移動）。",
  "welcome.controls.pad": "コントローラー",
  "welcome.controls.pad.connected": "接続中",
  "welcome.controls.pad.waiting":
    "コントローラーをつなぐかペアリングして、どれかボタンを押してね。",
  "welcome.controls.pad.menu": "メニュー",
  "welcome.controls.pad.move": "移動",
  "welcome.controls.pad.aim": "照準（中央：一番近い相手を狙う）",

  "welcome.sent.kicker.signup": "あと少し",
  "welcome.sent.kicker.reset": "パスワード再設定",
  "welcome.sent.kicker.change": "新しいアドレス",
  "welcome.sent.kicker.save": "アカウントを保存",
  "welcome.sent.kicker.unconfirmed": "まだ未確認",
  "welcome.sent.title.signup": "メールをチェック！",
  "welcome.sent.title.reset": "メールをチェック！",
  "welcome.sent.title.change": "新しいアドレスを確認してね",
  "welcome.sent.title.unconfirmed": "先にメールを確認してね",
  "welcome.sent.to.signup": "確認リンクを送ったよ：",
  "welcome.sent.to.reset":
    "このアドレスのアカウントがあれば、再設定リンクが届くよ：",
  "welcome.sent.to.change": "リンクを送ったよ：",
  "welcome.sent.to.unconfirmed":
    "アカウントはこのアドレスに送ったリンク待ちだよ：",
  "welcome.sent.note.signup":
    "リンクをタップしてアカウントを確認したら、ログインしてね。アプリが入ったスマホなら、リンクでTussleTailsが開くよ。",
  "welcome.sent.note.reset": "リンクをタップして新しいパスワードを決めてね。",
  "welcome.sent.note.change":
    "リンクをタップすると変更完了。前のアドレスにもリンクが来たら、両方確認してね。それまでは今のメールでログインしてね。",
  "welcome.sent.note.save":
    "確認したら、ログイン画面の「パスワードを忘れた？」でパスワードを決めてね。その間も遊び続けてOK！",
  "welcome.sent.note.unconfirmed":
    "そのメールのリンクをタップしてからログインしてね。見つからない？もう一度送るよ。",
  "welcome.sent.spam": "届いてない？迷惑メールやプロモーションも見てみてね。",
  "welcome.sent.resend": "再送信",
  "welcome.sent.resendIn": "{seconds}秒後に再送信",
  "welcome.sent.sending": "送信中…",
  "welcome.sent.again": "もう一度送ったよ！受信箱を見てね。",
  "welcome.sent.failed": "送れなかったよ。少ししてからもう一度試してね。",
  "welcome.sent.ok": "OK",
  "welcome.link.checking": "リンクを確認中…",
  "welcome.link.confirmed.kicker": "メール確認完了",
  "welcome.link.confirmed.title": "準備OK！",
  "welcome.link.confirmed.text":
    "TussleTailsのアカウントができたよ。アリーナで会おうね。",
  "welcome.link.changed.kicker": "メール変更完了",
  "welcome.link.changed.title": "ばっちり！",
  "welcome.link.changed.text":
    "アカウントはこのアドレスになったよ。次からはこれでログインしてね。",
  "welcome.link.halfway.kicker": "メール変更",
  "welcome.link.halfway.title": "あとリンク1つ",
  "welcome.link.halfway.text":
    "このアドレスは確認できたよ。もう一方のアドレスに送ったリンクを開くと変更完了。",
  "welcome.link.reset.kicker": "パスワード再設定",
  "welcome.link.reset.title": "新しいパスワードを決めてね",
  "welcome.link.reset.save": "パスワードを保存",
  "welcome.link.reset.short": "8文字以上にしてね。",
  "welcome.link.resetDone.kicker": "パスワード変更完了",
  "welcome.link.resetDone.title": "新しいパスワードを保存したよ！",
  "welcome.link.resetDone.text": "次のログインから使ってね。",
  "welcome.link.expired.kicker": "リンク期限切れ",
  "welcome.link.expired.title": "このリンクは期限切れだよ",
  "welcome.link.expired.text":
    "メールのリンクは1回だけ、しかも少しの間だけ使えるよ。確認済みならそのままログインしてね。まだなら、ゲームで新しいリンクをもらってね。",
  "welcome.link.failed.kicker": "リンクの問題",
  "welcome.link.failed.title": "うまくいかなかったよ",
  "welcome.link.failed.text": "通信を確認して、もう一度試してね。",
  "welcome.link.app.login":
    "アプリで遊んでる？TussleTailsに戻ってログインしてね。",
  "welcome.link.app.newEmail":
    "アプリで遊んでる？TussleTailsに戻って、新しいメールでログインしてね。",
  "welcome.link.app.newPassword":
    "アプリで遊んでる？TussleTailsに戻って、新しいパスワードでログインしてね。",
  "welcome.link.play": "Webで遊ぶ",
  "welcome.link.retry": "もう一度",
};
export default lines;
