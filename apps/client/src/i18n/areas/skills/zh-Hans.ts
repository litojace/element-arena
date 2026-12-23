/** Simplified Chinese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { skills } from "./en";

const lines: Lines<typeof skills> = {
  // Voltkit
  "skills.role.voltkit": "远程速攻",
  "skills.bio.voltkit":
    "触角里储满静电的小蜜袋鼯。滑翔躲开一切麻烦，远程输出依旧致命。",
  "skills.name.spark-dart": "电火花镖",
  "skills.text.spark-dart": "一道飞快的电光弹。",
  "skills.name.static-lance": "静电长枪",
  "skills.text.static-lance": "朝瞄准方向射出一道极速电光。短暂麻痹。",
  "skills.name.lightning-rod": "避雷针",
  "skills.text.lightning-rod":
    "在瞄准处插下避雷针 3 秒：穿过你与避雷针之间连线的敌人会受到伤害并被麻痹。墙会切断连线。",
  "skills.name.static-glide": "静电滑翔",
  "skills.text.static-glide":
    "一次电爆推开并减速附近的敌人，然后你开始滑翔：腾空并加速 30%。",
  "skills.name.thunderstorm": "雷暴",
  "skills.text.thunderstorm":
    "四道雷电劈向离瞄准点最近的敌人，场上任何位置都行。每道都会麻痹。",
  "skills.combo.voltkit": "充能",
  "skills.combo.voltkit.text":
    "静电滑翔为 Voltkit 充能。充能状态下掷出的静电长枪改为眩晕而不是麻痹。",

  // Cindrake
  "skills.role.cindrake": "爆发输出",
  "skills.bio.cindrake":
    "顶着活火焰冠的敦实岩浆蝾螈。层层叠加灼烧，贴脸时伤害最高。",
  "skills.name.cinder-snap": "余烬一咬",
  "skills.text.cinder-snap": "在你面前喷出一小股火焰。",
  "skills.name.crest-flare": "焰冠喷发",
  "skills.text.crest-flare": "持续半秒的短距离锥形火焰。造成灼烧。",
  "skills.name.magma-leap": "岩浆跃击",
  "skills.text.magma-leap":
    "朝瞄准方向跃起，越过地面攻击，在落点喷发。造成灼烧。",
  "skills.name.heat-cracks": "炽热裂纹",
  "skills.text.heat-cracks": "你身上的裂纹迸开 2.5 秒，灼烤附近的敌人。",
  "skills.name.sunfire-pillar": "日炎之柱",
  "skills.text.sunfire-pillar": "一根跟随你瞄准方向移动 3 秒的火柱。造成灼烧。",
  "skills.combo.cindrake": "焦灼",
  "skills.combo.cindrake.text":
    "焰冠喷发使敌人焦灼。岩浆跃击对焦灼目标的伤害提高 35%，灼烧时间翻倍。",

  // Tidefin
  "skills.role.tidefin": "灵巧刺客",
  "skills.bio.tidefin":
    "系着河流腰带的六角恐龙决斗者。全场最快的英雄：骚扰、溜走、再生，然后收割。",
  "skills.name.tide-needle": "潮汐针",
  "skills.text.tide-needle": "一道飞快的水弹。",
  "skills.name.gill-siphon": "鳃之虹吸",
  "skills.text.gill-siphon":
    "连住离瞄准点最近的敌人 2 秒并吸取生命：你回复造成伤害的一半。",
  "skills.name.river-dash": "激流冲刺",
  "skills.text.river-dash":
    "沿瞄准方向冲刺，直接穿过敌人。穿过一个敌人后冷却降为 3 秒。",
  "skills.name.tide-double": "潮汐分身",
  "skills.text.tide-double":
    "留下一个能挡住一发攻击的分身，然后你加速溜走，并回复少量生命。",
  "skills.name.riptide-wave": "离岸巨浪",
  "skills.text.riptide-wave":
    "两道水墙沿瞄准方向横扫场地，越过墙壁并卷走敌人。被卷到墙上的敌人会眩晕。",
  "skills.combo.tidefin": "湿透",
  "skills.combo.tidefin.text":
    "激流冲刺会让穿过的敌人湿透。离岸巨浪对湿透目标多造成 30% 伤害。",

  // Auralynx
  "skills.role.auralynx": "反击专家",
  "skills.bio.auralynx":
    "水晶拳头的猞猁武僧。耐打、沉得住气，专治乱出招的对手。",
  "skills.name.prism-jab": "棱镜刺拳",
  "skills.text.prism-jab": "一记近距离能量拳。",
  "skills.name.prism-shot": "棱镜射击",
  "skills.text.prism-shot": "掷出一块能减速的水晶碎片。",
  "skills.name.shatter-paw": "碎裂爪",
  "skills.text.shatter-paw": "一记重爪拍击：大幅击退并短暂眩晕。",
  "skills.name.facet-guard": "棱面守护",
  "skills.text.facet-guard":
    "朝瞄准方向跃进。1.6 秒内飞行攻击伤害减半并反弹 35%，近身攻击伤害减少 30%。",
  "skills.name.crystal-cage": "水晶牢笼",
  "skills.text.crystal-cage":
    "一圈水晶在你周围升起 2.5 秒：任何东西都无法穿过。圈内敌人会受到伤害并被拉向中心。",
  "skills.combo.auralynx": "蓄势",
  "skills.combo.auralynx.text":
    "用棱面守护反弹一发攻击，让碎裂爪进入蓄势：伤害提高 40%，眩晕更久。",

  // Lumoth
  "skills.role.lumoth": "全能战士",
  "skills.bio.lumoth":
    "会撒发光粉的毛茸茸小飞蛾。各种距离都能打；点燃一开，每场战斗都变成抢时间。",
  "skills.name.glint": "闪光",
  "skills.text.glint": "一道发光的星光弹。",
  "skills.name.wing-dust": "翅鳞粉",
  "skills.text.wing-dust": "五颗翅鳞粉呈扇形散射。",
  "skills.name.eyespot-flash": "眼斑闪",
  "skills.text.eyespot-flash": "攻击附近的敌人；正在瞄准你的敌人会眩晕。",
  "skills.name.kindle": "点燃",
  "skills.text.kindle": "5 秒内伤害提高 25%，攻击速度提高 30%。",
  "skills.name.radiant-flare": "辉光信号弹",
  "skills.text.radiant-flare":
    "在瞄准处放出信号弹，把附近敌人吸过来 2 秒，随后爆炸并眩晕。",
  "skills.combo.lumoth": "燃起",
  "skills.combo.lumoth.text": "燃起状态下的辉光信号弹吸附和爆炸范围扩大 25%。",

  // Mystowl
  "skills.role.mystowl": "高爆决斗者",
  "skills.bio.mystowl":
    "漂浮的三眼猫头鹰。攻击慢而沉重；用第三眼射线、让人放不出技能的噤声和羽翼斗篷掌控空间。",
  "skills.name.mind-dart": "心灵飞镖",
  "skills.text.mind-dart": "一道心灵能量弹。",
  "skills.name.third-eye-ray": "第三眼射线",
  "skills.text.third-eye-ray": "朝瞄准方向射出瞬发光束。减速。会被墙挡住。",
  "skills.name.hush": "噤声",
  "skills.text.hush": "推开附近的敌人并让他们沉默：1.2 秒内无法使用技能。",
  "skills.name.wing-cloak": "羽翼斗篷",
  "skills.text.wing-cloak": "3 秒内抵挡 60% 的伤害。",
  "skills.name.mind-maze": "心灵迷宫",
  "skills.text.mind-maze":
    "在瞄准处展开迷宫：被困的敌人受到伤害并陷入混乱，移动方向颠倒。",
  "skills.combo.mystowl": "恍惚",
  "skills.combo.mystowl.text":
    "噤声使敌人恍惚。心灵迷宫对恍惚目标多造成 40% 伤害。",

  // Terradon
  "skills.role.terradon": "防御坦克",
  "skills.bio.terradon":
    "能撼动大地的瞌睡巨石龟：缩进壳里在墙间弹射，震动整个场地，醒来化身行走的山岳。",
  "skills.name.boulder-swipe": "巨石横扫",
  "skills.text.boulder-swipe": "在你面前大范围横扫。",
  "skills.name.shell-ricochet": "龟壳弹射",
  "skills.text.shell-ricochet":
    "缩进壳里沿瞄准方向射出，最多在 2 面墙上反弹，把敌人撞开。",
  "skills.name.shell-up": "缩壳",
  "skills.text.shell-up":
    "缩进壳里 1.5 秒（无法移动）：受到的伤害减少 45%，反弹 40% 的飞行攻击并回复生命，然后破壳而出推开敌人。",
  "skills.name.aftershock": "余震",
  "skills.text.aftershock":
    "你周围的地面震动 3 秒：移动的敌人会受伤并减速；冲刺或跳跃的会被眩晕。",
  "skills.name.mountain-wake": "山岳苏醒",
  "skills.text.mountain-wake":
    "化身山岳 4 秒：移速提高 40%，体型变大且霸体。撞到的敌人会被甩开。",
  "skills.combo.terradon": "震荡",
  "skills.combo.terradon.text":
    "余震让敌人震荡。龟壳弹射对震荡的敌人伤害提高 30%，并眩晕 0.8 秒。",

  // Duskveil
  "skills.role.duskveil": "诡术 / 区域控制",
  "skills.bio.duskveil":
    "戴兜帽的提灯幽灵。挂起闹鬼灯笼守住地盘，从暗处偷袭被鬼火照亮的一切。",
  "skills.name.lantern-wisp": "灯笼幽光",
  "skills.text.lantern-wisp": "一道幽灵能量弹。",
  "skills.name.shade-crawl": "暗影爬行",
  "skills.text.shade-crawl":
    "你的影子缠住第一个碰到的敌人：造成伤害并短暂定身（无法移动或冲刺）。",
  "skills.name.ghostfire": "鬼火",
  "skills.text.ghostfire": "三团鬼火，灼烧目标并附加「照亮」。",
  "skills.name.haunted-lantern": "闹鬼灯笼",
  "skills.text.haunted-lantern":
    "把灯笼挂在瞄准处：4 秒内它会射击光照范围内最近的敌人。",
  "skills.name.wraith-hunt": "怨灵狩猎",
  "skills.text.wraith-hunt":
    "一只怨灵追猎最近的敌人 3 秒，可以穿墙。生命低于 20% 的敌人会被直接击倒。",
  "skills.combo.duskveil": "照亮",
  "skills.combo.duskveil.text":
    "鬼火照亮敌人。暗影爬行对照亮目标多造成 25% 伤害，并定身 0.9 秒。",

  // Coilemur
  "skills.role.coilemur": "擒拿手",
  "skills.bio.coilemur":
    "环尾狐猴，条纹尾巴是一块活的电磁铁。把逃跑的拽回来，然后死死不放。",
  "skills.name.coil-swipe": "线圈横扫",
  "skills.text.coil-swipe": "在你面前快速一挥，噼啪带电。",
  "skills.name.magnet-lash": "磁力鞭",
  "skills.text.magnet-lash":
    "朝瞄准方向甩尾：第一个被击中的敌人会被拖到你身边。",
  "skills.name.static-clamp": "静电夹",
  "skills.text.static-clamp":
    "在面前的敌人身上夹一个电荷。片刻后引爆，造成麻痹并弹向附近的敌人。",
  "skills.name.live-wire": "带电导线",
  "skills.text.live-wire":
    "移速提高 30%，并用导线连住离瞄准点最近的敌人 2.5 秒。它跑得太远，导线就会把它拽回来并麻痹。",
  "skills.name.electromagnet": "电磁铁",
  "skills.text.electromagnet": "2 秒内把附近所有敌人拖向你并电击他们。",
  "skills.combo.coilemur": "磁化",
  "skills.combo.coilemur.text":
    "磁力鞭使敌人磁化。对磁化目标使用静电夹会立刻引爆，伤害提高 35% 并眩晕。",

  // Pyranda
  "skills.role.pyranda": "炮手",
  "skills.bio.pyranda":
    "害羞的小熊猫，也叫“火狐”，尾巴尖上有一簇火苗。从后排抛出燃烧的栗子，被抓住时就缩进尾巴里。",
  "skills.name.ember-lob": "余烬抛射",
  "skills.text.ember-lob": "一发远程余烬。近距离命中时会击退敌人。",
  "skills.name.chestnut-mortar": "栗子迫击炮",
  "skills.text.chestnut-mortar": "把燃烧的栗子越过墙抛到瞄准处。造成灼烧。",
  "skills.name.hot-coals": "炽热炭火",
  "skills.text.hot-coals": "撒下持续 4 秒的炽热炭火，站在上面的都会被灼烧。",
  "skills.name.ember-curtain": "余烬帷幕",
  "skills.text.ember-curtain":
    "在瞄准处横着拉起一道余烬帷幕 3 秒：烧掉敌人的飞行攻击，并灼烧、击退站在上面的敌人。",
  "skills.name.chestnut-storm": "栗子风暴",
  "skills.text.chestnut-storm":
    "五次栗子爆炸沿瞄准方向推进，能越过墙壁：造成伤害、灼烧并推开敌人。",
  "skills.combo.pyranda": "烤焦",
  "skills.combo.pyranda.text":
    "炽热炭火把敌人烤焦。栗子迫击炮对烤焦目标多造成 30% 伤害。",

  // Glacelle
  "skills.role.glacelle": "冰霜控制",
  "skills.bio.glacelle":
    "来自冰架的漂浮海天使。先减速，再把你冻得结结实实；唯一拥有真正冰冻的英雄。",
  "skills.name.rime-shard": "霜晶碎片",
  "skills.text.rime-shard": "一小片冰晶。",
  "skills.name.black-ice": "黑冰",
  "skills.text.black-ice":
    "在瞄准处铺黑冰 2 秒：上面的敌人到处打滑并受到伤害。",
  "skills.name.frost-bloom": "霜花绽放",
  "skills.text.frost-bloom": "霜花在瞄准处绽放，片刻后冰冻里面的所有人。",
  "skills.name.frost-breath": "冰霜吐息",
  "skills.text.frost-breath":
    "持续 1 秒的冰冷锥形吐息，造成减速。连续四口就能把敌人冻成冰块。",
  "skills.name.whiteout": "白茫暴雪",
  "skills.text.whiteout":
    "在瞄准处刮起 2.6 秒暴雪：第一阵风冻住敌人，之后的风雪持续造成伤害。",
  "skills.combo.glacelle": "冰寒",
  "skills.combo.glacelle.text":
    "黑冰带来冰寒。霜花绽放对冰寒目标伤害提高 30%，冰冻时间更长。",

  // Halcyra
  "skills.role.halcyra": "射手",
  "skills.bio.halcyra": "用水晶喙聚集灵光的翠鸟。竞技场射程最远，身板也最脆。",
  "skills.name.aura-quill": "灵光羽箭",
  "skills.text.aura-quill": "飞快的远程羽箭：飞得越远伤害越高，最多提高 50%。",
  "skills.name.pinning-quill": "钉缚羽箭",
  "skills.text.pinning-quill":
    "沉重的羽箭，拴住目标 1.4 秒：它无法离开被击中的地方太远。",
  "skills.name.focus-shot": "聚焦射击",
  "skills.text.focus-shot":
    "瞄准片刻，然后射出贯穿场地的瞬发光束：距离越远伤害越高。会被墙挡住。",
  "skills.name.halcyon-rewind": "翠鸟回溯",
  "skills.text.halcyon-rewind":
    "俯冲回到 2 秒前的位置，并找回这段时间损失的部分生命。",
  "skills.name.skyline-lance": "天际长枪",
  "skills.text.skyline-lance":
    "长时间蓄力后，一杆灵光长枪横贯整个场地。会被墙和诱饵挡住。",
  "skills.combo.halcyra": "钉住",
  "skills.combo.halcyra.text":
    "钉缚羽箭把目标拴住。聚焦射击对被钉住的目标多造成 35% 伤害。",

  // Sunbara
  "skills.role.sunbara": "辅助",
  "skills.bio.sunbara":
    "头顶发光柚子、爱晒太阳的水豚。人见人爱；能远距离治疗队友。",
  "skills.name.sunseed": "阳光种子",
  "skills.text.sunseed": "一颗温暖的光之种子。",
  "skills.name.yuzu-toss": "柚子投掷",
  "skills.text.yuzu-toss": "会炸开的柚子：你回复它造成伤害的五分之一。",
  "skills.name.warm-spring": "暖暖温泉",
  "skills.text.warm-spring":
    "在瞄准处开一口温泉 3.5 秒：治疗泉中的队友，你自己回复一半。",
  "skills.name.daybreak": "破晓",
  "skills.text.daybreak": "你周围闪过一道光，短暂眩晕敌人。",
  "skills.name.sunlink": "阳光连结",
  "skills.text.sunlink":
    "用阳光连住离瞄准点最近的队友，治疗 4 秒。范围内没有队友时，就治疗自己（量少一些）。",
  "skills.combo.sunbara": "柚香",
  "skills.combo.sunbara.text":
    "柚子投掷给敌人沾上柚香。破晓对柚香目标的眩晕时间接近翻倍。",

  // Astrabun
  "skills.role.astrabun": "闪现决斗者",
  "skills.bio.astrabun": "拿着麻薯木槌的月兔。穿越空间跳跃，正好砸在你头顶上。",
  "skills.name.mallet-bop": "木槌敲敲",
  "skills.text.mallet-bop": "用麻薯木槌敲一下。",
  "skills.name.moon-hop": "月跃",
  "skills.text.moon-hop": "朝瞄准方向瞬移（不能穿墙），落点产生小爆炸。",
  "skills.name.mochi-pound": "捣麻薯",
  "skills.text.mochi-pound":
    "三连木槌：1.4 秒内再次施放打出下一下。第三下眩晕并击退。",
  "skills.name.sticky-mochi": "黏黏麻薯",
  "skills.text.sticky-mochi":
    "黏糊糊的麻薯：第一个被击中的敌人被禁足 0.9 秒（无法冲刺或跳跃）。",
  "skills.name.full-moon": "满月",
  "skills.text.full-moon": "腾空而起，然后带着巨大冲击波砸向瞄准处。",
  "skills.combo.astrabun": "月光",
  "skills.combo.astrabun.text": "月跃后 2 秒内的第一下捣麻薯多造成 35% 伤害。",

  // Wombolder
  "skills.role.wombolder": "冲锋手",
  "skills.bio.wombolder":
    "屁屁像巨石一样的袋熊。横冲直撞，用后背挡招，而且永远在挖洞。",
  "skills.name.rump-bump": "屁屁撞",
  "skills.text.rump-bump": "用屁屁大范围一顶。",
  "skills.name.burrow-rush": "掘地冲锋",
  "skills.text.burrow-rush":
    "朝瞄准方向冲锋：第一个被撞到的敌人被击退并眩晕，撞墙更狠。",
  "skills.name.bush-boomerang": "灌木回旋镖",
  "skills.text.bush-boomerang": "回旋镖飞出去打一次敌人，飞回来再打一次。",
  "skills.name.grudge-thump": "记仇重踏",
  "skills.text.grudge-thump":
    "嘲讽附近敌人 1.1 秒：他们必须朝你走来。你进入稳固状态：不受击退和拉扯。",
  "skills.name.landslide": "山崩",
  "skills.text.landslide": "一次长距离霸体冲锋，撞上时爆发。撞墙伤害更高。",
  "skills.combo.wombolder": "砸中",
  "skills.combo.wombolder.text":
    "灌木回旋镖砸中敌人。掘地冲锋对砸中目标伤害提高 30%，眩晕更久。",

  // Shadopus
  "skills.role.shadopus": "潜行刺客",
  "skills.bio.shadopus":
    "能消失在自己墨汁里的午夜章鱼。脆皮、飞快，你一转身它就没影了。",
  "skills.name.tentacle-lash": "触手鞭",
  "skills.text.tentacle-lash": "触手快速一抽。",
  "skills.name.ink-jet": "喷墨",
  "skills.text.ink-jet": "墨汁糊眼：致盲 0.7 秒，普通攻击全部落空。",
  "skills.name.ink-strike": "墨袭",
  "skills.text.ink-strike": "在你面前来一记凌厉的八爪连击。",
  "skills.name.ink-cloud": "墨云",
  "skills.text.ink-cloud":
    "隐身 2.5 秒并爆发加速。施放技能或受到伤害会暴露你；之后的第一击多造成 30% 伤害。",
  "skills.name.kraken-grasp": "海妖之握",
  "skills.text.kraken-grasp":
    "抓住面前的敌人，朝瞄准方向扔出去。撞墙伤害更高；落点处的敌人受到一半伤害。",
  "skills.combo.shadopus": "染墨",
  "skills.combo.shadopus.text":
    "喷墨让敌人染墨（并致盲）。墨袭对染墨目标多造成 40% 伤害。",

  // Pangrove
  "skills.role.pangrove": "装甲掘地者",
  "skills.bio.pangrove":
    "鳞片是活叶子的穿山甲。三块护甲吸收伤害；它用舌头钩过来，从场地下钻过去在你脚下冒出，把护甲当刀刃射出，再卷成一场风暴。",
  "skills.name.scale-swipe": "鳞片横扫",
  "skills.text.scale-swipe": "在你面前挥出一片叶鳞。",
  "skills.name.tongue-grapple": "舌钩",
  "skills.text.tongue-grapple":
    "黏黏的舌头：第一个被击中的敌人减速，你飞速贴过去。打中墙就飞到墙边。",
  "skills.name.scale-shrapnel": "鳞片飞刃",
  "skills.text.scale-shrapnel":
    "甩出两块护甲化作扇形刀刃：护甲越多刀刃越多。护甲会长回来。",
  "skills.name.tunnel": "遁地",
  "skills.text.tunnel":
    "钻入地下最多 1 秒（再次施放即可钻出）：什么都打不到你。钻出时掀飞附近敌人并长回一块护甲。",
  "skills.name.leaf-storm": "落叶风暴",
  "skills.text.leaf-storm":
    "三片叶刃绕着你旋转 2.5 秒，减速并推开敌人，然后炸开。期间任何东西都击退不了你。",
  "skills.combo.pangrove": "黏附",
  "skills.combo.pangrove.text":
    "舌钩让 Pangrove 黏附上去。2.5 秒内的鳞片飞刃多造成 35% 伤害。",

  // Mossloth
  "skills.role.mossloth": "时间园丁",
  "skills.bio.mossloth":
    "背上长着苔藓花园的三趾树懒。站着不动苔藓就会长；它种下会长大的种子，让时间本身变慢，还会懒洋洋地换位。",
  "skills.name.seed-spit": "吐种子",
  "skills.text.seed-spit": "吐出一颗硬种子。",
  "skills.name.seedling": "幼苗",
  "skills.text.seedling":
    "在瞄准处种下一颗种子（最多 3 颗）。第一个踩上去的敌人会受到伤害并被定身，长得越大越狠。",
  "skills.name.sloth-time": "树懒时间",
  "skills.text.sloth-time":
    "在瞄准处放一个泡泡 3 秒：里面的敌人和他们的飞行攻击都只剩三分之一速度。",
  "skills.name.lazy-swap": "懒懒换位",
  "skills.text.lazy-swap":
    "与离瞄准点最近的敌人或你的幼苗交换位置。被换位的敌人会减速。",
  "skills.name.overgrowth": "疯长",
  "skills.text.overgrowth":
    "在瞄准处长出 2.5 秒的野花园，减速上面的敌人，结束时还在里面的会被定身。你的幼苗全部开花。",
  "skills.combo.mossloth": "时停",
  "skills.combo.mossloth.text":
    "带着负面状态的敌人（在树懒时间里、被换位减速、被定身）触发幼苗时，伤害提高 40%。",

  // Passives
  "skills.passive.plates": "叶片护甲",
  "skills.passive.plates.text":
    "背上有三块叶片护甲。10 点或以上的伤害会打碎一块，且只有 40% 的伤害能穿透。2.5 秒未受伤后护甲开始长回，每 2 秒一块。鳞片飞刃会消耗护甲；从遁地钻出会长回一块。",
  "skills.passive.moss": "苔藓",
  "skills.passive.moss.text":
    "站着不动会长苔藓：每 0.5 秒一层，最多 5 层。每层减少 5% 受到的伤害，并每秒回复 0.6 生命；一移动就会掉。疯长会让苔藓直接长满。",
  // PvP rites: name, then what it changes.
  "skills.rite.voltkit-quick-lance": "快枪",
  "skills.rite.voltkit-quick-lance.text": "静电长枪冷却 8s → 6.5s。",
  "skills.rite.voltkit-tall-rod": "高高避雷针",
  "skills.rite.voltkit-tall-rod.text": "避雷针持续 4s，原本 3s。",
  "skills.rite.voltkit-long-glide": "长滑翔",
  "skills.rite.voltkit-long-glide.text": "静电滑翔持续 2s，原本 1.4s。",
  "skills.rite.voltkit-hot-darts": "灼热电镖",
  "skills.rite.voltkit-hot-darts.text": "电火花镖造成 7 点伤害，原本 6。",
  "skills.rite.voltkit-tailwind": "顺风",
  "skills.rite.voltkit-tailwind.text": "静电滑翔冷却 12s → 8s。",
  "skills.rite.voltkit-high-voltage": "高压",
  "skills.rite.voltkit-high-voltage.text": "避雷针的连线伤害 11，原本 8。",
  "skills.rite.cindrake-long-breath": "长喷",
  "skills.rite.cindrake-long-breath.text": "焰冠喷发持续 0.7s，原本 0.5s。",
  "skills.rite.cindrake-wide-eruption": "大范围喷发",
  "skills.rite.cindrake-wide-eruption.text": "岩浆跃击的喷发范围扩大 30%。",
  "skills.rite.cindrake-deep-cracks": "深裂",
  "skills.rite.cindrake-deep-cracks.text": "炽热裂纹持续 3.5s，原本 2.5s。",
  "skills.rite.cindrake-searing-snap": "灼烧一咬",
  "skills.rite.cindrake-searing-snap.text": "余烬一咬造成 18 点伤害，原本 14。",
  "skills.rite.cindrake-solar-pillar": "太阳火柱",
  "skills.rite.cindrake-solar-pillar.text": "日炎之柱瞬间喷发，范围扩大 25%。",
  "skills.rite.cindrake-burning-cracks": "燃烧裂纹",
  "skills.rite.cindrake-burning-cracks.text": "炽热裂纹会点燃敌人。",
  "skills.rite.tidefin-deep-siphon": "深层虹吸",
  "skills.rite.tidefin-deep-siphon.text": "鳃之虹吸持续 3s，原本 2.1s。",
  "skills.rite.tidefin-long-dash": "远距冲刺",
  "skills.rite.tidefin-long-dash.text": "激流冲刺距离增加 25%。",
  "skills.rite.tidefin-slipstream": "滑流",
  "skills.rite.tidefin-slipstream.text": "潮汐分身的加速持续 3s，原本 2s。",
  "skills.rite.tidefin-long-needle": "长针",
  "skills.rite.tidefin-long-needle.text": "潮汐针飞行距离增加 25%。",
  "skills.rite.tidefin-whitewater": "白浪",
  "skills.rite.tidefin-whitewater.text":
    "激流冲刺把穿过的敌人甩到一边（强力击退），伤害 26，原本 20。",
  "skills.rite.tidefin-thirsty-gills": "口渴的鳃",
  "skills.rite.tidefin-thirsty-gills.text":
    "鳃之虹吸把造成的伤害全部吸回，而不是一半。",
  "skills.rite.auralynx-swift-prism": "迅捷棱镜",
  "skills.rite.auralynx-swift-prism.text": "棱镜射击飞行速度提高 35%。",
  "skills.rite.auralynx-long-paw": "长爪",
  "skills.rite.auralynx-long-paw.text": "碎裂爪距离增加 20%。",
  "skills.rite.auralynx-steady-guard": "稳固守护",
  "skills.rite.auralynx-steady-guard.text": "棱面守护持续 2.2s，原本 1.6s。",
  "skills.rite.auralynx-hard-jab": "重刺拳",
  "skills.rite.auralynx-hard-jab.text": "棱镜刺拳造成 14 点伤害，原本 12。",
  "skills.rite.auralynx-prism-burst": "棱镜爆裂",
  "skills.rite.auralynx-prism-burst.text":
    "棱镜射击命中时爆炸，波及附近所有人。",
  "skills.rite.auralynx-long-cage": "持久牢笼",
  "skills.rite.auralynx-long-cage.text":
    "水晶牢笼持续 4s，原本 2.5s，伤害 28，原本 20。",
  "skills.rite.lumoth-dust-storm": "粉尘风暴",
  "skills.rite.lumoth-dust-storm.text":
    "翅鳞粉射出 7 颗、每颗 7 伤害，原本 5 颗、每颗 8。",
  "skills.rite.lumoth-wide-wings": "宽翼",
  "skills.rite.lumoth-wide-wings.text": "眼斑闪范围增加 20%。",
  "skills.rite.lumoth-long-kindle": "长燃",
  "skills.rite.lumoth-long-kindle.text": "点燃持续 6.5s，原本 5s。",
  "skills.rite.lumoth-bright-glint": "亮闪",
  "skills.rite.lumoth-bright-glint.text": "闪光造成 7 点伤害，原本 6。",
  "skills.rite.lumoth-quick-flare": "快速信号弹",
  "skills.rite.lumoth-quick-flare.text": "辉光信号弹蓄力 0.15s，原本 0.35s。",
  "skills.rite.lumoth-dazzle": "晃眼",
  "skills.rite.lumoth-dazzle.text": "眼斑闪眩晕 0.9s，原本 0.5s。",
  "skills.rite.mystowl-far-sight": "远视",
  "skills.rite.mystowl-far-sight.text": "第三眼射线距离增加 20%。",
  "skills.rite.mystowl-deep-hush": "深度噤声",
  "skills.rite.mystowl-deep-hush.text": "噤声范围扩大 20%。",
  "skills.rite.mystowl-long-cloak": "长斗篷",
  "skills.rite.mystowl-long-cloak.text": "羽翼斗篷持续 4s，原本 3s。",
  "skills.rite.mystowl-heavy-dart": "重飞镖",
  "skills.rite.mystowl-heavy-dart.text": "心灵飞镖造成 10 点伤害，原本 8。",
  "skills.rite.mystowl-mind-lock": "心灵锁定",
  "skills.rite.mystowl-mind-lock.text": "第三眼射线改为眩晕 0.5s，不再减速。",
  "skills.rite.mystowl-deep-maze": "深层迷宫",
  "skills.rite.mystowl-deep-maze.text": "心灵迷宫范围扩大 35%。",
  "skills.rite.terradon-long-roll": "长滚",
  "skills.rite.terradon-long-roll.text": "龟壳弹射滚动 19 m，原本 15 m。",
  "skills.rite.terradon-thick-moss": "厚苔",
  "skills.rite.terradon-thick-moss.text": "缩壳回复 27 生命，原本 21。",
  "skills.rite.terradon-wide-quake": "大范围地震",
  "skills.rite.terradon-wide-quake.text": "余震范围增加 20%。",
  "skills.rite.terradon-heavy-swipe": "重扫",
  "skills.rite.terradon-heavy-swipe.text": "巨石横扫造成 18 点伤害，原本 15。",
  "skills.rite.terradon-old-mountain": "古老山岳",
  "skills.rite.terradon-old-mountain.text": "山岳苏醒持续 5.5s，原本 4s。",
  "skills.rite.terradon-deep-fault": "深层断层",
  "skills.rite.terradon-deep-fault.text":
    "余震对移动的敌人造成 8 点伤害，原本 6。",
  "skills.rite.duskveil-deep-crawl": "深影爬行",
  "skills.rite.duskveil-deep-crawl.text": "暗影爬行定身 0.7 秒，原本 0.4。",
  "skills.rite.duskveil-five-flames": "五团鬼火",
  "skills.rite.duskveil-five-flames.text": "鬼火射出 5 团火焰，原本 3 团。",
  "skills.rite.duskveil-long-watch": "长夜守望",
  "skills.rite.duskveil-long-watch.text": "闹鬼灯笼持续 5.5s，原本 4s。",
  "skills.rite.duskveil-bright-wisp": "明亮幽光",
  "skills.rite.duskveil-bright-wisp.text": "灯笼幽光造成 11 点伤害，原本 9。",
  "skills.rite.duskveil-bright-lantern": "明亮灯笼",
  "skills.rite.duskveil-bright-lantern.text": "闹鬼灯笼射击频率翻倍。",
  "skills.rite.duskveil-long-hunt": "长猎",
  "skills.rite.duskveil-long-hunt.text": "怨灵追猎 4.5 秒，原本 3 秒。",
  "skills.rite.coilemur-long-lash": "长鞭",
  "skills.rite.coilemur-long-lash.text": "磁力鞭距离增加 20%。",
  "skills.rite.coilemur-tight-clamp": "紧夹",
  "skills.rite.coilemur-tight-clamp.text": "静电夹造成 32 点伤害，原本 28。",
  "skills.rite.coilemur-long-wire": "长导线",
  "skills.rite.coilemur-long-wire.text": "带电导线维持 3.5s，原本 2.5s。",
  "skills.rite.coilemur-hot-coil": "热线圈",
  "skills.rite.coilemur-hot-coil.text": "线圈横扫造成 14 点伤害，原本 12。",
  "skills.rite.coilemur-quick-lash": "快鞭",
  "skills.rite.coilemur-quick-lash.text": "磁力鞭冷却 11s → 9s。",
  "skills.rite.coilemur-superconductor": "超导体",
  "skills.rite.coilemur-superconductor.text": "电磁铁范围扩大 25%，拉力更强。",
  "skills.rite.pyranda-big-chestnut": "大栗子",
  "skills.rite.pyranda-big-chestnut.text": "栗子迫击炮的爆炸范围扩大 25%。",
  "skills.rite.pyranda-slow-burn": "慢燃",
  "skills.rite.pyranda-slow-burn.text": "炽热炭火持续 5.5s，原本 4s。",
  "skills.rite.pyranda-long-curtain": "长帷幕",
  "skills.rite.pyranda-long-curtain.text": "余烬帷幕持续 4.5s，原本 3s。",
  "skills.rite.pyranda-hot-lob": "热抛",
  "skills.rite.pyranda-hot-lob.text": "余烬抛射造成 12 点伤害，原本 10。",
  "skills.rite.pyranda-rapid-fire": "速射",
  "skills.rite.pyranda-rapid-fire.text": "栗子迫击炮冷却 8s → 5.5s。",
  "skills.rite.pyranda-harvest-storm": "丰收风暴",
  "skills.rite.pyranda-harvest-storm.text": "栗子风暴的爆炸范围扩大 30%。",
  "skills.rite.glacelle-wide-ice": "大片冰面",
  "skills.rite.glacelle-wide-ice.text": "黑冰范围扩大 25%。",
  "skills.rite.glacelle-wide-bloom": "盛放霜花",
  "skills.rite.glacelle-wide-bloom.text": "霜花绽放范围扩大 20%。",
  "skills.rite.glacelle-long-breath": "绵长吐息",
  "skills.rite.glacelle-long-breath.text": "冰霜吐息持续 1.4s，原本 1s。",
  "skills.rite.glacelle-sharp-rime": "锐利霜晶",
  "skills.rite.glacelle-sharp-rime.text": "霜晶碎片造成 9 点伤害，原本 8。",
  "skills.rite.glacelle-glacier": "冰川",
  "skills.rite.glacelle-glacier.text": "黑冰持续 3.5s，原本 2s。",
  "skills.rite.glacelle-permafrost": "永冻土",
  "skills.rite.glacelle-permafrost.text": "白茫暴雪持续 3.6s，范围扩大 15%。",
  "skills.rite.halcyra-heavy-quill": "重羽",
  "skills.rite.halcyra-heavy-quill.text": "钉缚羽箭钉住 2.2s，原本 1.4s。",
  "skills.rite.halcyra-steady-aim": "稳定瞄准",
  "skills.rite.halcyra-steady-aim.text": "聚焦射击蓄力 0.25s，原本 0.4s。",
  "skills.rite.halcyra-quick-rewind": "快速回溯",
  "skills.rite.halcyra-quick-rewind.text": "翠鸟回溯冷却 17s → 12s。",
  "skills.rite.halcyra-keen-quill": "锋利羽箭",
  "skills.rite.halcyra-keen-quill.text": "灵光羽箭造成 9 点伤害，原本 8。",
  "skills.rite.halcyra-rapid-focus": "快速聚焦",
  "skills.rite.halcyra-rapid-focus.text": "聚焦射击冷却 12s → 8s。",
  "skills.rite.halcyra-stunning-lance": "眩晕长枪",
  "skills.rite.halcyra-stunning-lance.text": "天际长枪额外眩晕 0.6s。",
  "skills.rite.sunbara-deep-spring": "深泉",
  "skills.rite.sunbara-deep-spring.text": "暖暖温泉范围扩大 25%。",
  "skills.rite.sunbara-big-yuzu": "大柚子",
  "skills.rite.sunbara-big-yuzu.text": "柚子投掷的爆开范围扩大 30%。",
  "skills.rite.sunbara-wide-dawn": "广阔破晓",
  "skills.rite.sunbara-wide-dawn.text": "破晓范围扩大 20%。",
  "skills.rite.sunbara-bright-seed": "明亮种子",
  "skills.rite.sunbara-bright-seed.text": "阳光种子造成 8 点伤害，原本 7。",
  "skills.rite.sunbara-hot-spring": "热泉",
  "skills.rite.sunbara-hot-spring.text": "暖暖温泉每跳为队友治疗 7，原本 5。",
  "skills.rite.sunbara-long-summer": "长夏",
  "skills.rite.sunbara-long-summer.text": "阳光连结持续 5.5s，原本 4s。",
  "skills.rite.astrabun-far-hop": "远跃",
  "skills.rite.astrabun-far-hop.text": "月跃距离 7.6 m，原本 6 m。",
  "skills.rite.astrabun-sticky-mochi": "超黏麻薯",
  "skills.rite.astrabun-sticky-mochi.text": "捣麻薯眩晕 0.7s，原本 0.45s。",
  "skills.rite.astrabun-gooey-mochi": "软糯麻薯",
  "skills.rite.astrabun-gooey-mochi.text": "黏黏麻薯禁足 1.5 秒，原本 0.9。",
  "skills.rite.astrabun-big-bop": "大力敲",
  "skills.rite.astrabun-big-bop.text": "木槌敲敲造成 16 点伤害，原本 14。",
  "skills.rite.astrabun-double-hop": "连跳",
  "skills.rite.astrabun-double-hop.text": "月跃冷却 7s → 5s。",
  "skills.rite.astrabun-harvest-moon": "丰收月",
  "skills.rite.astrabun-harvest-moon.text": "满月瞬间落地，范围扩大 20%。",
  "skills.rite.wombolder-long-burrow": "长掘",
  "skills.rite.wombolder-long-burrow.text": "掘地冲锋距离增加 20%。",
  "skills.rite.wombolder-heavy-boomerang": "重回旋镖",
  "skills.rite.wombolder-heavy-boomerang.text":
    "灌木回旋镖每趟造成 14 点伤害，原本 11。",
  "skills.rite.wombolder-long-grudge": "记仇很久",
  "skills.rite.wombolder-long-grudge.text": "记仇重踏嘲讽 1.6s，原本 1.1s。",
  "skills.rite.wombolder-big-bump": "大屁屁撞",
  "skills.rite.wombolder-big-bump.text": "屁屁撞造成 18 点伤害，原本 16。",
  "skills.rite.wombolder-quick-burrow": "快掘",
  "skills.rite.wombolder-quick-burrow.text": "掘地冲锋冷却 9s → 6.5s。",
  "skills.rite.wombolder-avalanche": "雪崩",
  "skills.rite.wombolder-avalanche.text": "山崩的爆发范围扩大 35%。",
  "skills.rite.shadopus-thick-ink": "浓墨",
  "skills.rite.shadopus-thick-ink.text": "喷墨致盲 1.1s，原本 0.7s。",
  "skills.rite.shadopus-sharp-ink": "利墨",
  "skills.rite.shadopus-sharp-ink.text": "墨袭造成 28 点伤害，原本 24。",
  "skills.rite.shadopus-deep-ink": "深墨",
  "skills.rite.shadopus-deep-ink.text": "墨云隐身持续 3.5s，原本 2.5s。",
  "skills.rite.shadopus-long-arms": "长臂",
  "skills.rite.shadopus-long-arms.text": "触手鞭距离增加 20%。",
  "skills.rite.shadopus-vanishing-act": "消失魔术",
  "skills.rite.shadopus-vanishing-act.text": "墨云冷却 15s → 10s。",
  "skills.rite.shadopus-leviathan": "利维坦",
  "skills.rite.shadopus-leviathan.text": "海妖之握距离增加 25%。",
  "skills.rite.pangrove-long-tongue": "长舌",
  "skills.rite.pangrove-long-tongue.text": "舌钩距离增加 25%。",
  "skills.rite.pangrove-sharp-plates": "锋利护甲",
  "skills.rite.pangrove-sharp-plates.text":
    "鳞片飞刃每片造成 7 点伤害，原本 6。",
  "skills.rite.pangrove-deep-tunnel": "深层遁地",
  "skills.rite.pangrove-deep-tunnel.text": "遁地最多持续 1.4s，原本 1s。",
  "skills.rite.pangrove-sharp-scales": "锋利鳞片",
  "skills.rite.pangrove-sharp-scales.text": "鳞片横扫造成 17 点伤害，原本 15。",
  "skills.rite.pangrove-upheaval": "地涌",
  "skills.rite.pangrove-upheaval.text": "从遁地钻出的范围 3 m，原本 2.2 m。",
  "skills.rite.pangrove-gale-force": "狂风",
  "skills.rite.pangrove-gale-force.text": "落叶风暴旋转 4 片叶刃，原本 3 片。",
  "skills.rite.mossloth-thicket": "灌木丛",
  "skills.rite.mossloth-thicket.text": "幼苗最多同时 4 颗，原本 3 颗。",
  "skills.rite.mossloth-wide-bubble": "大泡泡",
  "skills.rite.mossloth-wide-bubble.text": "树懒时间的泡泡范围扩大 20%。",
  "skills.rite.mossloth-lazier": "更懒了",
  "skills.rite.mossloth-lazier.text": "懒懒换位冷却 11s → 9s。",
  "skills.rite.mossloth-hard-seed": "硬种子",
  "skills.rite.mossloth-hard-seed.text": "吐种子造成 10 点伤害，原本 9。",
  "skills.rite.mossloth-deep-roots": "深根",
  "skills.rite.mossloth-deep-roots.text": "幼苗定身时间延长 50%。",
  "skills.rite.mossloth-long-nap": "长长午睡",
  "skills.rite.mossloth-long-nap.text": "树懒时间持续 4.5s，原本 3s。",
};
export default lines;
