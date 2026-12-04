/** Simplified Chinese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { battle } from "./en";

const lines: Lines<typeof battle> = {
  "battle.float.gems.one": "+{n} 宝石已存入",
  "battle.float.gems.other": "+{n} 宝石已存入",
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
    "用“添加到主屏幕”就能独立窗口畅玩。这个浏览器不支持全屏。",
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
  "battle.prism.turn.title": "攻击附近的镜子，让它转 45°",
  "battle.prism.away": "移开视线",
  "battle.prism.away.title": "按住，在炫光期间把瞄准移开 Prismell",

  "battle.twins.group": "选择瞄准哪个双子",
  "battle.twins.target": "瞄准 {name}",
  "battle.twins.target.title": "瞄准 {name}。再点一次改回自动瞄准。",
  "battle.twins.defeated": "已击败",
  "battle.twins.down": "倒下",
  "battle.twins.revives": "{seconds}s 后复活",
  "battle.twins.exposed": "核心暴露",
  "battle.twins.health": "{name} 的生命",
  "battle.twins.stagger": "{name} 的失衡",

  "battle.dream.tide": "清醒踏板：喊出来",
  "battle.dream.lucid": "清醒提示",
  "battle.dream.revealed": "梦境已揭晓",
  "battle.dream.half": "你的一半",
  "battle.dream.yours": "你的梦境",
  "battle.dream.backwards": "从右往左读：{runes}",
  "battle.dream.backwards.title": "从右往左读",
  "battle.dream.hidden": "隐藏",
  "battle.dream.seconds": "剩余 {seconds} 秒",
  "battle.dream.call": "喊",
  "battle.dream.callGroup": "向队友喊出一个符文",
  "battle.dream.callRune": "喊出{rune}（{n}）",
  "battle.dream.rune.circle": "圆",
  "battle.dream.rune.star": "星",
  "battle.dream.rune.moon": "月",
  "battle.dream.rune.wave": "波",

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
  "battle.rite.effect.combo": "连携加成",
  // Want fullscreen? (fullscreen-help.ts); the labels are the browser's own.
  "battle.fullscreen.title": "想要全屏吗？",
  "battle.fullscreen.intro":
    "把 TussleTails 添加到主屏幕吧。之后它会像 App 一样打开，没有地址栏和浏览器按钮占地方，下次启动也更快。",
  "battle.fullscreen.oneTap": "你的浏览器一键就能搞定：",
  "battle.fullscreen.iphoneNote":
    "iPhone 上的浏览器只有在主屏幕 App 里才会隐藏工具栏，所以这是在 iPhone 上全屏的方法。",
  "battle.fullscreen.freeNote":
    "完全免费，无需额外设置。在线对战仍然需要联网。",
  "battle.fullscreen.already": "你已经是全屏啦",
  "battle.fullscreen.already.phone":
    "TussleTails 正从主屏幕运行，没有浏览器工具栏挡路。把手机横过来，体验最佳。",
  "battle.fullscreen.already.ipad":
    "TussleTails 正从主屏幕运行，没有浏览器工具栏挡路。把 iPad 横过来，体验最佳。",
  "battle.fullscreen.ipadNote":
    "顶部的时间和电量属于 iPadOS，主屏幕 App 里系统会一直显示它们，网页游戏无法隐藏。如果游戏在窗口中打开，用窗口按钮（左上角）把它变成全屏。",
  "battle.fullscreen.openIn": "用 {browser} 打开此页面。",
  "battle.fullscreen.apple.share":
    "点按 {share}（带箭头的方框；较新的 iOS 可能在 {more} 按钮里）。",
  "battle.fullscreen.apple.add": "选择 {add}，然后点 {confirm}。",
  "battle.fullscreen.openHome": "从主屏幕打开 {game}，把手机横过来。",
  "battle.fullscreen.android.menu": "点按顶部角落的 {menu} 菜单。",
  "battle.fullscreen.android.install": "选择 {install}（或 {add}）。",
  "battle.fullscreen.desktop.install":
    "在 Chrome 或 Edge 中，点击地址栏右端的 {install} 图标。",
  "battle.fullscreen.desktop.f11":
    "或按 {key}（Mac 上为 {macKey}）让浏览器全屏。",
  "battle.fullscreen.label.share": "共享",
  "battle.fullscreen.label.addHome": "添加到主屏幕",
  "battle.fullscreen.label.add": "添加",
  "battle.fullscreen.label.installApp": "安装应用",
  "battle.fullscreen.label.addHomeAndroid": "添加到主屏幕",
  "battle.fullscreen.label.install": "安装",
  "battle.fullscreen.button.install": "添加到主屏幕",
  "battle.fullscreen.button.now": "先全屏玩",
  // A countdown in a sentence ("Next round in {seconds}").
  "battle.seconds.one": "{n} 秒",
  "battle.seconds.other": "{n} 秒",
};
export default lines;
