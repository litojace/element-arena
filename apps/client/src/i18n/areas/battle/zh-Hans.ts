/** Simplified Chinese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { battle } from "./en";

const lines: Lines<typeof battle> = {
  "battle.float.gems.one": "存入 {n} 颗宝石",
  "battle.float.gems.other": "存入 {n} 颗宝石",
  "battle.float.ult": "+{n}% 大招",
  "battle.float.combo": "{name}连招！",
  "battle.float.ex": "EX {name}！",
  "battle.float.reaped": "收割连招！",
  "battle.float.ambush": "偷袭！",
  "battle.float.miss": "落空",
  "battle.float.pound": "捣！",
  "battle.float.wallSlam": "撞墙！",
  "battle.float.pet": "{power}！",

  "battle.hud.skillTitle": "{name}：{text}",

  "battle.touch.fullscreen.enter": "进入全屏 ⛶",
  "battle.touch.fullscreen.exit": "退出全屏 ⛶",
  "battle.touch.fullscreen.toggle": "切换全屏",
  "battle.touch.settings": "触屏操作 ⚙",
  "battle.touch.settings.label": "触屏操作设置",
  "battle.touch.aimNote": "自动瞄准对手",
  "battle.touch.rotate": "把手机横过来，看清整个竞技场",
  "battle.touch.joystick": "移动摇杆",
  "battle.touch.target.none": "目标：屏幕上没有敌人",
  "battle.touch.target.next": "目标：屏幕上的下一个敌人",
  "battle.touch.on": "触屏操作：开",
  "battle.touch.off": "触屏操作：关",
  "battle.touch.noFullscreen":
    "这个浏览器不支持全屏。把游戏添加到主屏幕就能全屏玩。",
  "battle.touch.fullscreenFailed":
    "这里开不了全屏。触屏操作在浏览器里照样能用。",
  "battle.touch.ultReady": "{name} · 大招就绪",
  "battle.touch.charging": "{name} · 充能 {meter}",
  "battle.touch.chargingEx": "{name} · 充能 {meter} · 点按准备 EX",
  "battle.touch.cooling": "{name} · {seconds} 秒",

  "battle.dock.label": "对战选项",

  "battle.picker.last": "{name}，上一局用过",
  "battle.picker.rematch": "用 {name} 再战",
  "battle.picker.note": "选一个，再战马上开始。",

  "battle.prism.turn": "转动镜子",
  "battle.prism.turn.title": "让附近的镜子转 45°，攻击不会转动它",
  "battle.prism.away": "转头",
  "battle.prism.away.title": "强光期间按住，把视线从 Prismell 身上移开",

  "battle.twins.group": "选择瞄准双子中的哪一只",
  "battle.twins.target": "瞄准 {name}",
  "battle.twins.target.title": "瞄准 {name}。再点一次改回自动瞄准。",
  "battle.twins.defeated": "已击败",
  "battle.twins.down": "倒下",
  "battle.twins.revives": "{seconds}s 后复活",
  "battle.twins.exposed": "核心暴露",
  "battle.twins.health": "{name} 的生命",
  "battle.twins.stagger": "{name} 的硬直",

  "battle.dream.tide": "清醒踏板：喊出来",
  "battle.dream.lucid": "清醒提示",
  "battle.dream.revealed": "梦境已揭晓",
  "battle.dream.half": "你这一半",
  "battle.dream.yours": "你的梦境",
  "battle.dream.backwards": "从右往左读：{runes}",
  "battle.dream.backwards.title": "从右往左读",
  "battle.dream.hidden": "隐藏",
  "battle.dream.seconds": "剩余 {seconds} 秒",
  "battle.dream.call": "喊",
  "battle.dream.callGroup": "向队友喊出一个符文",
  "battle.dream.callRune": "喊出{rune}（{n}）",

  "battle.guide.ultReady": "大招就绪",
  "battle.guide.meter": "⅓ 能量条",
  "battle.guide.hp": "+{n}% 生命",
  "battle.guide.energy": "+{n} 能量",
  "battle.guide.lastMinute": "最后一分钟",
  "battle.guide.ranks": "新手 → 传奇",
  // Rite cards: the kind of change, beside the tier.
  "battle.rite.effect.transform": "新招式",
  "battle.rite.effect.status": "新效果",
  "battle.rite.effect.damage": "伤害",
  "battle.rite.effect.cooldown": "冷却",
  "battle.rite.effect.area": "范围",
  "battle.rite.effect.reach": "射程与速度",
  "battle.rite.effect.duration": "持续更久",
  "battle.rite.effect.count": "弹数增加",
  "battle.rite.effect.cast": "施法更快",
  "battle.rite.effect.heal": "治疗",
  "battle.rite.effect.knockback": "击退",
  "battle.rite.effect.combo": "连招加成",
  // A countdown in a sentence ("Next round in {seconds}").
  "battle.seconds.one": "{n} 秒",
  "battle.seconds.other": "{n} 秒",
  "battle.nameplate.you": "{name} · 你",
};
export default lines;
