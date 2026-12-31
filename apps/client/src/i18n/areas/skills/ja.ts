/** Japanese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { skills } from "./en";

const lines: Lines<typeof skills> = {
  // Voltkit
  "skills.role.voltkit": "遠距離スピード型",
  "skills.bio.voltkit":
    "触角に静電気をためこむフクロモモンガの子。トラブルは滑空でかわし、遠くからでもしっかり強い。",
  "skills.name.spark-dart": "スパークダート",
  "skills.text.spark-dart": "速い電撃弾。",
  "skills.name.static-lance": "スタティックランス",
  "skills.text.static-lance":
    "狙った方向へ超高速の電撃。少しのあいだマヒさせる。",
  "skills.name.lightning-rod": "避雷針",
  "skills.text.lightning-rod":
    "狙った場所に3秒間ロッドを立てる。自分とロッドを結ぶ線を横切った敵にダメージとマヒ。壁があると線は切れる。",
  "skills.name.static-glide": "スタティックグライド",
  "skills.text.static-glide":
    "放電で近くの敵を押し出してスローにしたあと滑空。空中にいて、30%速くなる。",
  "skills.name.thunderstorm": "サンダーストーム",
  "skills.text.thunderstorm":
    "狙いに一番近い敵へ、コートのどこにいても4発の雷が落ちる。どれもマヒつき。",
  "skills.combo.voltkit": "チャージ",
  "skills.combo.voltkit.text":
    "スタティックグライドでVoltkitがチャージ状態に。チャージ中に投げたスタティックランスはマヒの代わりにスタン。",

  // Cindrake
  "skills.role.cindrake": "バースト火力",
  "skills.bio.cindrake":
    "生きた炎のトサカをもつ、ずんぐりマグマイモリ。やけどを重ねて、近距離で一番痛い一撃を出す。",
  "skills.name.cinder-snap": "火の粉スナップ",
  "skills.text.cinder-snap": "目の前に短く炎を吹く。",
  "skills.name.crest-flare": "トサカフレア",
  "skills.text.crest-flare": "0.5秒間、短い円すい状の炎。やけどさせる。",
  "skills.name.magma-leap": "マグマリープ",
  "skills.text.magma-leap":
    "狙った方向へ地面攻撃を飛びこえてジャンプし、着地点で噴火。やけどさせる。",
  "skills.name.heat-cracks": "ヒートクラック",
  "skills.text.heat-cracks": "体のひび割れが2.5秒間開いて、近くの敵を焼く。",
  "skills.name.sunfire-pillar": "日輪の火柱",
  "skills.text.sunfire-pillar": "3秒間、狙いについてくる火柱。やけどさせる。",
  "skills.combo.cindrake": "焦げ",
  "skills.combo.cindrake.text":
    "トサカフレアで焦げ状態に。マグマリープは焦げた相手に35%強く入り、やけども2倍長く続く。",

  // Tidefin
  "skills.role.tidefin": "身軽なアサシン",
  "skills.bio.tidefin":
    "川の帯をしめたウーパールーパーの剣士。最速のキャラ。つついて、すり抜けて、再生して、とどめを刺す。",
  "skills.name.tide-needle": "タイドニードル",
  "skills.text.tide-needle": "速い水弾。",
  "skills.name.gill-siphon": "エラ吸い",
  "skills.text.gill-siphon":
    "狙いに一番近い敵と2秒間つながって吸いとる。与えたダメージの半分を回復。",
  "skills.name.river-dash": "リバーダッシュ",
  "skills.text.river-dash":
    "狙った方向へ敵をすり抜けてダッシュ。敵を1体すり抜けるとクールダウンが3秒に。",
  "skills.name.tide-double": "潮の分身",
  "skills.text.tide-double":
    "攻撃を1発ふせぐ分身を残して、速くなって離脱。少し回復もする。",
  "skills.name.riptide-wave": "激流ウェーブ",
  "skills.text.riptide-wave":
    "2枚の水の壁が狙った方向へ壁もこえてコートを流れ、敵を運んでいく。壁にぶつかった敵はスタン。",
  "skills.combo.tidefin": "びしょぬれ",
  "skills.combo.tidefin.text":
    "リバーダッシュですり抜けた敵はびしょぬれに。激流ウェーブはびしょぬれの相手に30%多くダメージ。",

  // Auralynx
  "skills.role.auralynx": "カウンター特化",
  "skills.bio.auralynx":
    "クリスタルの拳をもつオオヤマネコの拳法家。タフで辛抱強く、雑な攻撃にはとことん容赦ない。",
  "skills.name.prism-jab": "プリズムジャブ",
  "skills.text.prism-jab": "近距離のエネルギーパンチ。",
  "skills.name.prism-shot": "プリズムショット",
  "skills.text.prism-shot": "スローにするクリスタルのかけらを投げる。",
  "skills.name.shatter-paw": "砕きの肉球",
  "skills.text.shatter-paw":
    "肉球スマッシュ。大きくノックバックして、少しスタン。",
  "skills.name.facet-guard": "ファセットガード",
  "skills.text.facet-guard":
    "狙った方向へ跳びこむ。1.6秒間、飛び道具のダメージが半分になって35%を跳ね返し、近接攻撃のダメージは30%減る。",
  "skills.name.crystal-cage": "クリスタルケージ",
  "skills.text.crystal-cage":
    "2.5秒間、まわりにクリスタルの輪が立つ。何も通れない。中の敵はダメージを受けて引き寄せられる。",
  "skills.combo.auralynx": "構え",
  "skills.combo.auralynx.text":
    "ファセットガードで攻撃を跳ね返すと砕きの肉球が構え状態に。ダメージ40%アップ、スタンも長くなる。",

  // Lumoth
  "skills.role.lumoth": "オールラウンダー",
  "skills.bio.lumoth":
    "光る粉をまく、もふもふの蛾。どの距離でもバランスよし。着火すれば、どんな戦いもスピード勝負に。",
  "skills.name.glint": "きらめき",
  "skills.text.glint": "光る星の弾。",
  "skills.name.wing-dust": "羽の鱗粉",
  "skills.text.wing-dust": "鱗粉を5つ、扇状にばらまく。",
  "skills.name.eyespot-flash": "目玉フラッシュ",
  "skills.text.eyespot-flash": "近くの敵を攻撃。こっちを狙っている敵はスタン。",
  "skills.name.kindle": "着火",
  "skills.text.kindle": "5秒間、与えるダメージが25%アップ、攻撃が30%速くなる。",
  "skills.name.radiant-flare": "光のフレア",
  "skills.text.radiant-flare":
    "狙った場所のフレアが2秒間まわりの敵を引き寄せ、そのあと弾けてスタン。",
  "skills.combo.lumoth": "着火中",
  "skills.combo.lumoth.text":
    "着火中に使った光のフレアは、引き寄せと爆発の範囲が25%広がる。",

  // Mystowl
  "skills.role.mystowl": "高火力デュエリスト",
  "skills.bio.mystowl":
    "宙に浮かぶ三つ目のフクロウ。遅くて重い攻撃。第三の目のビーム、黙らせるシーッ、翼のマントで場を支配する。",
  "skills.name.mind-dart": "マインドダート",
  "skills.text.mind-dart": "サイキック弾。",
  "skills.name.third-eye-ray": "第三の目ビーム",
  "skills.text.third-eye-ray":
    "狙った方向へ一瞬で届くビーム。スローにする。壁でふさがれる。",
  "skills.name.hush": "シーッ",
  "skills.text.hush":
    "近くの敵を押し返して沈黙させる。1.2秒間スキルが使えない。",
  "skills.name.wing-cloak": "翼のマント",
  "skills.text.wing-cloak": "3秒間、ダメージを60%ふせぐ。",
  "skills.name.mind-maze": "心の迷宮",
  "skills.text.mind-maze":
    "狙った場所に迷宮。つかまった敵はダメージを受けて混乱し、移動が逆になる。",
  "skills.combo.mystowl": "ぼんやり",
  "skills.combo.mystowl.text":
    "シーッで相手がぼんやりに。心の迷宮はぼんやりした相手に40%多くダメージ。",

  // Terradon
  "skills.role.terradon": "防御タンク",
  "skills.bio.terradon":
    "大地そのものを動かす、ねぼすけな岩のカメ。甲羅で壁を跳ね回り、コートをゆらし、歩く山になって目覚める。",
  "skills.name.boulder-swipe": "岩石なぎ払い",
  "skills.text.boulder-swipe": "目の前を大きくなぎ払う。",
  "skills.name.shell-ricochet": "甲羅リバウンド",
  "skills.text.shell-ricochet":
    "甲羅にこもって狙った方向へ発射。壁で2回まで跳ね返り、敵をはじき飛ばす。",
  "skills.name.shell-up": "甲羅ごもり",
  "skills.text.shell-up":
    "1.5秒間甲羅にこもる（動けない）。受けるダメージ45%ダウン、飛び道具の40%を跳ね返して回復し、最後に飛び出して敵を押しのける。",
  "skills.name.aftershock": "余震",
  "skills.text.aftershock":
    "3秒間まわりの地面がゆれる。動いた敵はダメージを受けてスローに。ダッシュかジャンプしたらスタン。",
  "skills.name.mountain-wake": "山の目覚め",
  "skills.text.mountain-wake":
    "4秒間、山になる。40%速く、大きくなって、止められない。ぶつかった敵は投げ飛ばされる。",
  "skills.combo.terradon": "グラグラ",
  "skills.combo.terradon.text":
    "余震で敵がグラグラに。甲羅リバウンドはグラグラの敵に30%強く当たり、0.8秒スタンさせる。",

  // Duskveil
  "skills.role.duskveil": "トリックスター / エリア制圧",
  "skills.bio.duskveil":
    "フードをかぶったランタンの幽霊。呪いのランタンを吊るして陣地を守り、鬼火が照らした相手を影から仕留める。",
  "skills.name.lantern-wisp": "ランタンの灯",
  "skills.text.lantern-wisp": "おばけの弾。",
  "skills.name.shade-crawl": "這う影",
  "skills.text.shade-crawl":
    "影が最初に届いた敵をしばる。ダメージと短い拘束（移動もダッシュもできない）。",
  "skills.name.ghostfire": "鬼火",
  "skills.text.ghostfire": "3つの鬼火が相手を焼いて照らし出す（照らされ中）。",
  "skills.name.haunted-lantern": "呪いのランタン",
  "skills.text.haunted-lantern":
    "狙った場所にランタンを吊るす。4秒間、光の中で一番近い敵を撃つ。",
  "skills.name.wraith-hunt": "亡霊狩り",
  "skills.text.wraith-hunt":
    "亡霊が3秒間、壁を抜けて一番近い敵を追う。体力20%未満の敵はノックアウト。",
  "skills.combo.duskveil": "照らされ中",
  "skills.combo.duskveil.text":
    "鬼火で敵を照らす。這う影は照らされた相手に25%多くダメージを与え、0.9秒拘束する。",

  // Coilemur
  "skills.role.coilemur": "グラップラー",
  "skills.bio.coilemur":
    "しましまのしっぽが生きた電磁石のワオキツネザル。逃げる相手を引き戻して、もう離さない。",
  "skills.name.coil-swipe": "コイルスワイプ",
  "skills.text.coil-swipe": "目の前をパチパチすばやくひっかく。",
  "skills.name.magnet-lash": "マグネットウィップ",
  "skills.text.magnet-lash":
    "狙った方向へしっぽをしならせる。最初に当たった敵を手元まで引きずる。",
  "skills.name.static-clamp": "静電クランプ",
  "skills.text.static-clamp":
    "目の前の敵に電荷をくっつける。少しして爆発し、マヒさせて近くの敵にも飛び火する。",
  "skills.name.live-wire": "ライブワイヤー",
  "skills.text.live-wire":
    "30%速く走り、狙いに一番近い敵と2.5秒間ワイヤーでつながる。離れすぎるとワイヤーが引き戻してマヒさせる。",
  "skills.name.electromagnet": "電磁石",
  "skills.text.electromagnet":
    "2秒間、近くの敵をみんな引き寄せてビリビリさせる。",
  "skills.combo.coilemur": "磁化",
  "skills.combo.coilemur.text":
    "マグネットウィップで磁化させる。磁化した相手の静電クランプはすぐ爆発し、35%多くダメージを与えてスタン。",

  // Pyranda
  "skills.role.pyranda": "砲撃手",
  "skills.bio.pyranda":
    "しっぽの先に炎がともる、恥ずかしがりのレッサーパンダ（“火の狐”）。後ろから燃える栗を投げこみ、つかまるとしっぽにくるまる。",
  "skills.name.ember-lob": "火の粉ロブ",
  "skills.text.ember-lob":
    "遠くまで飛ぶ火の粉。近くで当たった敵はノックバック。",
  "skills.name.chestnut-mortar": "焼き栗砲",
  "skills.text.chestnut-mortar":
    "燃える栗を壁ごしに狙った場所へ投げる。やけどさせる。",
  "skills.name.hot-coals": "あつあつ炭火",
  "skills.text.hot-coals": "4秒間、上に立った相手をやけどさせる炭火をまく。",
  "skills.name.ember-curtain": "火の粉カーテン",
  "skills.text.ember-curtain":
    "狙った場所を横切る火の粉のカーテンを3秒間。敵の飛び道具を焼き払い、上にいる敵をやけどさせてノックバック。",
  "skills.name.chestnut-storm": "焼き栗ストーム",
  "skills.text.chestnut-storm":
    "5つの栗の爆発が壁をこえて狙った方向へ進む。ダメージ、やけど、押し出し。",
  "skills.combo.pyranda": "こんがり",
  "skills.combo.pyranda.text":
    "あつあつ炭火で敵がこんがり。焼き栗砲はこんがりした相手に30%多くダメージ。",

  // Glacelle
  "skills.role.glacelle": "氷の足止め役",
  "skills.bio.glacelle":
    "氷の棚からやってきた、ふわふわ浮かぶクリオネ。スローにしてからカチコチに凍らせる。本物の凍結を使える唯一のキャラ。",
  "skills.name.rime-shard": "霜のかけら",
  "skills.text.rime-shard": "小さな氷のかけら。",
  "skills.name.black-ice": "ブラックアイス",
  "skills.text.black-ice":
    "狙った場所に2秒間ブラックアイス。上にいる敵はつるつる滑ってダメージを受ける。",
  "skills.name.frost-bloom": "霜の花",
  "skills.text.frost-bloom":
    "狙った場所に霜の花が咲き、少しして中にいる全員を凍らせる。",
  "skills.name.frost-breath": "凍える息",
  "skills.text.frost-breath":
    "1秒間、スローにする冷たい円すいの息。4回続けて当てると敵はカチコチに凍る。",
  "skills.name.whiteout": "ホワイトアウト",
  "skills.text.whiteout":
    "狙った場所に2.6秒間の吹雪。最初の突風で凍結、あとはチクチク。",
  "skills.combo.glacelle": "ひんやり",
  "skills.combo.glacelle.text":
    "ブラックアイスでひんやり。霜の花はひんやりした相手に30%強く当たり、長く凍らせる。",

  // Halcyra
  "skills.role.halcyra": "スナイパー",
  "skills.bio.halcyra":
    "クリスタルのくちばしでオーラを集めるカワセミ。アリーナ最長の射程と、いちばん打たれ弱い体。",
  "skills.name.aura-quill": "オーラの羽根",
  "skills.text.aura-quill":
    "速くて遠くまで飛ぶ羽根。遠くまで飛ぶほどダメージが最大50%アップ。",
  "skills.name.pinning-quill": "縫い止めの羽根",
  "skills.text.pinning-quill":
    "重い羽根で相手を1.4秒つなぎとめる。当たった場所から遠くへ行けない。",
  "skills.name.focus-shot": "集中ショット",
  "skills.text.focus-shot":
    "少し狙ってから、コートを貫く一瞬のビームを撃つ。遠いほど高ダメージ。壁でふさがれる。",
  "skills.name.halcyon-rewind": "カワセミ巻き戻し",
  "skills.text.halcyon-rewind":
    "2秒前にいた場所へ飛びもどり、そのあいだに減った体力を少し取りもどす。",
  "skills.name.skyline-lance": "地平の槍",
  "skills.text.skyline-lance":
    "長いチャージのあと、オーラの槍がコート全体を貫く。壁とデコイで止まる。",
  "skills.combo.halcyra": "縫い止め",
  "skills.combo.halcyra.text":
    "縫い止めの羽根で相手をつなぎとめる。集中ショットは縫い止めた相手に35%多くダメージ。",

  // Sunbara
  "skills.role.sunbara": "サポート",
  "skills.bio.sunbara":
    "頭に光るゆずをのせて日なたぼっこするカピバラ。みんなの友だち。遠くから仲間を回復する。",
  "skills.name.sunseed": "陽だまりの種",
  "skills.text.sunseed": "あたたかい光の種。",
  "skills.name.yuzu-toss": "ゆず投げ",
  "skills.text.yuzu-toss": "はじけるゆず。与えたダメージの5分の1を回復。",
  "skills.name.warm-spring": "ぽかぽか温泉",
  "skills.text.warm-spring":
    "狙った場所に3.5秒間温泉をわかす。中の味方を回復し、自分は半分回復。",
  "skills.name.daybreak": "夜明け",
  "skills.text.daybreak": "まわりに光がひらめき、少しのあいだスタンさせる。",
  "skills.name.sunlink": "サンリンク",
  "skills.text.sunlink":
    "狙いに一番近い味方と日の光でつながり、4秒間回復する。届く味方がいなければ自分を回復（少なめ）。",
  "skills.combo.sunbara": "ゆず香",
  "skills.combo.sunbara.text":
    "ゆず投げで敵にゆず香。夜明けはゆず香の相手をほぼ2倍長くスタンさせる。",

  // Astrabun
  "skills.role.astrabun": "ワープ型デュエリスト",
  "skills.bio.astrabun":
    "もちつき杵をもった月のウサギ。空間をぴょんと跳んで、きみの真上に着地する。",
  "skills.name.mallet-bop": "杵でポカッ",
  "skills.text.mallet-bop": "もちつき杵でポカッとたたく。",
  "skills.name.moon-hop": "月ジャンプ",
  "skills.text.moon-hop":
    "狙った方向へワープ（壁は抜けられない）。着地点で小さく爆発。",
  "skills.name.mochi-pound": "もちつき",
  "skills.text.mochi-pound":
    "杵で3回つく。1.4秒以内にもう一度使うと次の一撃。3回目はスタンとノックバック。",
  "skills.name.sticky-mochi": "ねばねばもち",
  "skills.text.sticky-mochi":
    "ねばねばのもち。最初に当たった敵は0.9秒間、移動技封じ（ダッシュもジャンプもできない）。",
  "skills.name.full-moon": "満月",
  "skills.text.full-moon":
    "高く舞い上がり、狙った場所へ大きな衝撃波で落下する。",
  "skills.combo.astrabun": "月明かり",
  "skills.combo.astrabun.text":
    "月ジャンプから2秒以内の最初のもちつきは、ダメージが35%アップ。",

  // Wombolder
  "skills.role.wombolder": "突進型",
  "skills.bio.wombolder":
    "岩みたいなおしりのウォンバット。ブルドーザーみたいに突っこみ、おしりでガードして、ずっと穴を掘っている。",
  "skills.name.rump-bump": "おしりアタック",
  "skills.text.rump-bump": "おしりで広くドンと押す。",
  "skills.name.burrow-rush": "穴掘りラッシュ",
  "skills.text.burrow-rush":
    "狙った方向へ突進。最初に当たった敵をノックバックしてスタン。壁にぶつけるとさらに強力。",
  "skills.name.bush-boomerang": "しげみブーメラン",
  "skills.text.bush-boomerang": "行きと帰りの2回、敵に当たるブーメラン。",
  "skills.name.grudge-thump": "恨みのドスン",
  "skills.text.grudge-thump":
    "近くの敵を1.1秒挑発して、こっちへ歩かせる。自分はふんばり状態。ノックバックも引き寄せも効かない。",
  "skills.name.landslide": "地すべり",
  "skills.text.landslide":
    "止められない長い突進で、ぶつかると噴き上がる。壁にぶつけるとさらに大ダメージ。",
  "skills.combo.wombolder": "ペチペチ",
  "skills.combo.wombolder.text":
    "しげみブーメランでペチペチ状態に。穴掘りラッシュはペチペチの相手に30%強く当たり、スタンも長い。",

  // Shadopus
  "skills.role.shadopus": "ステルスアサシン",
  "skills.bio.shadopus":
    "自分の墨に消える真夜中のタコ。もろくて速くて、振り向いたときにはもういない。",
  "skills.name.tentacle-lash": "触手ムチ",
  "skills.text.tentacle-lash": "触手ですばやくムチ打つ。",
  "skills.name.ink-jet": "墨ジェット",
  "skills.text.ink-jet": "目に墨を。0.7秒間暗闇になり、通常攻撃が外れる。",
  "skills.name.ink-strike": "インクストライク",
  "skills.text.ink-strike": "目の前に8本腕の鋭い一撃。",
  "skills.name.ink-cloud": "墨けむり",
  "skills.text.ink-cloud":
    "2.5秒間姿を消して一気に加速。スキルを使うかダメージを受けると見つかる。そのあと最初の一撃は30%アップ。",
  "skills.name.kraken-grasp": "クラーケンの手",
  "skills.text.kraken-grasp":
    "目の前の敵をつかんで狙った方向へ投げる。壁にぶつけるとさらに大ダメージ。落ちた先の敵にも半分のダメージ。",
  "skills.combo.shadopus": "墨まみれ",
  "skills.combo.shadopus.text":
    "墨ジェットで敵を墨まみれ（と暗闇）に。インクストライクは墨まみれの相手に40%多くダメージ。",

  // Pangrove
  "skills.role.pangrove": "装甲ディガー",
  "skills.bio.pangrove":
    "うろこが生きた葉っぱのセンザンコウ。3枚のよろいが攻撃を受けとめる。ベロで飛びつき、コートの下を掘って足元から飛び出し、よろいを刃にして飛ばし、嵐のように振り回す。",
  "skills.name.scale-swipe": "うろこスワイプ",
  "skills.text.scale-swipe": "目の前を葉っぱのうろこでひっかく。",
  "skills.name.tongue-grapple": "ベロフック",
  "skills.text.tongue-grapple":
    "ねばねばのベロ。最初に当たった敵はスローになり、自分がそこへ飛びつく。壁に当たれば壁へ飛ぶ。",
  "skills.name.scale-shrapnel": "うろこ散弾",
  "skills.text.scale-shrapnel":
    "よろいを2枚はがして扇状の刃にして飛ばす。よろいが多いほど刃も多い。よろいはまた生える。",
  "skills.name.tunnel": "トンネル",
  "skills.text.tunnel":
    "最大1秒、地中にもぐる（もう一度使うと出てくる）。何も当たらない。出てくるときに近くの敵を吹き飛ばし、よろいが1枚生える。",
  "skills.name.leaf-storm": "リーフストーム",
  "skills.text.leaf-storm":
    "3枚の葉の刃が2.5秒間まわりを回り、敵をスローにして押し出し、最後に弾ける。そのあいだノックバックされない。",
  "skills.combo.pangrove": "くっつき",
  "skills.combo.pangrove.text":
    "ベロフックでPangroveがくっつき状態に。2.5秒以内のうろこ散弾はダメージ35%アップ。",

  // Mossloth
  "skills.role.mossloth": "時の庭師",
  "skills.bio.mossloth":
    "背中にコケの庭をのせたミユビナマケモノ。じっとしているとコケが育つ。育つ種をまき、時間そのものを遅くし、のんびり場所を入れかえる。",
  "skills.name.seed-spit": "タネ飛ばし",
  "skills.text.seed-spit": "かたいタネをぷっと飛ばす。",
  "skills.name.seedling": "芽ばえ",
  "skills.text.seedling":
    "狙った場所にタネを植える（3つまで）。最初に踏んだ敵はダメージを受けて拘束される。育っているほど強い。",
  "skills.name.sloth-time": "ナマケタイム",
  "skills.text.sloth-time":
    "狙った場所に3秒間バブル。中の敵と飛び道具はスピードが3分の1に。",
  "skills.name.lazy-swap": "ぐうたらスワップ",
  "skills.text.lazy-swap":
    "狙いに一番近い敵か自分の芽ばえと場所を入れかえる。入れかえた敵はスローに。",
  "skills.name.overgrowth": "生い茂り",
  "skills.text.overgrowth":
    "狙った場所に2.5秒間ワイルドな庭。上の敵をスローにし、最後まで残った相手を拘束する。自分の芽ばえが花開く。",
  "skills.combo.mossloth": "時止め",
  "skills.combo.mossloth.text":
    "状態異常（ナマケタイムの中、スワップでスロー、拘束）の敵が踏んだ芽ばえは、ダメージ40%アップ。",

  // Passives
  "skills.passive.plates": "葉っぱのよろい",
  "skills.passive.plates.text":
    "背中に3枚の葉っぱのよろい。10ダメージ以上の攻撃で1枚割れ、通るのは40%だけ。2.5秒ダメージを受けないとまた生えてくる（2秒ごとに1枚）。うろこ散弾で使い、トンネルから出ると1枚生える。",
  "skills.passive.moss": "コケ",
  "skills.passive.moss.text":
    "じっとしているとコケが育つ。0.5秒ごとに1スタック、最大5。1スタックごとに受けるダメージ5%ダウン、毎秒0.6回復。動くと落ちる。生い茂りでいっきに満タン。",
  // PvP rites: name, then what it changes.
  "skills.rite.voltkit-quick-lance": "クイックランス",
  "skills.rite.voltkit-quick-lance.text":
    "スタティックランスのクールダウン 8秒 → 6.5秒。",
  "skills.rite.voltkit-tall-rod": "のっぽロッド",
  "skills.rite.voltkit-tall-rod.text": "避雷針が3秒→4秒立つ。",
  "skills.rite.voltkit-long-glide": "ロンググライド",
  "skills.rite.voltkit-long-glide.text":
    "スタティックグライドが1.4秒→2秒続く。",
  "skills.rite.voltkit-hot-darts": "ホットダート",
  "skills.rite.voltkit-hot-darts.text": "スパークダートのダメージ 6 → 7。",
  "skills.rite.voltkit-tailwind": "追い風",
  "skills.rite.voltkit-tailwind.text":
    "スタティックグライドのクールダウン 12秒 → 8秒。",
  "skills.rite.voltkit-high-voltage": "高電圧",
  "skills.rite.voltkit-high-voltage.text": "避雷針の線のダメージ 10 → 11。",
  "skills.rite.cindrake-long-breath": "ロングブレス",
  "skills.rite.cindrake-long-breath.text": "トサカフレアが0.5秒→0.7秒続く。",
  "skills.rite.cindrake-wide-eruption": "ワイド噴火",
  "skills.rite.cindrake-wide-eruption.text": "マグマリープの噴火が30%広がる。",
  "skills.rite.cindrake-deep-cracks": "ディープクラック",
  "skills.rite.cindrake-deep-cracks.text": "ヒートクラックが2.5秒→3.5秒続く。",
  "skills.rite.cindrake-searing-snap": "灼熱スナップ",
  "skills.rite.cindrake-searing-snap.text":
    "火の粉スナップのダメージ 14 → 18。",
  "skills.rite.cindrake-solar-pillar": "ソーラーピラー",
  "skills.rite.cindrake-solar-pillar.text":
    "日輪の火柱がすぐ噴き上がり、25%広がる。",
  "skills.rite.cindrake-burning-cracks": "燃えるひび",
  "skills.rite.cindrake-burning-cracks.text": "ヒートクラックで敵を燃やす。",
  "skills.rite.tidefin-deep-siphon": "たっぷりエラ吸い",
  "skills.rite.tidefin-deep-siphon.text": "エラ吸いが2.1秒→3秒続く。",
  "skills.rite.tidefin-long-dash": "ロングダッシュ",
  "skills.rite.tidefin-long-dash.text": "リバーダッシュが25%遠くまで進む。",
  "skills.rite.tidefin-slipstream": "スリップストリーム",
  "skills.rite.tidefin-slipstream.text": "潮の分身の加速が2秒→3秒続く。",
  "skills.rite.tidefin-long-needle": "ロングニードル",
  "skills.rite.tidefin-long-needle.text": "タイドニードルが25%遠くまで飛ぶ。",
  "skills.rite.tidefin-whitewater": "白波",
  "skills.rite.tidefin-whitewater.text":
    "リバーダッシュですり抜けた敵をはじき飛ばし（強いノックバック）、ダメージ 20 → 26。",
  "skills.rite.tidefin-thirsty-gills": "のどかわきエラ",
  "skills.rite.tidefin-thirsty-gills.text":
    "エラ吸いが与えたダメージを半分ではなく全部吸いとる。",
  "skills.rite.auralynx-swift-prism": "スイフトプリズム",
  "skills.rite.auralynx-swift-prism.text": "プリズムショットが35%速く飛ぶ。",
  "skills.rite.auralynx-long-paw": "のび肉球",
  "skills.rite.auralynx-long-paw.text": "砕きの肉球が20%遠くまで届く。",
  "skills.rite.auralynx-steady-guard": "ステディガード",
  "skills.rite.auralynx-steady-guard.text":
    "ファセットガードが1.6秒→2.2秒続く。",
  "skills.rite.auralynx-hard-jab": "ハードジャブ",
  "skills.rite.auralynx-hard-jab.text": "プリズムジャブのダメージ 12 → 14。",
  "skills.rite.auralynx-prism-burst": "プリズムバースト",
  "skills.rite.auralynx-prism-burst.text":
    "プリズムショットが当たると爆発し、まわり全員に当たる。",
  "skills.rite.auralynx-long-cage": "ロングケージ",
  "skills.rite.auralynx-long-cage.text":
    "クリスタルケージが2.5秒→4秒立ち、ダメージ 20 → 28。",
  "skills.rite.lumoth-dust-storm": "ダストストーム",
  "skills.rite.lumoth-dust-storm.text":
    "羽の鱗粉が8ダメージ×5つから7ダメージ×7つに。",
  "skills.rite.lumoth-wide-wings": "ワイドウィング",
  "skills.rite.lumoth-wide-wings.text": "目玉フラッシュが20%遠くまで届く。",
  "skills.rite.lumoth-long-kindle": "ロング着火",
  "skills.rite.lumoth-long-kindle.text": "着火が5秒→6.5秒続く。",
  "skills.rite.lumoth-bright-glint": "まぶしいきらめき",
  "skills.rite.lumoth-bright-glint.text": "きらめきのダメージ 6 → 7。",
  "skills.rite.lumoth-quick-flare": "クイックフレア",
  "skills.rite.lumoth-quick-flare.text":
    "光のフレアのチャージが0.35秒→0.15秒。",
  "skills.rite.lumoth-dazzle": "まぶしっ",
  "skills.rite.lumoth-dazzle.text": "目玉フラッシュのスタンが0.5秒→0.9秒。",
  "skills.rite.mystowl-far-sight": "千里眼",
  "skills.rite.mystowl-far-sight.text": "第三の目ビームが20%遠くまで届く。",
  "skills.rite.mystowl-deep-hush": "もっとシーッ",
  "skills.rite.mystowl-deep-hush.text": "シーッの範囲が20%広がる。",
  "skills.rite.mystowl-long-cloak": "ロングマント",
  "skills.rite.mystowl-long-cloak.text": "翼のマントが3秒→4秒続く。",
  "skills.rite.mystowl-heavy-dart": "ヘビーダート",
  "skills.rite.mystowl-heavy-dart.text": "マインドダートのダメージ 8 → 10。",
  "skills.rite.mystowl-mind-lock": "マインドロック",
  "skills.rite.mystowl-mind-lock.text":
    "第三の目ビームがスローの代わりに0.5秒スタン。",
  "skills.rite.mystowl-deep-maze": "深い迷宮",
  "skills.rite.mystowl-deep-maze.text": "心の迷宮が35%広がる。",
  "skills.rite.terradon-long-roll": "ロングロール",
  "skills.rite.terradon-long-roll.text": "甲羅リバウンドが15m→19m転がる。",
  "skills.rite.terradon-thick-moss": "もっさりコケ",
  "skills.rite.terradon-thick-moss.text": "甲羅ごもりの回復 21 → 27。",
  "skills.rite.terradon-wide-quake": "ワイド地震",
  "skills.rite.terradon-wide-quake.text": "余震が20%遠くまで届く。",
  "skills.rite.terradon-heavy-swipe": "ヘビースワイプ",
  "skills.rite.terradon-heavy-swipe.text": "岩石なぎ払いのダメージ 15 → 18。",
  "skills.rite.terradon-old-mountain": "古き山",
  "skills.rite.terradon-old-mountain.text": "山の目覚めが4秒→5.5秒続く。",
  "skills.rite.terradon-deep-fault": "深い断層",
  "skills.rite.terradon-deep-fault.text": "余震で動いた敵へのダメージ 6 → 8。",
  "skills.rite.duskveil-deep-crawl": "ディープクロール",
  "skills.rite.duskveil-deep-crawl.text": "這う影の拘束が0.4秒→0.7秒。",
  "skills.rite.duskveil-five-flames": "五つの鬼火",
  "skills.rite.duskveil-five-flames.text": "鬼火が3つ→5つに。",
  "skills.rite.duskveil-long-watch": "夜通し見張り",
  "skills.rite.duskveil-long-watch.text": "呪いのランタンが4秒→5.5秒続く。",
  "skills.rite.duskveil-bright-wisp": "明るい灯",
  "skills.rite.duskveil-bright-wisp.text": "ランタンの灯のダメージ 9 → 11。",
  "skills.rite.duskveil-bright-lantern": "ブライトランタン",
  "skills.rite.duskveil-bright-lantern.text":
    "呪いのランタンが2倍の速さで撃つ。",
  "skills.rite.duskveil-long-hunt": "ロングハント",
  "skills.rite.duskveil-long-hunt.text": "亡霊が3秒→4.5秒追いかける。",
  "skills.rite.coilemur-long-lash": "ロングウィップ",
  "skills.rite.coilemur-long-lash.text":
    "マグネットウィップが20%遠くまで届く。",
  "skills.rite.coilemur-tight-clamp": "ギュッとクランプ",
  "skills.rite.coilemur-tight-clamp.text": "静電クランプのダメージ 28 → 32。",
  "skills.rite.coilemur-long-wire": "ロングワイヤー",
  "skills.rite.coilemur-long-wire.text":
    "ライブワイヤーが2.5秒→3.5秒つながる。",
  "skills.rite.coilemur-hot-coil": "ホットコイル",
  "skills.rite.coilemur-hot-coil.text": "コイルスワイプのダメージ 12 → 14。",
  "skills.rite.coilemur-quick-lash": "クイックウィップ",
  "skills.rite.coilemur-quick-lash.text":
    "マグネットウィップのクールダウン 11秒 → 9秒。",
  "skills.rite.coilemur-superconductor": "超伝導",
  "skills.rite.coilemur-superconductor.text":
    "電磁石が25%広がり、引き寄せも強くなる。",
  "skills.rite.pyranda-big-chestnut": "ビッグ栗",
  "skills.rite.pyranda-big-chestnut.text": "焼き栗砲の爆発が25%広がる。",
  "skills.rite.pyranda-slow-burn": "じっくり炭火",
  "skills.rite.pyranda-slow-burn.text": "あつあつ炭火が4秒→5.5秒続く。",
  "skills.rite.pyranda-long-curtain": "ロングカーテン",
  "skills.rite.pyranda-long-curtain.text": "火の粉カーテンが3秒→4.5秒立つ。",
  "skills.rite.pyranda-hot-lob": "ホットロブ",
  "skills.rite.pyranda-hot-lob.text": "火の粉ロブのダメージ 10 → 12。",
  "skills.rite.pyranda-rapid-fire": "連射",
  "skills.rite.pyranda-rapid-fire.text": "焼き栗砲のクールダウン 8秒 → 5.5秒。",
  "skills.rite.pyranda-harvest-storm": "収穫ストーム",
  "skills.rite.pyranda-harvest-storm.text": "焼き栗ストームの爆発が30%広がる。",
  "skills.rite.glacelle-wide-ice": "ワイドアイス",
  "skills.rite.glacelle-wide-ice.text": "ブラックアイスが25%広がる。",
  "skills.rite.glacelle-wide-bloom": "満開の霜",
  "skills.rite.glacelle-wide-bloom.text": "霜の花が20%広がる。",
  "skills.rite.glacelle-long-breath": "長い息",
  "skills.rite.glacelle-long-breath.text": "凍える息が1秒→1.4秒続く。",
  "skills.rite.glacelle-sharp-rime": "とがった霜",
  "skills.rite.glacelle-sharp-rime.text": "霜のかけらのダメージ 8 → 9。",
  "skills.rite.glacelle-glacier": "氷河",
  "skills.rite.glacelle-glacier.text": "ブラックアイスが2秒→3.5秒続く。",
  "skills.rite.glacelle-permafrost": "永久凍土",
  "skills.rite.glacelle-permafrost.text":
    "ホワイトアウトが3.6秒続き、15%広がる。",
  "skills.rite.halcyra-heavy-quill": "重い羽根",
  "skills.rite.halcyra-heavy-quill.text":
    "縫い止めの羽根が1.4秒→2.2秒つなぎとめる。",
  "skills.rite.halcyra-steady-aim": "ブレない狙い",
  "skills.rite.halcyra-steady-aim.text":
    "集中ショットのチャージが0.4秒→0.25秒。",
  "skills.rite.halcyra-quick-rewind": "クイック巻き戻し",
  "skills.rite.halcyra-quick-rewind.text":
    "カワセミ巻き戻しのクールダウン 17秒 → 12秒。",
  "skills.rite.halcyra-keen-quill": "するどい羽根",
  "skills.rite.halcyra-keen-quill.text": "オーラの羽根のダメージ 8 → 9。",
  "skills.rite.halcyra-rapid-focus": "すばやい集中",
  "skills.rite.halcyra-rapid-focus.text":
    "集中ショットのクールダウン 12秒 → 8秒。",
  "skills.rite.halcyra-stunning-lance": "スタンランス",
  "skills.rite.halcyra-stunning-lance.text": "地平の槍が0.6秒スタンもさせる。",
  "skills.rite.sunbara-deep-spring": "ふかぶか温泉",
  "skills.rite.sunbara-deep-spring.text": "ぽかぽか温泉が25%広がる。",
  "skills.rite.sunbara-big-yuzu": "ビッグゆず",
  "skills.rite.sunbara-big-yuzu.text": "ゆず投げのはじける範囲が30%広がる。",
  "skills.rite.sunbara-wide-dawn": "ワイド夜明け",
  "skills.rite.sunbara-wide-dawn.text": "夜明けが20%広がる。",
  "skills.rite.sunbara-bright-seed": "ブライトシード",
  "skills.rite.sunbara-bright-seed.text": "陽だまりの種のダメージ 7 → 8。",
  "skills.rite.sunbara-hot-spring": "あつあつ温泉",
  "skills.rite.sunbara-hot-spring.text": "ぽかぽか温泉の味方回復が1回 5 → 7。",
  "skills.rite.sunbara-long-summer": "ロングサマー",
  "skills.rite.sunbara-long-summer.text": "サンリンクが4秒→5.5秒続く。",
  "skills.rite.astrabun-far-hop": "遠くへジャンプ",
  "skills.rite.astrabun-far-hop.text": "月ジャンプが6m→7.6m届く。",
  "skills.rite.astrabun-sticky-mochi": "もっちもち",
  "skills.rite.astrabun-sticky-mochi.text": "もちつきのスタンが0.45秒→0.7秒。",
  "skills.rite.astrabun-gooey-mochi": "とろとろもち",
  "skills.rite.astrabun-gooey-mochi.text":
    "ねばねばもちの移動技封じが0.9秒→1.5秒。",
  "skills.rite.astrabun-big-bop": "でっかくポカッ",
  "skills.rite.astrabun-big-bop.text": "杵でポカッのダメージ 14 → 16。",
  "skills.rite.astrabun-double-hop": "ダブルジャンプ",
  "skills.rite.astrabun-double-hop.text":
    "月ジャンプのクールダウン 7秒 → 5秒。",
  "skills.rite.astrabun-harvest-moon": "中秋の名月",
  "skills.rite.astrabun-harvest-moon.text": "満月がすぐ着地し、20%広がる。",
  "skills.rite.wombolder-long-burrow": "ロング穴掘り",
  "skills.rite.wombolder-long-burrow.text": "穴掘りラッシュが20%遠くまで進む。",
  "skills.rite.wombolder-heavy-boomerang": "ヘビーブーメラン",
  "skills.rite.wombolder-heavy-boomerang.text":
    "しげみブーメランの行き・帰りそれぞれのダメージ 11 → 14。",
  "skills.rite.wombolder-long-grudge": "根に持つ",
  "skills.rite.wombolder-long-grudge.text": "恨みのドスンの挑発が1.1秒→1.6秒。",
  "skills.rite.wombolder-big-bump": "ビッグおしり",
  "skills.rite.wombolder-big-bump.text": "おしりアタックのダメージ 16 → 18。",
  "skills.rite.wombolder-quick-burrow": "クイック穴掘り",
  "skills.rite.wombolder-quick-burrow.text":
    "穴掘りラッシュのクールダウン 9秒 → 6.5秒。",
  "skills.rite.wombolder-avalanche": "雪崩",
  "skills.rite.wombolder-avalanche.text": "地すべりの噴き上がりが35%広がる。",
  "skills.rite.shadopus-thick-ink": "こってり墨",
  "skills.rite.shadopus-thick-ink.text": "墨ジェットの暗闇が0.7秒→1.1秒。",
  "skills.rite.shadopus-sharp-ink": "するどい墨",
  "skills.rite.shadopus-sharp-ink.text": "インクストライクのダメージ 24 → 28。",
  "skills.rite.shadopus-deep-ink": "濃い墨",
  "skills.rite.shadopus-deep-ink.text": "墨けむりの透明化が2.5秒→3.5秒。",
  "skills.rite.shadopus-long-arms": "ロングアーム",
  "skills.rite.shadopus-long-arms.text": "触手ムチが20%遠くまで届く。",
  "skills.rite.shadopus-vanishing-act": "消える手品",
  "skills.rite.shadopus-vanishing-act.text":
    "墨けむりのクールダウン 15秒 → 10秒。",
  "skills.rite.shadopus-leviathan": "リヴァイアサン",
  "skills.rite.shadopus-leviathan.text": "クラーケンの手が25%遠くまで届く。",
  "skills.rite.pangrove-long-tongue": "ロングベロ",
  "skills.rite.pangrove-long-tongue.text": "ベロフックが25%遠くまで届く。",
  "skills.rite.pangrove-sharp-plates": "するどいよろい",
  "skills.rite.pangrove-sharp-plates.text": "うろこ散弾の刃のダメージ 6 → 7。",
  "skills.rite.pangrove-deep-tunnel": "ディープトンネル",
  "skills.rite.pangrove-deep-tunnel.text": "トンネルが最大1秒→1.4秒。",
  "skills.rite.pangrove-sharp-scales": "するどいうろこ",
  "skills.rite.pangrove-sharp-scales.text":
    "うろこスワイプのダメージ 15 → 17。",
  "skills.rite.pangrove-upheaval": "大隆起",
  "skills.rite.pangrove-upheaval.text":
    "トンネルから出るときの範囲 2.2m → 3m。",
  "skills.rite.pangrove-gale-force": "疾風",
  "skills.rite.pangrove-gale-force.text": "リーフストームの刃が3枚→4枚に。",
  "skills.rite.mossloth-thicket": "しげみ",
  "skills.rite.mossloth-thicket.text": "芽ばえを同時に3つ→4つまで。",
  "skills.rite.mossloth-wide-bubble": "ワイドバブル",
  "skills.rite.mossloth-wide-bubble.text": "ナマケタイムのバブルが20%広がる。",
  "skills.rite.mossloth-lazier": "もっとぐうたら",
  "skills.rite.mossloth-lazier.text":
    "ぐうたらスワップのクールダウン 11秒 → 9秒。",
  "skills.rite.mossloth-hard-seed": "かたいタネ",
  "skills.rite.mossloth-hard-seed.text": "タネ飛ばしのダメージ 9 → 10。",
  "skills.rite.mossloth-deep-roots": "深い根",
  "skills.rite.mossloth-deep-roots.text": "芽ばえの拘束が50%長くなる。",
  "skills.rite.mossloth-long-nap": "ロングお昼寝",
  "skills.rite.mossloth-long-nap.text": "ナマケタイムが3秒→4.5秒続く。",
};
export default lines;
