/**
 * Words the browser's segmenter cuts in two, by language, that no line of a
 * bubble may break inside. Found in the chapters' own lines; a verb is given
 * up to where its endings begin (乗り出: 乗り出して, 乗り出した).
 */
const list = (words: string) => words.trim().split(/\s+/u);

const WORDS: Record<string, readonly string[]> = {
  ja: list(`
    ストーンウール谷 インク壺 闘技場 枯れ井戸 パン屋 手押し車 最終章
    必殺技 ルーン アレ ドリーマー 目撃者 子守唄 ピリ辛 冷製 一人用
    ゼロ ポン ドロン パチン
    戦い方 入り方 笑い方 進み具合
    午前中 遅刻中 隠れ中 瞑想中 保存中 百年前 三秒後 八つ目
    突き飛ば 追い払 追い出 踏ん張 駆け抜け 流れ着 持ち帰 持ち寄 灯し直
    取り戻 取り返 連れ戻 言い終え 助け合 起き上が 書き忘れ 乗り出
    礼儀正し
    コイル工房 磁石置き場 変圧器 案内役 フル充電 サウンドチェック ひと駅 何週間
    隠れ場所 くっつき合 引っぱり合 ふり返 シ〜 C-Cindrake
  `),
  "zh-Hans": list(`
    岩绒谷 烛蜡峰 墨池 竞技场 守音兽 食梦兽 小宝宝 麻薯 残影 轮班 余烬 护盾 大招 终章 己方 个头 高处
    跑调 撼动 奏响 弄灭 搁浅 落脚 超时 通关 吓人 数乱 打呼噜
    紧皱 暖暖 颤颤 探过身 坐过
    挪一挪 烤一烤 挤一挤
    镇子 错音 藏身处 导电环 电车库 车顶 集电杆 终点站 磁铁场 大屏幕 正负 第八个
    晚点 试音 好几个 标上 合上 打中 歇口气 抛接球 劝劝架 劝架 竖起来 吵起架来
    它俩 咱俩 同一个 吵醒 快快快 一模一样 听得到 松不开 响得起来 C-Cindrake
    认不出 化不开 醒不过来 站不直 站不上去
    从头到尾
    没人 是个小宝宝 一百年 老规矩 你们俩 不一样 最爱 最棒 太专心
    峡谷里 镇子边上 来时的路 不就有 先说声
    调暗 变暗 留下来 种完 借火 吐泡泡
    炉子上 最喜欢 最勇敢 老园丁 不会变暗 一个个音 一个音一个音 见识见识 几步路
    它们俩 没法 哼着歌 踮着脚 晃个不停 同一拍 切磋后 被黏着 来段 说了句 挖了条 做了个
  `),
};

/**
 * Short phrases a line reads wrong without: a word that leans on the next
 * one, left behind at a line's end (好吧，被 / 你抓到了). Write each long
 * enough that only the lines it is meant for say it: a short one moves
 * other chapters' bubbles. All are chapter 4's, but for the finale's
 * 一百年前说; chapter 5 says 什么都看得见 and 没人睡着的地方 too.
 */
const PHRASES: Record<string, readonly string[]> = {
  ja: list(`
    あげた子 …まちがった音 夢の中
  `),
  "zh-Hans": list(`
    没人醒过 被你抓 把你捞 把好梦 打了个哈欠 在吃 吃得太撑 我早就预见
    从里面穿 得穿过 正在追它们 留下来的残影 梦见自己 什么都看得见 连我都
    要做什么 从来没有谁给Snoozaku 可是做麻薯 捣麻薯 就全跑 它就躲 麻薯香
    不用担心 一百只猫 一个音都 让它停下 怎么是大晴天 睡着觉也能
    没人睡着的地方 就是以前切磋
    一百年前说
  `),
};

/** Every run of signs no line may break inside, by language. */
export const WHOLE_WORDS: Record<string, readonly string[]> = {
  ja: [...WORDS.ja, ...PHRASES.ja],
  "zh-Hans": [...WORDS["zh-Hans"], ...PHRASES["zh-Hans"]],
};
