/** Japanese: every line of data-en.ts, in the same order. */
import type { Lines } from "../../define";
import type { raidData } from "./data-en";

const lines: Lines<typeof raidData> = {
  "raid.attack.prism-lance": "プリズムランス",
  "raid.attack.prism-lance.summary": "ロックされた一直線の光線。横によけよう。",
  "raid.attack.prism-lance.tip": "細い赤のレーンがロックされたら横によける。",
  "raid.attack.fan-display": "扇の舞",
  "raid.attack.fan-display.summary":
    "番号付きの扇形が6つ出る。撃つのは紋章と同じ色だけ。",
  "raid.attack.fan-display.tip":
    "紋章の色と番号が同じ扇形だけが発射される。そこから出よう。",
  "raid.attack.glare": "まぶしい光",
  "raid.attack.glare.summary":
    "白い紋章が光る前に目をそらして、1.5秒の目くらましを防ごう。",
  "raid.attack.glare.tip":
    "目の警告がたまったらボスから狙いをそらす。タッチ操作なら「目をそらす」を長押し。Mystowlのウィングクロークは中の仲間を守る。",
  "raid.attack.refraction": "屈折",
  "raid.attack.refraction.summary": "マークされた2本の光線から出よう。",
  "raid.attack.refraction.tip":
    "ランスは鏡の柱で跳ね返る。発射前に両方の区間がマークされる。",
  "raid.attack.halo-crush": "光輪プレス",
  "raid.attack.halo-crush.summary":
    "閉じていく光輪に、安全なすき間が1つだけある。",
  "raid.attack.halo-crush.tip":
    "輪はマークされた点に向かって閉じる。青緑のすき間を通るか、ダッシュで抜けよう。",
  "raid.attack.light-relay": "光のリレー",
  "raid.attack.light-relay.summary":
    "天窓 → プレイヤー → 鏡 → 心臓とつなぐ。鏡を叩くと矢印が回る。",
  "raid.attack.light-relay.tip":
    "天窓と鏡の間に立とう。鏡を叩くと45°回る。光を心臓までつなげる。つながった状態を1.2秒キープ（ソロは1秒、最終フェーズは2秒）。最終フェーズのチームは3秒以内に2本のルートが必要。光を運んだ鏡は、毎回の露出のあと点滅して回る。",
  "raid.attack.dive-bomb": "ダイブボム",
  "raid.attack.dive-bomb.summary":
    "ロックされたレーンが急降下の合図。横によけて、燃える跡も避けよう。",
  "raid.attack.dive-bomb.tip":
    "ロックされたレーンから横によける。急降下は4秒間燃える跡を残す。Auralynxはファセットガードで跳ね返せる。",
  "raid.attack.ember-rain": "火の粉の雨",
  "raid.attack.ember-rain.summary": "ずれた円に火の粉が降る。円の間に立とう。",
  "raid.attack.ember-rain.tip":
    "マークされた小さな円の間を動き続けて。火の粉は1つずつ落ちる。",
  "raid.attack.wing-gust": "熱風",
  "raid.attack.wing-gust.summary":
    "扇形に押し出される。届いた瞬間ボスに向かってダッシュ。",
  "raid.attack.wing-gust.tip":
    "矢印の扇形から出るか、風に向かってダッシュして耐えよう。火の中に押し込まれないように。",
  "raid.attack.flame-ring": "炎の輪",
  "raid.attack.flame-ring.summary": "広がる炎の輪をジャンプで越えよう。",
  "raid.attack.flame-ring.tip":
    "広がる縁が来たらジャンプ。通り過ぎたあとの輪の内側は安全。",
  "raid.attack.scorched-earth": "焦土",
  "raid.attack.scorched-earth.summary":
    "炎の床がだんだん広がる。ボスを落とすと小さくなる。",
  "raid.attack.scorched-earth.tip":
    "広がる炎は避けよう。Lumiwickを落とすと炎が全部縮む。Tidefinの引き潮は流れに沿って火を消す。",
  "raid.attack.heat-mark": "ヒートマーク",
  "raid.attack.heat-mark.summary":
    "爆発が3秒ついてくる。散開して、ほかのマーク持ちから離れよう。",
  "raid.attack.heat-mark.tip":
    "3秒のタイマーが切れる前にマークされた仲間から離れる。それぞれが自分の分を受けるので、他人の爆発に入るとダメージが増える。",
  "raid.attack.brazier-lighting": "かがり火点火",
  "raid.attack.brazier-lighting.summary":
    "三角形を走って、最初の火が消える前に3つとも灯そう。",
  "raid.attack.brazier-lighting.tip":
    "かがり火の輪に2秒立つ。3つ同時に灯すとLumiwickが落ちる。ソロだと火は11秒もつ。「耐火」で点火時間が半分に。",
  "raid.attack.link-beam": "リンクビーム",
  "raid.attack.link-beam.summary":
    "帯が光ってから薙ぎ払う。ジャンプか距離をとろう。",
  "raid.attack.link-beam.tip":
    "光る帯をジャンプで越えるか、通り道から出よう。フェーズ2から銅の柱で曲がる。ファセットガードで双子に跳ね返せる。",
  "raid.attack.chain-lightning": "チェインライトニング",
  "raid.attack.chain-lightning.summary":
    "マークされた人から連鎖が始まる。散開して飛ばさせない。",
  "raid.attack.chain-lightning.tip":
    "4 m以上離れよう。雷は最大3人に飛ぶ。Voltkitは吸収して必殺技ゲージ15を得る。「アース」があると自分から飛ばない。",
  "raid.attack.static-field": "静電フィールド",
  "raid.attack.static-field.summary":
    "床に静電フィールドが残る。横切るときはジャンプ。",
  "raid.attack.static-field.tip":
    "バチバチの円を避けるかジャンプで越えよう。中にいると痛いし遅くなる。",
  "raid.attack.twin-rush": "ツインラッシュ",
  "raid.attack.twin-rush.summary":
    "2本のレーンが交差する。双子が突っ込む前に横へ。",
  "raid.attack.twin-rush.tip":
    "双子が駆け抜ける前に、ロックされた2本のレーンから出よう。交差点が一番危ない。",
  "raid.attack.polarity": "極性",
  "raid.attack.polarity.summary":
    "反対の記号の人とペアに。ソロは対応する床パッドへ。",
  "raid.attack.polarity.tip":
    "4秒以内に反対の記号の人から2.5 m以内に立とう。同じ記号同士だとダメージ2倍。ソロは反対の記号の床パッドへ。Terradonの甲羅ごもりで爆発を防げる。",
  "raid.attack.thunderclap": "サンダークラップ",
  "raid.attack.thunderclap.summary":
    "弱っている方の双子のまわりで輪が満ちる。ジャンプか外へ。",
  "raid.attack.thunderclap.tip":
    "体力が少ない方の双子が円をマーク。満ちたらジャンプか外へ出よう。",
  "raid.attack.charge": "マウンテンチャージ",
  "raid.attack.charge.summary":
    "レーンがあなたにロックされ、ボスがそこを突進してくる。",
  "raid.attack.charge.tip":
    "狙われたら、自分とボスの間に柱が来るように立ち、レーンがロックされたら横へ。",
  "raid.attack.slam": "グラウンドスラム",
  "raid.attack.slam.summary": "ボスのまわりで輪が満ちる。ジャンプか外へ。",
  "raid.attack.slam.tip":
    "輪が満ちた瞬間にジャンプか、円の外へ歩いて出る。フェーズ2から2発目が来る。",
  "raid.attack.debris": "落石",
  "raid.attack.debris.summary": "全員の位置に岩が落ちる。動き続けよう。",
  "raid.attack.debris.tip": "動き続けて：落石はさっき立っていた場所に落ちる。",
  "raid.attack.volley": "岩の連射",
  "raid.attack.volley.summary": "扇形に石が飛ぶ。出るか柱の後ろに隠れよう。",
  "raid.attack.volley.tip":
    "扇形から出るか、自分とボスの間に柱をはさもう。Auralynxのファセットガードで防げる。",
  "raid.attack.eruption": "追跡噴火",
  "raid.attack.eruption.summary": "噴火が3回追いかけてくる。走り続けよう。",
  "raid.attack.eruption.tip":
    "噴火は1人を追う。一方向に走り続けて、チームの中に引きずり込まないように。",
  "raid.attack.avalanche": "雪崩チャージ",
  "raid.attack.avalanche.summary":
    "床を割るロック済みの突進。レーンから出て、マグマの線に乗らない。",
  "raid.attack.avalanche.tip":
    "レーンはすぐロックされる。外に出て、もう戻らないで。通った床は少しあとに噴火する。レーン上の柱はそれでも止めてくれる。",
  "raid.attack.fissure": "マグマの裂け目",
  "raid.attack.fissure.summary":
    "突進のレーンが噴火する。渡るのは噴火を待ってから。",
  "raid.attack.fissure.tip":
    "雪崩チャージが残した光る線は1秒後に噴火する。噴火するまでボスに向かって渡らないで。",
  "raid.attack.twin-slam": "ツインスラム",
  "raid.attack.twin-slam.summary":
    "リング1はボスのまわり、次にリング2が足元へ。順番にジャンプ。",
  "raid.attack.twin-slam.tip":
    "リングは2つ。ボスのまわりに1つ、次にあなたの方へもう1つ。満ちるたびにジャンプか、両方の外へ。点1つが最初のリング、点2つが2つ目。",
  "raid.attack.breaker": "大波の壁",
  "raid.attack.breaker.summary":
    "穏やかなレーンのある水の壁。レーンの中か島に立とう。",
  "raid.attack.breaker.tip":
    "巨大な波がコート全体を飲み込む。ジャンプでは越えられない。通るときは穏やかな水のレーン（カッコのすき間）か島に立とう。",
  "raid.attack.geyser": "間欠泉ライン",
  "raid.attack.geyser.summary": "一列の間欠泉が順番に噴き出す。横に出よう。",
  "raid.attack.geyser.tip":
    "同時にマークされた一列3つの間欠泉が順番に噴き出す（点の数が順番）。線に沿ってじゃなく、横に出よう。",
  "raid.attack.nightfall": "夜の帳",
  "raid.attack.nightfall.summary":
    "庭が真っ暗に。月明かりの池かランタンの光の中に立とう。",
  "raid.attack.nightfall.tip":
    "闇が庭を飲み込む。安全なのは灯ったランタンと光る月明かりの池だけ。闇が閉じる前に入ろう。ジャンプでは越えられず、呪いも1つ増える。",
  "raid.attack.pounce": "影の飛びかかり",
  "raid.attack.pounce.summary":
    "体が順番に飛びかかる。円から出よう。最後が本物。",
  "raid.attack.pounce.tip":
    "体が1体ずつプレイヤーに飛びかかる（点の数が順番）。分身が先、本物は最後。足元の円から出よう。本物がランタンの光に着地すると影ができる。",
  "raid.attack.share": "シェアメテオ",
  "raid.attack.share.summary":
    "隕石があなたをマーク。1人ならロック後に円から出よう。",
  "raid.attack.share.tip":
    "マークされた人に集まって隕石のダメージを分けよう。1人ならロックされたら円から出る。",
  "raid.attack.dive": "潜って浮上",
  "raid.attack.dive.summary":
    "波紋がついてきてロックされる。島に連れていって降りよう。",
  "raid.attack.dive.tip":
    "波紋がついてきたら島に連れていき、ロック前に降りよう。陸に浮上して座礁する。",
  "raid.attack.wave": "大津波",
  "raid.attack.wave.summary":
    "波がアリーナを薙ぐ。低い波はジャンプ、高い波は島へ。",
  "raid.attack.wave.tip":
    "低い波（第1章）はジャンプで越えられる。高い波は無理なので、通るときは島の上にいよう。",
  "raid.attack.bubbles": "バブル弾幕",
  "raid.attack.bubbles.summary": "ゆっくりの泡が扇状に。すり抜けるか割ろう。",
  "raid.attack.bubbles.tip":
    "ゆっくりの泡の間を抜けるか、攻撃で割ろう。当たると一瞬足止めされる。",
  "raid.attack.hightide": "満潮",
  "raid.attack.hightide.summary": "数秒間床が水没する。島に立とう。",
  "raid.attack.hightide.tip":
    "水が上がる前に島へ。1つの島に2人まで、3人目は押し出される。",
  "raid.attack.undertow": "引き潮",
  "raid.attack.undertow.summary":
    "渦が全員を中心に引き寄せる。外へ歩いてダッシュ。",
  "raid.attack.undertow.tip":
    "渦から離れるようにダッシュして、外へ歩き続けよう。中心に触れると痛い。",
  "raid.attack.prison": "バブルプリズン",
  "raid.attack.prison.summary":
    "泡に閉じ込められてボスの方へ流される。攻撃連打（か仲間に割ってもらう）。",
  "raid.attack.prison.tip":
    "仲間が3回叩けば泡は割れる。1人なら、ボスの口に着く前に攻撃連打で脱出。",
  "raid.attack.lunge": "影の突撃",
  "raid.attack.lunge.summary": "影からあなたへ暗い線が伸びる。横によけよう。",
  "raid.attack.lunge.tip":
    "暗い線はボスからじゃなく、一番近い影から来る。線から横に出よう。",
  "raid.attack.hands": "影の手",
  "raid.attack.hands.summary":
    "タイルが市松模様に暗くなる。明るいタイルに立とう。",
  "raid.attack.hands.tip":
    "床のタイルの半分が暗くなる。明るいタイルに立とう。模様は1回入れ替わるのでよく見て。",
  "raid.attack.snuff": "ランタン消し",
  "raid.attack.snuff.summary": "ランタンが消える。2回叩いて灯し直そう。",
  "raid.attack.snuff.tip":
    "ランタンが暗くなって消える。2回叩いて灯し直そう。本物のInkpurrはランタンの光の中でだけ影ができる。",
  "raid.attack.curse": "忍び寄る呪い",
  "raid.attack.curse.summary":
    "呪いがあなたをマーク。ランタンの光で浄化しよう。",
  "raid.attack.curse.tip":
    "散開しよう：呪いは呪われた人の近くの人にうつる。3つで憑依。ランタンの光で浄化しよう。",
  "raid.attack.split": "ミラー分身",
  "raid.attack.split.summary": "分身に分かれる。光の中で影があるのを探そう。",
  "raid.attack.split.tip":
    "ランタンの光で影ができるのは本物のInkpurrだけ。三日月のしっぽもチラつく。分身を叩くと呪われる。",
  "raid.attack.pulse": "悪夢の波動",
  "raid.attack.pulse.summary": "分身全員からリングが出る。本物のをジャンプ。",
  "raid.attack.pulse.tip":
    "分身全員がリングを出すけど、痛いのは本物のだけ。それをジャンプ。波動でどれが本物かもわかる。",
  "raid.attack.lullaby": "子守唄リング",
  "raid.attack.lullaby.summary":
    "やわらかいリング3つをジャンプ。当たるたびに眠気がたまる。",
  "raid.attack.lullaby.tip":
    "広がるリングをジャンプするか、通り道から離れよう。眠気3つで寝ちゃう。仲間が叩けばダメージなしで起こしてくれる。",
  "raid.attack.tail-splash": "鼻たたきつけ",
  "raid.attack.tail-splash.summary": "広いレーンが鼻の届く範囲。外に出よう。",
  "raid.attack.tail-splash.tip":
    "Snoozakuの夢の鼻が振り下ろされる前に、マークされたレーンから出よう。",
  "raid.attack.dream-bubbles": "夢の泡",
  "raid.attack.dream-bubbles.summary":
    "ゆっくりの泡が追いかけてくる。割るか動き続けよう。",
  "raid.attack.dream-bubbles.tip":
    "漂う泡を攻撃で割るか、振り切ろう。触れると眠気がたまる。",
  "raid.attack.falling-stars": "流れ星",
  "raid.attack.falling-stars.summary":
    "星座が光り、マークされた点に星が落ちる。",
  "raid.attack.falling-stars.tip":
    "星座を覚えて、落ちてくる前にマークされた星の間に立とう。",
  "raid.attack.whale-song": "雷いびき",
  "raid.attack.whale-song.summary": "動く静寂ゾーンに4秒ついていこう。",
  "raid.attack.whale-song.tip":
    "いびきが終わるまで、動く青緑の静寂ゾーンの中にいよう。全員入れるけど狭いよ。",
  "raid.attack.dream-sequence": "夢の順番",
  "raid.attack.dream-sequence.summary":
    "自分だけの順番を読んでパッドを順に踏もう。ソロは14秒。",
  "raid.attack.dream-sequence.tip":
    "ルーンが見えるのはドリーマーだけ。1–4かルーンボタンで伝えて、対応するパッドを順番に踏む。同じパッドをもう一度踏むときは一度降りてから。逆向きの矢印は右から左へ読む合図。",
  "raid.attack.twin-dream": "ツインドリーム",
  "raid.attack.twin-dream.summary":
    "ドリーマー2人がそれぞれ半分のルーンを見る。交互に伝えよう。",
  "raid.attack.twin-dream.tip":
    "ドリーマー2人が1つの夢を共有。それぞれ自分のルーンだけ見える（相手の分は?）。交互に伝えて、順番にパッドを踏もう。1人だと夢は一瞬で消えるので、覚えておいて。",
  "raid.attack.dream-tide": "夢の潮",
  "raid.attack.dream-tide.summary":
    "合図を聞いて。起きている唯一のパッドに立とう。",
  "raid.attack.dream-tide.tip":
    "眠気がデッキを満たす。起きているルーンパッドは1つだけで、どれかわかるのはマークされた人だけ。その人が伝えて、全員そこへ走る。ジャンプでは越えられない。",
  "raid.attack.eclipse": "日食",
  "raid.attack.eclipse.summary":
    "天窓が動く。陽だまりから出て、新しい窓からリレーしよう。",
  "raid.attack.eclipse.tip":
    "暗い月が天窓を覆い、その窓に日光が落ちる。円から出よう。光は金色にマークされた窓から開くので、そこからリレーを組み直そう。",
  "raid.attack.snuff-gale": "消し風",
  "raid.attack.snuff-gale.summary":
    "炎を守って：かがり火の輪に立つか、レーンから出よう。",
  "raid.attack.snuff-gale.tip":
    "Lumiwickがかがり火を通るレーンに冷たい風を吹く。その輪に誰もいなければ火は消える。輪の中の人は守られ、レーンにいるほかの人は当たって吹き飛ばされる。",
  "raid.attack.bound-wicks": "結ばれた芯",
  "raid.attack.bound-wicks.summary":
    "結ばれた輪全部に同時に立とう。導火線が尽きたら外へ。",
  "raid.attack.bound-wicks.tip":
    "燃える芯がかがり火同士を結ぶ。結ばれた輪すべてに人がいる間だけ火がつく。導火線が燃え尽きる前に一緒に灯そう。間に合わないと芯が切れて、結ばれたかがり火からバックドラフトが噴き出し、全部の火が消える。",
  "raid.attack.mirror-charge": "ミラーチャージ",
  "raid.attack.mirror-charge.summary":
    "反対の記号の双子を叩こう。時間内に2体とも放電させて。",
  "raid.attack.mirror-charge.tip":
    "Fizzは＋、Crackleは－の電荷を持ち、プレイヤーも全員＋か－になる。双子を放電できるのは反対の記号の攻撃だけ（同じ記号ははじかれる）。時間切れ前に2体とも放電させよう。手分けしないと、帯電したままの方がオーバーロードする。",
  "raid.attack.short-circuit": "ショート",
  "raid.attack.short-circuit.summary":
    "過充電の光線にみんなで立って衝撃を分け合おう。",
  "raid.attack.short-circuit.tip":
    "双子がリンクを過充電する。ジャンプで越えられない太い光線だ。発射時に上にいた人で衝撃を分け合う。誰もいないとコート全体に放電する。みんなで乗ろう。",
  "raid.attack.umbral-prism": "影のプリズム",
  "raid.attack.umbral-prism.summary":
    "プリズムが砕ける前に、マークされた人に光を渡そう。",
  "raid.attack.umbral-prism.tip":
    "プレイヤーに付いた暗いプリズムは、その人を通る光をさえぎる。タイマーが切れる前に、仲間か鏡が1歩離れた所から光を当てよう（1人なら天窓の範囲に立つ）。間に合わないと砕けて、リレーのキープがリセットされる。",
  "raid.attack.nightmare": "悪夢",
  "raid.attack.nightmare.summary":
    "タイマーが切れる前にルーンの順番を正しく踏もう。",
  "raid.attack.nightmare.tip":
    "ルーンを間違えるか時間切れになると、チーム全体に爆発が広がる。新しいドリーマーに新しい順番が出るので、合図を聞こう。",

  "raid.info.grumblecrag.epithet": "水晶角のヒツジ",
  "raid.info.grumblecrag.signature": "突進を柱に誘導しよう",
  "raid.info.grumblecrag.blurb":
    "苔むした石の毛をまとった、気難しくて頑固な山のヒツジ。くるりと巻いた角は光る琥珀の水晶。突進を柱にぶつけてフラフラにさせ、胸の水晶コアを叩こう。",
  "raid.info.tidewyrm.epithet": "満ちる潮",
  "raid.info.tidewyrm.signature": "島に座礁させよう",
  "raid.info.tidewyrm.blurb":
    "額に真珠をつけた、潮の王を名乗るいたずら好きなウーパールーパー。潜りを陸に誘導して、潮が満ちたら島を分け合い、仲間を泡から助け出そう。",
  "raid.info.gloomshade.epithet": "消灯の時間",
  "raid.info.gloomshade.signature": "影がある1体を見つけよう",
  "raid.info.gloomshade.blurb":
    "三日月のしっぽを持つ、まるっこい猫耳の生きたインクの精。ランタンを灯し続けて、分身の中から本物を見つけ、呪いが忍び寄ったら散開しよう。",
  "raid.info.somnara.epithet": "夢を食べるバク",
  "raid.info.somnara.signature": "ドリーマーだけに見えるルーンを踏もう",
  "raid.info.somnara.blurb":
    "星柄のナイトキャップをかぶった、ぽっちゃり眠たげなバク。おやつは夢。夢が見えるのは1人だけ。チームでルーンを順番に踏んで起こそう。",
  "raid.info.prismatail.epithet": "プリズム殻のカタツムリ",
  "raid.info.prismatail.signature": "陽の光を心臓までリレーしよう",
  "raid.info.prismatail.blurb":
    "光を虹に分けるプリズム水晶のうず巻き殻を持つ、誇り高くてキラキラなカタツムリ。心臓はシールドの奥のうず巻きで光っている。陽の光をプレイヤーからプレイヤーへ渡して心臓に届け、シールドを砕こう。",
  "raid.info.emberwing.epithet": "空を引きずり下ろせ",
  "raid.info.emberwing.signature": "かがり火3つを同時に灯そう",
  "raid.info.emberwing.blurb":
    "降りてくる気ゼロの、ドヤ顔なスカイランタンの精。3つのかがり火を同時に灯して空から引きずり下ろそう。",
  "raid.info.storm-twins.epithet": "FizzとCrackle",
  "raid.info.storm-twins.signature": "双子を一緒に倒そう",
  "raid.info.storm-twins.blurb":
    "バチバチのリボンでつながった、ふわふわ浮かぶカミナリクラゲが2匹。反対の電荷でペアを組んで、片方がもう片方を復活させる前に2体とも倒そう。",

  "raid.chapter.grumblecrag.1": "山を起こせ",
  "raid.chapter.grumblecrag.1.objective": "突進を柱へ誘導。スラムはジャンプ。",
  "raid.chapter.grumblecrag.1.detail":
    "警告の形を覚えよう。突進を柱にぶつけてコアを露出させ、岩の連射は柱の後ろでやり過ごす。",
  "raid.chapter.grumblecrag.2": "鎧を砕け",
  "raid.chapter.grumblecrag.2.objective": "柱を壊す。集まって分担しよう。",
  "raid.chapter.grumblecrag.2.detail":
    "1発目のスラムに2発目が続き、噴火が1人を追い、隕石が別の1人をマークする。その人に集まってダメージを分けよう。",
  "raid.chapter.grumblecrag.3": "山の心臓",
  "raid.chapter.grumblecrag.3.objective":
    "開いたコアを叩け。連続攻撃を生き延びよう。",
  "raid.chapter.grumblecrag.3.detail":
    "コアは露出したままだけど、攻撃が速くなってつながる。ダブルスラムから落石、連射から噴火へ。",
  "raid.chapter.tidewyrm.1": "干潮",
  "raid.chapter.tidewyrm.1.objective": "潜りを島へ誘導。低い波はジャンプ。",
  "raid.chapter.tidewyrm.1.detail":
    "波紋がついてきたら島に連れていって降りよう。Tidelotlが陸に浮上して座礁し、攻撃し放題になる。低い波はジャンプ、泡はすり抜けよう。",
  "raid.chapter.tidewyrm.2": "潮の変わり目",
  "raid.chapter.tidewyrm.2.objective":
    "島を分け合う。捕まった仲間を泡から出そう。",
  "raid.chapter.tidewyrm.2.detail":
    "満潮が床を沈め（島には2人まで）、引き潮が全員を引き寄せ、バブルプリズンが1人をボスの口まで運ぶ。3回叩いて割ろう。波はもう高いので島に立とう。",
  "raid.chapter.tidewyrm.3": "高潮",
  "raid.chapter.tidewyrm.3.objective":
    "座礁させ続けよう。連続攻撃を生き延びよう。",
  "raid.chapter.tidewyrm.3.detail":
    "リズムが速くなる。満潮からすぐ潜り、引き潮から波へ。45秒ごとに島が1つ完全に沈む。",
  "raid.chapter.gloomshade.1": "夕暮れ",
  "raid.chapter.gloomshade.1.objective":
    "ランタンを灯し続ける。明るいタイルに立とう。",
  "raid.chapter.gloomshade.1.detail":
    "影の突撃はInkpurrじゃなく一番近い影から来る。影の手で床の半分が暗くなるので明るいタイルに立とう。ランタンが消えたら2回叩いて灯し直す。Inkpurrを叩き続けてスタンゲージをためるとコアが露出する。",
  "raid.chapter.gloomshade.2": "真夜中",
  "raid.chapter.gloomshade.2.objective": "本物を見つけよう。呪いは散開。",
  "raid.chapter.gloomshade.2.detail":
    "分身に分かれる。ランタンの光で影ができるのは本物のInkpurrだけで、三日月のしっぽがチラつく。分身を叩くと呪われ、本物を6回連続で叩くと露出する。忍び寄る呪いは近くにいる人にうつるけど、ランタンの光で浄化できる。",
  "raid.chapter.gloomshade.3": "丑三つ時",
  "raid.chapter.gloomshade.3.objective":
    "素早く灯し直す。本物の波動をジャンプ。",
  "raid.chapter.gloomshade.3.detail":
    "ランタンが2倍の速さで消え、露出のたびに分身が戻り、悪夢の波動が2連続で来る。",
  "raid.chapter.somnara.1": "うとうと",
  "raid.chapter.somnara.1.objective": "夢を読む。ルーンを順番に踏もう。",
  "raid.chapter.somnara.1.detail":
    "順番が見えるのはドリーマーだけ。円、星、月、波を1–4かルーンボタンで伝えて、パッドを順番に踏むとSnoozakuが6秒露出する。子守唄リングはジャンプ、夢の泡は割ろう。眠気3つで寝ちゃうけど、仲間がタップで起こせる。",
  "raid.chapter.somnara.2": "熟睡",
  "raid.chapter.somnara.2.objective": "星を覚える。静寂ゾーンについていこう。",
  "raid.chapter.somnara.2.detail":
    "順番が長くなる。流れ星は星座の点に落ち、雷いびきは動く青緑の静寂ゾーンの外にいる全員にダメージ。ソロの順番は短めで、14秒ある。",
  "raid.chapter.somnara.3": "目覚めの夢",
  "raid.chapter.somnara.3.objective":
    "はっきり伝える。攻撃をかわしながら夢を解こう。",
  "raid.chapter.somnara.3.detail":
    "順番の最中も攻撃は続く。逆向きに表示される夢もあり、矢印は右から左へ読む合図。星のときは散開、そのあと静寂ゾーンに集合。",
  "raid.chapter.prismatail.1": "夜明け",
  "raid.chapter.prismatail.1.objective":
    "天窓の光を鏡経由でシールド付きの心臓へ運ぼう。",
  "raid.chapter.prismatail.1.detail":
    "天窓の輪の中に立って光線を受け取ろう。光はプレイヤーと鏡の柱の間で最大6 m、心臓までは5.2 m届く。鏡を叩くと矢印が45°回る。つながった状態を1.2秒（ソロは1秒）キープするとシールドが5秒砕ける。光を運ぶと毎秒6ダメージを受け、ランスは運んでいる人を狙う。心臓が閉じると、光を運んだ鏡が点滅してから回る。",
  "raid.chapter.prismatail.2": "真昼",
  "raid.chapter.prismatail.2.objective":
    "反射したレーンを追う。光輪のすき間から逃げよう。",
  "raid.chapter.prismatail.2.detail":
    "Prismellが天窓から遠ざかる。屈折は発射前に跳ね返りの両側を見せる。閉じる光輪には青緑のすき間がある。秘儀「ピカピカ」で光線のやけどを防ぎ、リレー距離が伸びる。",
  "raid.chapter.prismatail.3": "太陽の冠",
  "raid.chapter.prismatail.3.objective":
    "3秒以内に光のルートを2本完成させよう。",
  "raid.chapter.prismatail.3.detail":
    "チームは3秒以内に2つの天窓を心臓につなぐ。鏡はどちらのルートにも使える。ソロは1本を2秒つなぎ続ければOK。まぶしい光からは狙いをそらすか、タッチなら「目をそらす」を長押し。必殺技は露出した心臓まで温存。",
  "raid.chapter.emberwing.1": "離陸",
  "raid.chapter.emberwing.1.objective":
    "急降下は横によける。広がる炎の輪をジャンプ。",
  "raid.chapter.emberwing.1.detail":
    "攻撃を覚える間、Lumiwickはテラスの上を低く飛ぶ。ロックされた急降下レーンと燃える跡を避け、落ちる火の粉の間に立ち、熱風にはボスに向かってダッシュで耐えよう。",
  "raid.chapter.emberwing.2": "高く舞う",
  "raid.chapter.emberwing.2.objective":
    "3つのかがり火を同時に灯してLumiwickを落とそう。",
  "raid.chapter.emberwing.2.detail":
    "かがり火に2秒立つ。チームの火は5秒、ソロの火は11秒もつ。2つ燃えるとLumiwickが最後の1つに火を降らせるので、空いている側から灯そう。落とすとLumiwickが5秒露出し、炎の床が縮む。飛んでいる間は近接攻撃が当たらず、遠距離ダメージは半分。ヒートマークは散開。",
  "raid.chapter.emberwing.3": "燃える空",
  "raid.chapter.emberwing.3.objective": "2回落として心臓を開いたままにしよう。",
  "raid.chapter.emberwing.3.detail":
    "チームのかがり火は3.5秒（2人なら4.5秒）しかもたないけど、ソロは長いまま。急降下はターンして戻ってくる。火の広がりが速くなる。この章でLumiwickを3回落とすと、20秒間落ちたまま露出する。「耐火」は点火時間を半分に、床の炎のダメージを50%減らす。",
  "raid.chapter.storm-twins.1": "スパーク",
  "raid.chapter.storm-twins.1.objective":
    "2本の体力ゲージを見る。リンクをジャンプ、連鎖は散開。",
  "raid.chapter.storm-twins.1.detail":
    "FizzとCrackleは体力とスタン値が別々。ダメージを2体に分けよう。合計体力67%と33%で秘儀が開き、とどめはスーパーセルで解放される。リンクビームはジャンプ、ツインラッシュの2本のレーンからは出よう。",
  "raid.chapter.storm-twins.2": "嵐",
  "raid.chapter.storm-twins.2.objective":
    "反対の記号でペア。銅の柱を回る光線を追おう。",
  "raid.chapter.storm-twins.2.detail":
    "極性で全員が4秒マークされる。反対の記号の近くに立つと打ち消せる。一緒にいる人は同じ記号になり、同じ記号同士だとダメージ2倍。ソロには反対の記号の床パッドが出る。静電フィールドは遅くなって痛いので、横切るときはジャンプ。スタンは双子それぞれ別。",
  "raid.chapter.storm-twins.3": "スーパーセル",
  "raid.chapter.storm-twins.3.objective":
    "2体とも削ってから、カウントダウン中に倒そう。",
  "raid.chapter.storm-twins.3.detail":
    "片方が倒れたら、7秒以内にもう片方を倒そう。ソロは3秒追加。時間切れだと倒れた方が体力50%で戻る。とどめを刺す前に2体とも削っておこう。タッチならFizzかCrackleをタップでターゲット切り替え。",
  "raid.chapter.ascendant.grumblecrag.1": "黒曜の目覚め",
  "raid.chapter.ascendant.grumblecrag.1.objective":
    "突進を柱へ誘導。ツインスラムの輪を両方ジャンプ。",
  "raid.chapter.ascendant.grumblecrag.1.detail":
    "動きを読まれる。いつもよける場所に噴火が来て、止まって攻撃すると踏みつけが飛んでくる。雪崩チャージはレーンに沿って床を割るので、噴火するまで光る線に乗らないで。",
  "raid.chapter.ascendant.grumblecrag.2": "マグマの脈",
  "raid.chapter.ascendant.grumblecrag.2.objective":
    "素早く柱を壊す。フェイントに注意。",
  "raid.chapter.ascendant.grumblecrag.2.detail":
    "スラムが途中で連射や噴火に変わることがある。新しい警告は全部表示されるので、今描かれているものに反応しよう。復活のためにかがんだ人を狙ってくる。連射は噴火につながる。",
  "raid.chapter.ascendant.grumblecrag.3": "覚醒の心臓",
  "raid.chapter.ascendant.grumblecrag.3.objective":
    "柱でコアを開く。連続攻撃を生き延びよう。",
  "raid.chapter.ascendant.grumblecrag.3.detail":
    "ひび割れたコアにもう追加ダメージは入らない。突進を柱にぶつけて開こう。ツインスラムが落石を呼び、隕石が噴火に散り、トゲの輪が迫ってくる。",
  "raid.chapter.ascendant.tidewyrm.1": "深淵のうねり",
  "raid.chapter.ascendant.tidewyrm.1.objective":
    "潜りを島へ誘導。大波の壁の穏やかなレーンを探そう。",
  "raid.chapter.ascendant.tidewyrm.1.detail":
    "大波の壁はジャンプで越えられない。通るときは穏やかな水のレーンか島に立とう。泡の扇や外れた潜りは間欠泉につながり、止まって攻撃すると間欠泉ラインが飛んでくる。",
  "raid.chapter.ascendant.tidewyrm.2": "光なき深海",
  "raid.chapter.ascendant.tidewyrm.2.objective":
    "素早く座礁させる。曲がる波紋に注意。",
  "raid.chapter.ascendant.tidewyrm.2.detail":
    "潜りの波紋が沈んで間欠泉ラインに変わることがある。新しい警告は全部表示されるので、今描かれているものに反応しよう。大波の壁が通り過ぎると、足元から間欠泉が噴き出す。復活のためにかがんだ人を狙ってくる。",
  "raid.chapter.ascendant.tidewyrm.3": "覚醒の潮",
  "raid.chapter.ascendant.tidewyrm.3.objective":
    "座礁させよう。連続攻撃を生き延びよう。",
  "raid.chapter.ascendant.tidewyrm.3.detail":
    "リズムが速くなる。座礁が終わるとき、しっぽを2回振る。2回目の輪は広め。満潮から潜り、引き潮から波へ。",
  "raid.chapter.ascendant.gloomshade.1": "日食の庭",
  "raid.chapter.ascendant.gloomshade.1.objective":
    "夜の帳の前に光の中へ。飛びかかりは全部よけよう。",
  "raid.chapter.ascendant.gloomshade.1.detail":
    "早めに分身する。夜の帳で庭が暗くなる。安全なのは灯ったランタンと月明かりの池だけで、池は今いる場所には出ない。体が順番に飛びかかり、本物は最後に着地する。突撃の最後は、追った相手への飛びかかり。",
  "raid.chapter.ascendant.gloomshade.2": "インクの潮",
  "raid.chapter.ascendant.gloomshade.2.objective":
    "ランタンを灯し続ける。床と飛びかかりを同時に見よう。",
  "raid.chapter.ascendant.gloomshade.2.detail":
    "夜の帳が降りると全部の体が飛びかかり、消されたランタンの闇が、その光にいた人へ突撃する。仲間が近くにいると、飛びかかりから影の手が来ることも。どの円の外にも、届く範囲に明るいタイルが必ずある。復活のためにかがんだ人を狙ってくる。",
  "raid.chapter.ascendant.gloomshade.3": "覚醒の真夜中",
  "raid.chapter.ascendant.gloomshade.3.objective":
    "連続攻撃を生き延びる。光の中で影を捕まえよう。",
  "raid.chapter.ascendant.gloomshade.3.detail":
    "リズムが速くなる。突撃が途中で闇に沈んで飛びかかりに変わることがある。今描かれているものに反応しよう。本物がランタンの光に着地すると影ができるので、消える前に叩こう。止まって攻撃すると飛びかかりが来る。",
  "raid.chapter.ascendant.somnara.1": "寝苦しい夜",
  "raid.chapter.ascendant.somnara.1.objective":
    "夢の潮が来たら合図を聞こう。ツインドリームを分担。",
  "raid.chapter.ascendant.somnara.1.detail":
    "夢の潮がデッキを満たす。起きているパッドは1つだけで、どれかわかるのはマークされた人だけ。その人が伝えて、全員そこへ走る。ツインドリームではドリーマー2人がそれぞれ半分のルーンを見るので、交互に伝えよう。鼻たたきつけが外れると、星があなたに降ってくる。",
  "raid.chapter.ascendant.somnara.2": "明晰の深み",
  "raid.chapter.ascendant.somnara.2.objective":
    "速く、はっきり伝える。変化する鼻たたきつけに注意。",
  "raid.chapter.ascendant.somnara.2.detail":
    "鼻たたきつけが途中で流れ星に変わることがある。新しい警告は全部表示されるので、今描かれているものに反応しよう。悪夢は踏み間違えた人に星を落とし、夢の潮が着くと起きているパッドから子守唄が響く。復活のためにかがんだ人を狙ってくる。",
  "raid.chapter.ascendant.somnara.3": "覚醒の夢",
  "raid.chapter.ascendant.somnara.3.objective":
    "連続攻撃を生き延びる。合図を出し続けよう。",
  "raid.chapter.ascendant.somnara.3.detail":
    "リズムが速くなる。いつもよける場所に星が落ち、止まって攻撃すると星を呼び寄せる。動き続けて、伝え続けて、星の心臓が目覚めたら叩こう。",
  "raid.chapter.ascendant.prismatail.1": "コロナの夜明け",
  "raid.chapter.ascendant.prismatail.1.objective":
    "太陽が動いたらリレーを組み直す。光を渡そう。",
  "raid.chapter.ascendant.prismatail.1.detail":
    "日食が天窓を暗くする。日光がそこに落ち、光は別の窓から開く（最初から表示される）。影のプリズムはその人を通る光をさえぎるので、仲間か鏡が1歩離れて光を当てて浄化しよう。外れたランスはあなたのまわりに光輪を閉じる。",
  "raid.chapter.ascendant.prismatail.2": "天頂のガラス",
  "raid.chapter.ascendant.prismatail.2.objective":
    "光を動かし続ける。曲がるランスに注意。",
  "raid.chapter.ascendant.prismatail.2.detail":
    "プリズムランスが途中で光輪プレスに曲がることがある。新しい警告は全部表示されるので、今描かれているものに反応しよう。日食が着くと、古い光の中にいた人にランスが飛ぶ。光輪が閉じる間もランスが来ることがある。復活のためにかがんだ人を狙ってくる。",
  "raid.chapter.ascendant.prismatail.3": "覚醒のコロナ",
  "raid.chapter.ascendant.prismatail.3.objective":
    "2本のルート、動く太陽。連続攻撃を生き延びよう。",
  "raid.chapter.ascendant.prismatail.3.detail":
    "リズムが速くなる。いつもよける場所で光輪が閉じ、止まって攻撃するとランスが飛んでくる。日食で天窓が両方動くので、手分けして3秒以内に2本とも組み直そう。",
  "raid.chapter.ascendant.emberwing.1": "昇るランタン",
  "raid.chapter.ascendant.emberwing.1.objective":
    "風が来たら炎を守る。結ばれた芯は一緒に灯そう。",
  "raid.chapter.ascendant.emberwing.1.detail":
    "消し風がかがり火を通るレーンに吹く。輪に誰もいない炎は消え、輪の中の人は守られる。結ばれた芯はかがり火2つをつなぐ。導火線が尽きる前に、両方の輪に人がいる間だけ火がつく。",
  "raid.chapter.ascendant.emberwing.2": "つながれた炎",
  "raid.chapter.ascendant.emberwing.2.objective":
    "火の番はその場をキープ。曲がる急降下に注意。",
  "raid.chapter.ascendant.emberwing.2.detail":
    "急降下が途中で消し風に変わることがある。新しい警告は全部表示されるので、今描かれているものに反応しよう。芯に火をつけると、Lumiwickが新しい炎の1つに吹きかける。火の番は耐えて。耐えた火の番には火の粉が降る。復活のためにかがんだ人を狙ってくる。",
  "raid.chapter.ascendant.emberwing.3": "覚醒のランタン",
  "raid.chapter.ascendant.emberwing.3.objective":
    "3本の芯、ひと呼吸。連続攻撃を生き延びよう。",
  "raid.chapter.ascendant.emberwing.3.detail":
    "リズムが速くなる。3人立っていると芯が3つのかがり火を全部結ぶ。全員同時に輪の中へ。いつもよける場所に火の粉が落ち、止まって攻撃すると急降下が来る。",
  "raid.chapter.ascendant.storm-twins.1": "帯電ペア",
  "raid.chapter.ascendant.storm-twins.1.objective":
    "反対の記号の双子を叩こう。2本のゲージをそろえて。",
  "raid.chapter.ascendant.storm-twins.1.detail":
    "ミラーチャージでFizzは＋、Crackleは－、プレイヤーも全員＋か－にマークされる。双子を放電できるのは反対の記号だけ（同じ記号ははじかれる）。手分けして時間内に2体とも放電させないと、帯電した方がオーバーロードする。1人だと途中で記号が反転する。リンクビームはジャンプ、突進レーンは両方から出よう。",
  "raid.chapter.ascendant.storm-twins.2": "オーバーチャージ",
  "raid.chapter.ascendant.storm-twins.2.objective":
    "ショートを分担。曲がる突進に注意。",
  "raid.chapter.ascendant.storm-twins.2.detail":
    "ショートでリンクが過充電され、ジャンプで越えられない太い光線になる。みんなで乗って衝撃を分けないとコート全体に放電する。分けた地面は静電気になるので降りよう。2人立っているとミラーチャージ中も攻撃が続き、3人だと双子が連鎖とクラップを両方撃つ。ツインラッシュが途中でリンクビームに変わることも。新しい警告は全部表示される。復活のためにかがんだ人を狙ってくる。",
  "raid.chapter.ascendant.storm-twins.3": "覚醒の嵐",
  "raid.chapter.ascendant.storm-twins.3.objective":
    "2つの心臓、1つの嵐。連続攻撃を生き延びよう。",
  "raid.chapter.ascendant.storm-twins.3.detail":
    "リズムが速くなる。いつもよける場所に静電フィールドが落ち、止まって攻撃するとツインラッシュが来る。双子を2体とも時間内に放電させると、同じ記号の極性で返してくるので、交差してペアを組もう。双子は一緒に倒そう。",

  "raid.perk.grumblecrag.auralynx":
    "岩の連射を完全に防いで、ボスをスタンさせる。",
  "raid.perk.grumblecrag.mystowl":
    "シェアメテオの中で使うと、全員のダメージを35%減らす。",
  "raid.perk.grumblecrag.terradon":
    "突進を正面から止めて、ダメージ半分でボスをスタンさせる。",
  "raid.perk.grumblecrag.lumoth":
    "倒れた仲間のそばで使うと、復活ゲージが一気に半分たまる。",
  "raid.perk.grumblecrag.coilemur":
    "倒れた仲間を引っかけて自分のそばまで引き寄せる。",
  "raid.perk.grumblecrag.sunbara":
    "温泉の中で倒れた仲間は2倍の速さで復活する。",
  "raid.perk.grumblecrag.astrabun":
    "Cragmuffへの連続攻撃の最後の一撃でスタン値+15。",
  "raid.perk.grumblecrag.wombolder": "Cragmuffを柱に押しつけるとスタン値+25。",
  "raid.perk.grumblecrag.pangrove":
    "地中にいる間（トンネル）、岩の連射は頭上を通り過ぎる。",
  "raid.perk.tidewyrm.voltkit":
    "座礁したTidelotlへの攻撃でスタン値が多めにたまる。",
  "raid.perk.tidewyrm.cindrake":
    "バブルプリズンのそばに着地すると一発で割れる。",
  "raid.perk.tidewyrm.tidefin":
    "分身が出ている間、潜りの波紋はあなたじゃなく分身を追う。",
  "raid.perk.tidewyrm.terradon":
    "近くの泡を全部割って、バブルプリズンの仲間を助け出す。",
  "raid.perk.tidewyrm.coilemur":
    "バブルプリズンを引っかけて仲間を引っぱり出す。",
  "raid.perk.tidewyrm.pyranda":
    "爆発の着弾点の泡を全部割る。バブルプリズンも。",
  "raid.perk.tidewyrm.glacelle":
    "座礁したTidelotlの上で咲かせると、その場で2秒長く凍らせる。",
  "raid.perk.tidewyrm.pangrove":
    "座礁したTidelotlに食らいつくとスタン値が多めにたまる。",
  "raid.perk.tidewyrm.mossloth":
    "座礁したTidelotlのそばで芽ばえが弾けると、座礁が1秒長引く。",
  "raid.perk.gloomshade.voltkit":
    "避雷針のまわりの地面を照らして、本物の影を見せる。",
  "raid.perk.gloomshade.lumoth":
    "近くのランタンを灯し直して、まわりの仲間の呪いを浄化する。",
  "raid.perk.gloomshade.mystowl":
    "分身をすり抜ける。本物のInkpurrを狙うと全員にマークされる。",
  "raid.perk.gloomshade.duskveil":
    "本物のInkpurrの近くに吊るすと、その光で6秒間チームに正体がバレる。",
  "raid.perk.gloomshade.pyranda":
    "消えたランタンにモルタルが落ちると灯し直す。",
  "raid.perk.gloomshade.sunbara":
    "温泉の中か、サンリンクでつながった仲間の呪いを浄化する。",
  "raid.perk.gloomshade.wombolder":
    "噴火で分身を全部ふり払い、本物のInkpurrだけが残る。",
  "raid.perk.gloomshade.shadopus":
    "隠れている間、Inkpurrの攻撃はあなたを狙わない。",
  "raid.perk.somnara.cindrake": "扇形の中で寝ている仲間を起こす。",
  "raid.perk.somnara.tidefin":
    "分身がルーンパッドを踏むと1歩としてカウントされる。",
  "raid.perk.somnara.mystowl": "今の夢の順番をチーム全員に見せる。",
  "raid.perk.somnara.duskveil": "夢の泡を割る影の跡を残す。",
  "raid.perk.somnara.sunbara":
    "中で寝ている仲間を起こし、眠気にもならなくする。",
  "raid.perk.somnara.astrabun":
    "ルーンパッドの上（かすぐ横）に着地すると踏んだことになる。",
  "raid.perk.somnara.shadopus": "隠れている間、眠気も眠りも効かない。",
  "raid.perk.somnara.mossloth":
    "ナマケタイムの泡の中の仲間は起きたまま。眠気なし、眠りなし。",
  "raid.perk.prismatail.cindrake": "あなたの火柱が4秒間、陽の光をリレーする。",
  "raid.perk.prismatail.lumoth":
    "4秒間、あなたに届いた光が近くの仲間に広がる。",
  "raid.perk.prismatail.mystowl":
    "ウィングクロークで近くの仲間をまぶしい光から守る。",
  "raid.perk.prismatail.duskveil":
    "レイスが通過したプリズムランスの区間を飲み込む。",
  "raid.perk.prismatail.glacelle": "氷が4秒間、陽の光をリレーする。",
  "raid.perk.prismatail.halcyra":
    "横切ったプリズムランスのレーンを全部断ち切る。",
  "raid.perk.prismatail.shadopus":
    "Prismellに当てると、その後3秒間のまぶしい光を全部消す。",
  "raid.perk.emberwing.cindrake": "あなたの熱が触れたかがり火を全部灯す。",
  "raid.perk.emberwing.tidefin": "ダッシュの通り道の炎の床と急降下の跡を消す。",
  "raid.perk.emberwing.auralynx":
    "ダイブボムを跳ね返すとLumiwickのスタン値+20。",
  "raid.perk.emberwing.lumoth": "羽の粉が飛んでいるLumiwickにフルダメージ。",
  "raid.perk.emberwing.pyranda": "着弾したかがり火を灯す。",
  "raid.perk.emberwing.glacelle": "咲いた場所の炎の床と急降下の跡を消す。",
  "raid.perk.emberwing.halcyra":
    "あなたの射撃が飛んでいるLumiwickにフルダメージ。",
  "raid.perk.emberwing.astrabun":
    "落下攻撃が飛んでいるLumiwickに届き、フルダメージでスタン値+20。",
  "raid.perk.emberwing.mossloth": "庭が育った場所の炎の床と急降下の跡を消す。",
  "raid.perk.storm-twins.voltkit":
    "チェインライトニングを吸収。あなたで止まり、必殺技ゲージ15を得る。",
  "raid.perk.storm-twins.auralynx":
    "リンクビームを双子に跳ね返してスタン値+20。",
  "raid.perk.storm-twins.terradon": "閉じた甲羅が極性のダメージを防ぐ。",
  "raid.perk.storm-twins.duskveil":
    "レイスが触れた双子を相方の方へ引き寄せ、リンクビームを短くする。",
  "raid.perk.storm-twins.coilemur":
    "引力にかかった双子があなたの方へ流れ、リンクビームが短くなる。",
  "raid.perk.storm-twins.halcyra":
    "1体目の双子を貫通し、線上にいればもう1体にも当たる。",
  "raid.perk.storm-twins.wombolder":
    "構えている間、ツインラッシュを完全に止めて、その双子にスタン値+15。",
  "raid.perk.storm-twins.pangrove":
    "地中にいる間（トンネル）、極性が効かない。",

  "raid.skill.facet-guard": "ファセットガード",
  "raid.skill.wing-cloak": "ウィングクローク",
  "raid.skill.stone-shell": "石の甲羅",
  "raid.skill.kindle": "点火",
  "raid.skill.magnet-lash": "マグネットラッシュ",
  "raid.skill.warm-spring": "ぬくぬく温泉",
  "raid.skill.mochi-pound": "もちつき",
  "raid.skill.burrow-rush-and-landslide": "潜行ラッシュと地すべり",
  "raid.skill.tunnel": "トンネル",
  "raid.skill.static-lance": "スタティックランス",
  "raid.skill.magma-leap": "マグマリープ",
  "raid.skill.tide-double": "タイドダブル",
  "raid.skill.aftershock": "余震",
  "raid.skill.chestnut-storm": "栗ストーム",
  "raid.skill.frost-bloom": "フロストブルーム",
  "raid.skill.tongue-grapple": "ベロフック",
  "raid.skill.seedling": "芽ばえ",
  "raid.skill.lightning-rod": "避雷針",
  "raid.skill.radiant-flare": "ラディアントフレア",
  "raid.skill.third-eye-ray": "第三の目ビーム",
  "raid.skill.haunted-lantern": "おばけランタン",
  "raid.skill.chestnut-mortar": "栗モルタル",
  "raid.skill.warm-spring-and-sunlink": "ぬくぬく温泉とサンリンク",
  "raid.skill.landslide": "地すべり",
  "raid.skill.ink-cloud": "墨の雲",
  "raid.skill.crest-flare": "クレストフレア",
  "raid.skill.mind-maze": "マインドメイズ",
  "raid.skill.shade-crawl": "シェイドクロール",
  "raid.skill.moon-hop": "ムーンホップ",
  "raid.skill.sloth-time": "ナマケタイム",
  "raid.skill.sunfire-pillar": "サンファイアピラー",
  "raid.skill.wraith-hunt": "レイスハント",
  "raid.skill.skyline-lance": "スカイラインランス",
  "raid.skill.ink-jet": "インクジェット",
  "raid.skill.heat-cracks": "ヒートクラック",
  "raid.skill.river-dash": "リバーダッシュ",
  "raid.skill.wing-dust": "羽の粉",
  "raid.skill.aura-quill-and-focus-shot": "オーラクイルとフォーカスショット",
  "raid.skill.full-moon": "満月",
  "raid.skill.overgrowth": "生い茂り",
  "raid.skill.electric-affinity": "電気の相性",
  "raid.skill.shell-up": "甲羅ごもり",
  "raid.skill.electromagnet": "電磁石",
  "raid.skill.focus-shot": "フォーカスショット",
  "raid.skill.grudge-thump": "根に持つドスン",

  "raid.reward.stormsplitter": "嵐を裂く者",
  "raid.reward.static-colors": "スタティックカラー",
  "raid.reward.static-colors.description":
    "嵐のブルーにお日さまイエローの差し色",
  "raid.reward.thundercell": "サンダーセルスキン",
  "raid.reward.thundercell.description": "雲のような白い模様に電気ブルーの稲妻",
  "raid.reward.lightning-strike": "落雷の登場演出",
  "raid.reward.lightning-strike.description": "黄色と青の2本の光の間から登場",
  "raid.reward.eye-of-the-storm": "嵐の目",
  "raid.reward.conductor-frame": "コンダクター枠",
  "raid.reward.conductor-frame.description": "黄色と青のアークで結ばれた銅の角",
  "raid.reward.spark-aura": "スパークオーラ",
  "raid.reward.spark-aura.description": "黄色と青の火花がキャラの足元を回る",
  "raid.reward.twin-spark": "ツインスパーク",
  "raid.reward.twin-spark.description":
    "小さなカミナリクラゲ2匹が火花のシャワーの中で出会う",
  "raid.reward.twin-spark.goal": "偉業：双子を2秒以内に続けて倒す",
  "raid.reward.flashpoint": "引火点",
  "raid.reward.lone-conductor": "孤高のコンダクター",
  "raid.reward.perfect-pair": "最強ペア",
  "raid.reward.perfect-pair.goal":
    "反対の記号で極性マークを40回打ち消す（勝ち負け問わず）",
  "raid.reward.skyfeller": "空を落とす者",
  "raid.reward.ember-colors": "エンバーカラー",
  "raid.reward.ember-colors.description":
    "磨いたオレンジに温かいゴールドの差し色",
  "raid.reward.cinderplume": "シンダープルームスキン",
  "raid.reward.cinderplume.description": "炭色の羽に光る火の粉の模様",
  "raid.reward.firefall": "火の雨の登場演出",
  "raid.reward.firefall.description": "光る羽のシャワーの中から登場",
  "raid.reward.wingbreaker": "芯を消す者",
  "raid.reward.brazier-frame": "かがり火枠",
  "raid.reward.brazier-frame.description": "角が燃えるダークブロンズの枠",
  "raid.reward.ember-aura": "エンバーオーラ",
  "raid.reward.ember-aura.description": "光る輪のまわりを温かい火の粉が漂う",
  "raid.reward.feather-fall": "フェザーフォール",
  "raid.reward.feather-fall.description":
    "炎の羽が扇のように広がって、ふわりとあなたのまわりを舞う",
  "raid.reward.feather-fall.goal":
    "偉業：離陸から20秒以内にLumiwickを落とすのを3回",
  "raid.reward.flashfire": "フラッシュファイア",
  "raid.reward.lone-phoenix": "孤高の芯",
  "raid.reward.torchbearer": "聖火ランナー",
  "raid.reward.torchbearer.goal": "かがり火を60回灯す（勝ち負け問わず）",
  "raid.reward.prismbreaker": "プリズムを砕く者",
  "raid.reward.dawn-colors": "夜明けカラー",
  "raid.reward.dawn-colors.description":
    "温かいゴールドにローズとピーチの差し色",
  "raid.reward.prismatic-skin": "プリズムスキン",
  "raid.reward.prismatic-skin.description":
    "虹色の光にふちどられたクリスタルホワイト",
  "raid.reward.sunburst": "サンバーストの登場演出",
  "raid.reward.sunburst.description": "金色の光線がはじける中から登場",
  "raid.reward.sunshatter": "太陽を砕く者",
  "raid.reward.stained-glass": "ステンドグラス枠",
  "raid.reward.stained-glass.description": "虹色クリスタルのアイコン枠",
  "raid.reward.halo-aura": "ヘイローオーラ",
  "raid.reward.halo-aura.description": "プリズム水晶が回る金色の光輪",
  "raid.reward.rainbow-fan": "レインボーファン",
  "raid.reward.rainbow-fan.description":
    "虹色クリスタルのかけらの扇が背中に咲く",
  "raid.reward.rainbow-fan.goal": "偉業：8秒以内にシールドを砕くのを3回",
  "raid.reward.sunbeam-sprint": "サンビームスプリント",
  "raid.reward.lone-sun": "孤高の太陽",
  "raid.reward.lightkeeper": "光の番人",
  "raid.reward.lightkeeper.goal": "光を80回リレーする（勝ち負け問わず）",
  "raid.reward.cragbreaker": "岩を砕く者",
  "raid.reward.cragbound": "クラッグカラー",
  "raid.reward.cragbound.description": "大地のゴールドカラー",
  "raid.reward.cragstone": "クラッグストーンスキン",
  "raid.reward.cragstone.description": "光る琥珀のひびが入った石の模様",
  "raid.reward.mountainborn": "山生まれの登場演出",
  "raid.reward.mountainborn.description": "毎ラウンド小石がはじける中から登場",
  "raid.reward.mountain-conqueror": "山の征服者",
  "raid.reward.conqueror": "征服者枠",
  "raid.reward.conqueror.description": "光るコアのある彫刻石のアイコン枠",
  "raid.reward.mountain-aura": "マウンテンオーラ",
  "raid.reward.mountain-aura.description": "キャラの足元に金色の輪",
  "raid.reward.rockslide-flex": "岩山マッスル",
  "raid.reward.rockslide-flex.description":
    "せり上がる岩山に飛び乗って、小石がはねる中で力こぶ",
  "raid.reward.rockslide-flex.goal":
    "偉業：1回の挑戦で突進を全部柱に当てる（3回以上）",
  "raid.reward.avalanche": "アバランチ",
  "raid.reward.lone-mountain": "孤高の山",
  "raid.reward.gilded-cragbreaker": "黄金の岩を砕く者",
  "raid.reward.gilded-cragbreaker.goal": "レアな黄金のCragmuffを倒す",
  "raid.reward.pillar-breaker": "柱を砕く者",
  "raid.reward.pillar-breaker.goal": "突進を柱に25回誘導する（勝ち負け問わず）",
  "raid.reward.mountain-guardian": "山の守り手",
  "raid.reward.mountain-guardian.goal":
    "仲間の復活を20回手伝う（勝ち負け問わず）",
  "raid.reward.tidebreaker": "潮を砕く者",
  "raid.reward.seafoam": "シーフォームカラー",
  "raid.reward.seafoam.description": "シーグラスの青緑と泡の白",
  "raid.reward.pearlscale": "パールスケイルスキン",
  "raid.reward.pearlscale.description": "真珠のそばかすがあるきらめくウロコ",
  "raid.reward.riptide": "激流の登場演出",
  "raid.reward.riptide.description": "毎ラウンド水しぶきから飛び出す",
  "raid.reward.leviathans-bane": "リヴァイアサンの天敵",
  "raid.reward.reef": "リーフ枠",
  "raid.reward.reef.description": "真珠付きのサンゴのアイコン枠",
  "raid.reward.tidal-aura": "タイダルオーラ",
  "raid.reward.tidal-aura.description": "キャラの足元でうねる水の輪",
  "raid.reward.splashdown": "スプラッシュダウン",
  "raid.reward.splashdown.description":
    "背中で波が立ち上がり、しぶきとなって砕ける",
  "raid.reward.splashdown.goal": "偉業：1回の挑戦でTidelotlを4回座礁させる",
  "raid.reward.flash-flood": "鉄砲水",
  "raid.reward.lone-current": "孤高の潮流",
  "raid.reward.shipwright": "船大工",
  "raid.reward.shipwright.goal": "Tidelotlを30回座礁させる（勝ち負け問わず）",
  "raid.reward.lightbringer": "光をもたらす者",
  "raid.reward.dusk-colors": "夕暮れカラー",
  "raid.reward.dusk-colors.description":
    "たそがれのバイオレットとランタンのゴールド",
  "raid.reward.moonlit-skin": "月明かりスキン",
  "raid.reward.moonlit-skin.description": "漂う星と銀色の月の光",
  "raid.reward.shadowstep": "シャドウステップの登場演出",
  "raid.reward.shadowstep.description": "毎ラウンド影の池から現れる",
  "raid.reward.nights-end": "夜の終わり",
  "raid.reward.crescent": "三日月枠",
  "raid.reward.crescent.description": "金色の月がある夜空色のアイコン枠",
  "raid.reward.nightmote": "ホタルオーラ",
  "raid.reward.nightmote.description": "ランタンの光のホタルが足元を回る",
  "raid.reward.crescent-bow": "三日月のおじぎ",
  "raid.reward.crescent-bow.description": "おじぎをすると背中に三日月が昇る",
  "raid.reward.crescent-bow.goal": "偉業：挑戦中、誰も分身を叩かない",
  "raid.reward.moonrunner": "ムーンランナー",
  "raid.reward.lone-lantern": "孤高のランタン",
  "raid.reward.lamplighter-title": "点灯係",
  "raid.reward.lamplighter-title.goal":
    "ランタンを50回灯し直す（勝ち負け問わず）",
  "raid.reward.boss-hunter": "ボスハンター",
  "raid.reward.boss-hunter.goal": "全ボス合計でレイドを100回クリア",
  "raid.reward.dreamwaker": "夢を覚ます者",
  "raid.reward.twilight-colors": "トワイライトカラー",
  "raid.reward.twilight-colors.description":
    "ラベンダーの夕暮れにやさしいローズの差し色",
  "raid.reward.starlit-skin": "星明かりスキン",
  "raid.reward.starlit-skin.description":
    "きらめく星を散らした真夜中のラベンダー",
  "raid.reward.dreamdrift": "夢ただよいの登場演出",
  "raid.reward.dreamdrift.description": "きらめく夢の泡の雲に乗って登場",
  "raid.reward.lucid-legend": "明晰夢レジェンド",
  "raid.reward.moonglass": "ムーングラス枠",
  "raid.reward.moonglass.description":
    "銀の三日月が付いたガラスのようなラベンダー枠",
  "raid.reward.lullaby-aura": "子守唄オーラ",
  "raid.reward.lullaby-aura.description": "ふわふわの音符がキャラの足元を回る",
  "raid.reward.sweet-dreams": "いい夢見てね",
  "raid.reward.sweet-dreams.description":
    "小さな夢のバクが背中の星雲をふわふわ漂う",
  "raid.reward.sweet-dreams.goal":
    "偉業：夢を解いて、ルーンミスも時間切れもなしでクリア",
  "raid.reward.daydream-dash": "白昼夢ダッシュ",
  "raid.reward.lone-dreamer": "孤高のドリーマー",
  "raid.reward.dream-weaver": "夢を紡ぐ者",
  "raid.reward.dream-weaver.goal": "正しいルーンを60回踏む（勝ち負け問わず）",

  "raid.trait.bickering": "ケンカ中の",
  "raid.trait.bickering.text":
    "双子が離れやすくなるけど、リンクビームのダメージが減る。",
  "raid.trait.in-sync": "シンクロした",
  "raid.trait.in-sync.text":
    "双子が同時に技を使うけど、とどめの猶予が3秒長い。",
  "raid.trait.overloaded": "過負荷の",
  "raid.trait.overloaded.text":
    "静電フィールドが増えるけど、双子それぞれのスタンが20%速い。",
  "raid.trait.updraft": "上昇気流の",
  "raid.trait.updraft.text":
    "最初の飛行が長いけど、落とすと心臓が2秒長く露出する。",
  "raid.trait.smouldering": "くすぶる",
  "raid.trait.smouldering.text": "炎の床が長持ちするけど、火の粉の雨は減る。",
  "raid.trait.molting": "ほつれた",
  "raid.trait.molting.text":
    "急降下が増えるけど、落ちた房飾りで必殺技ゲージ10。",
  "raid.trait.dazzling": "まばゆい",
  "raid.trait.dazzling.text":
    "まぶしい光が増えるけど、リレー距離が1.2 m伸びる。",
  "raid.trait.overcast": "曇り空の",
  "raid.trait.overcast.text": "光のリレーが1つ多く必要だけど、ランスが減る。",
  "raid.trait.kaleidoscope": "万華鏡の",
  "raid.trait.kaleidoscope.text": "扇が8つになるけど、心臓が1秒長く露出する。",
  "raid.trait.deep-slumber": "爆睡中の",
  "raid.trait.deep-slumber.text":
    "順番のルーンが1つ増えるけど、露出が2秒長い。",
  "raid.trait.restless-dream": "夢見の悪い",
  "raid.trait.restless-dream.text":
    "夢の泡が増えるけど、順番のルーンが1つ減る。",
  "raid.trait.starry-night": "星降る夜の",
  "raid.trait.starry-night.text": "流れ星が増えるけど、静寂ゾーンが広い。",
  "raid.trait.restless": "落ち着かない",
  "raid.trait.restless.text":
    "攻撃が速いけど、露出したコアへのダメージが増える。",
  "raid.trait.fractured": "ひび割れた",
  "raid.trait.fractured.text": "落石が増える。柱で鎧が割れている時間が長い。",
  "raid.trait.ancient": "太古の",
  "raid.trait.ancient.text": "突進が遅く、衝撃波が広い。",
  "raid.trait.murky": "にごった",
  "raid.trait.murky.text": "潜りの波紋が見えにくいけど、座礁が1秒長い。",
  "raid.trait.rip-current": "離岸流の",
  "raid.trait.rip-current.text": "引き潮が強いけど、波が遅い。",
  "raid.trait.spring-tide": "大潮の",
  "raid.trait.spring-tide.text": "満潮が長いけど、島が大きい。",
  "raid.trait.moonlit": "月夜の",
  "raid.trait.moonlit.text": "庭が明るいけど、分身が1体多い。",
  "raid.trait.restless-spirits": "さまよう霊の",
  "raid.trait.restless-spirits.text":
    "影の手が増えるけど、呪いが広がるのは遅い。",
  "raid.trait.hollow": "がらんどうの",
  "raid.trait.hollow.text": "分身が少ないけど、本物の影が薄い。",

  "raid.rite.grounded": "アース",
  "raid.rite.grounded.text":
    "チェインライトニングがあなたから飛ばない。極性を間違えても通常ダメージで済む。",
  "raid.rite.fireproof": "耐火",
  "raid.rite.fireproof.text":
    "燃える床からのダメージが50%減り、かがり火を2倍の速さで灯せる。",
  "raid.rite.polished": "ピカピカ",
  "raid.rite.polished.text":
    "日光を運んでもやけどしない。リレー距離が1.2 m伸びる。",
  "raid.rite.lucid": "明晰",
  "raid.rite.lucid.text":
    "夢の泡で眠気がたまらない。ほかの人がドリーマーでも、毎回最初のルーンが見える。",
  "raid.rite.shelter": "かばうステップ",
  "raid.rite.shelter.text":
    "ダッシュでお守りを置く。近くの仲間は3秒間ダメージが25%減る。",
  "raid.rite.sharing": "おすそわけスパーク",
  "raid.rite.sharing.text": "エネルギーを拾うと近くの仲間に必殺技ゲージ12。",
  "raid.rite.core": "コアハンター",
  "raid.rite.core.text": "露出したコアへの攻撃で、毎秒1回追加で8ダメージ。",
  "raid.rite.rescue": "お助けにゃんこ",
  "raid.rite.rescue.text": "復活が35%速くなり、体力が15%多く戻る。",
  "raid.rite.courage": "最後の光",
  "raid.rite.courage.text": "体力が半分未満のとき、与えるダメージ20%アップ。",
  "raid.rite.mending": "いやしの波動",
  "raid.rite.mending.text": "必殺技を使うと近くの仲間の体力を12%回復。",
  "raid.rite.footing": "しっかり足場",
  "raid.rite.footing.text": "泡で足止めされず、水の中を15%速く動ける。",
  "raid.rite.lamplighter": "点灯係",
  "raid.rite.lamplighter.text":
    "1発でランタンを灯せて、ランタンの光の中で毎秒体力1%回復。",
};
export default lines;
