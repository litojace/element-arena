/**
 * Words the browser's segmenter cuts in two, by language, that no line of a
 * bubble may break inside. Found in the chapters' own lines; a verb is given
 * up to where its endings begin (乗り出: 乗り出して, 乗り出した).
 */
const list = (words: string) => words.trim().split(/\s+/u);

export const WHOLE_WORDS: Record<string, readonly string[]> = {
  ja: list(`
    ストーンウール谷 インク壺 闘技場 枯れ井戸 パン屋 手押し車 最終章
    必殺技 ルーン アレ ドリーマー 目撃者 子守唄 ピリ辛 冷製 一人用
    ゼロ ポン ドロン パチン
    戦い方 入り方 笑い方 進み具合
    午前中 遅刻中 隠れ中 瞑想中 保存中 百年前 三秒後 八つ目
    突き飛ば 追い払 追い出 踏ん張 駆け抜け 流れ着 持ち帰 持ち寄 灯し直
    取り戻 取り返 連れ戻 言い終え 助け合 起き上が 書き忘れ 乗り出
    礼儀正し
  `),
  "zh-Hans": list(`
    岩绒谷 烛蜡峰 墨池 斗技场 守音兽 食梦兽 小宝宝 麻薯 残影 轮班 余烬 护盾 大招 终章 己方 个头 高处
    跑调 撼动 奏响 弄灭 搁浅 落脚 超时 通关 吓人 数乱 打呼噜
    紧皱 暖暖 颤颤 探过身 坐过
    挪一挪 烤一烤 挤一挤
    认不出 化不开 醒不过来 站不直 站不上去
    从头到尾
  `),
};
