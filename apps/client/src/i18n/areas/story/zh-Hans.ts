/** Simplified Chinese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { story } from "./en";

const lines: Lines<typeof story> = {
  "story.comic.label": "剧情",
  "story.comic.skip": "跳过",
  "story.comic.auto": "自动",
  "story.comic.back": "上一步",
  "story.comic.next": "继续",
  "story.comic.you": "你",

  "story.ch1.kicker": "第1章",
  "story.ch1.title": "大山从不开口求人",
  "story.ch1.opening.place": "石绒谷。",
  "story.ch1.opening.came":
    "你是冲着斗技场来的。路被堵住了。堵路的是一块石头。",
  "story.ch1.opening.newOnes": "新面孔啊。新来的都得先过两招，这是规矩。",
  "story.ch1.opening.premise": "不碰一下，就听不到你的音。就这样。",
  "story.ch1.opening.bringIt": "来就来。",
  "story.ch1.opening.rockOkay": "……那块石头没事吧？",
  "story.ch1.opening.itsFine": "那是Terradon。它没事，两百年来一直没事。",

  "story.keeper.holding": "{title} · 坚守中",
  "story.line.notLooking": "它已经不看你了。",
  "story.line.roomForOne": "Terradon：……还能再挤一个。",
  "story.line.comingOrWhat": "Wombolder：你来不来啊？",
  "story.line.meteorShare": "Terradon：嗯。好重。一起扛？",
  "story.line.meteorSquish": "Wombolder：圈圈！大家挤一挤！",
  "story.line.scootOver": "Wombolder：挪一挪。",
  "story.line.sitsDown": "Cragmuff 坐了下来。",
  "story.line.terradonBlocks": "Terradon：嗯。交给我。",
  "story.line.wombolderRams": "Wombolder：柱子！我的！",
  "story.title.ally": "盟友",
  "story.echo.name": "{name}的回响",
  "story.rule.noUltimate": "本关不能用大招。嘘，别吵醒大山。",

  "story.result.kicker": "剧情 · 第{chapter}章 · {stage}",
  "story.stage.main": "第{n}关",
  "story.stage.side": "支线第{n}关",
  "story.stage.encore": "{stage} · Encore",
  "story.result.cleared": "通关！",
  "story.result.lost": "这次没成。",
  "story.result.saving": "正在保存星星…",
  "story.result.saved": "星星已保存。",
  "story.result.lostNote": "啥也没丢，随时再来。",
  "story.result.unavailable": "这次星星没保存上。再赢一次就能留住。",
  "story.result.new": "新",
  "story.result.time": "用时 {time}",
  "story.result.firstClear": "首次通关",
  "story.result.xp": "+{n} XP",
  "story.result.again": "再玩一次",
  "story.result.leave": "离开",
  "story.result.stars": "{n}/3 星",
  "story.goal.clear": "通关",
  "story.goal.under": "{s} 秒内获胜",
  "story.goal.lastWaveUnder": "{s} 秒内清掉最后一波",
  "story.goal.eachWaveUnder": "每波都在 {s} 秒内清掉",
  "story.goal.noDown": "一次都不倒下",
  "story.goal.teamNoDown": "己方无人倒下",
  "story.goal.allyNoDown": "别让{names}倒下",
  "story.goal.everyRound": "赢下每一局",
  "story.goal.roundAbove": "以 {pct}% 以上血量赢下一局",
  "story.goal.roundFromBelow": "在 {pct}% 以下血量时赢下一局",
  "story.goal.allKos": "一局内亲手击倒所有对手",
  "story.goal.roundsOnCircle": "每局都靠守圈获胜",
  "story.goal.ultimate": "命中大招 ×{n}",
  "story.goal.teamUltimates": "赢下一局，且己方每人都命中大招",
  "story.goal.noUltimate": "不用大招获胜",
  "story.goal.hazardHits.one": "被场地陷阱击中最多 1 次",
  "story.goal.hazardHits.other": "被场地陷阱击中最多 {n} 次",
  "story.goal.hazardNone": "一次都不被场地陷阱击中",
  "story.goal.hazardOnEnemy": "让对手被场地陷阱击中 ×{n}",
  "story.goal.pillars": "引冲撞撞上 {n} 根柱子",
  "story.goal.dodgeBorrowed": "不被精英借来的招式击中",
  "story.goal.championOf": "用{names}获胜",

  // Knockout finishes.
  "shop.preview.kind.knockout": "击倒特效",
  "shop.reward.woolly-boulder-finish": "毛绒巨石",
  "shop.reward.woolly-boulder-finish.text":
    "击倒对手，就有一块毛绒巨石掉下来。其实全是绒毛，但 Cragmuff 坚称那是一座山",
  "shop.reward.royal-bubble-finish": "皇家泡泡",
  "shop.reward.royal-bubble-finish.text":
    "击倒对手，泡泡就奉旨把 TA 托起来，然后啵地破掉。Tidelotl 管这叫游行",
  "shop.reward.copycat-splat-finish": "山寨喵啪叽",
  "shop.reward.copycat-splat-finish.text":
    "击倒对手，就有三只墨水小猫蹦出来摆造型。Inkpurr 发誓它们都不是本尊",
  "shop.reward.nap-time-finish": "午睡时间",
  "shop.reward.nap-time-finish.text":
    "击倒对手，就送上坐垫、被子和一声小呼噜。Snoozaku 说这叫爱自己",
  "shop.reward.curtain-call-finish": "谢幕时刻",
  "shop.reward.curtain-call-finish.text":
    "击倒对手，就送上彩虹、聚光灯和玫瑰。Prismell 说每次退场都值得掌声",
  "shop.reward.lights-out-finish": "熄灯啦",
  "shop.reward.lights-out-finish.text":
    "击倒对手，就有一盏小灯笼像吹蜡烛一样把 TA 吹灭。Lumiwick 说快许愿",
  "shop.reward.bad-hair-day-finish": "炸毛日",
  "shop.reward.bad-hair-day-finish.text":
    "击倒对手，双胞胎就送 TA 一个新发型。不收钱，只是有点费电",
  "fighters.slot.knockout": "击倒",
  "fighters.slot.none.knockout": "无击倒特效",
  "fighters.wardrobe.emptyStory":
    "在故事模式里赢取：集齐一章的全部星星，就能拿到那位守护者的击倒特效。",
  "results.slot.knockout": "击倒特效",
};
export default lines;
