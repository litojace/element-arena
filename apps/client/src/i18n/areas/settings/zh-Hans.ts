/** Simplified Chinese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { settings } from "./en";

const lines: Lines<typeof settings> = {
  "common.on": "开",
  "common.off": "关",
  "common.open": "打开",
  "common.add": "添加",

  "settings.title": "设置",
  "settings.tab.game": "游戏",
  "settings.tab.help": "帮助",
  "settings.tab.account": "账号",
  "settings.tab.about": "关于",

  "settings.sound": "声音",
  "settings.music": "音乐",
  "settings.effects": "音效",
  "settings.vibration": "振动",
  "settings.vibration.note": "打中的时候嗡嗡一下～",
  "settings.motion": "减弱动态效果",
  "settings.motion.note": "英雄、特效和菜单都更佛系。",

  "settings.display": "显示",
  "settings.graphics": "画质",
  "settings.graphics.auto": "自动",
  "settings.graphics.high": "高",
  "settings.graphics.low": "低",
  "settings.graphics.note.high":
    "满配广场：小动物、夜光和所有灯效全开，高分屏上清晰到爆。",
  "settings.graphics.note.low":
    "轻量版广场，30 帧，老手机也能跑：没有小动物和夜光。对战里的攻击、预警和技能一个不少，只是装饰火花少一点。",
  "settings.graphics.note.auto":
    "默认从高画质开始。广场卡了会自动切到低；对战只在掉帧时少放点装饰火花。",
  "settings.graphics.note.autoLow":
    "自动已为这台设备的广场选了{level}画质（{why}）。对战会自己调整。想再试试就选高。",
  "settings.graphics.why.gpu": "没有用上显卡",
  "settings.graphics.why.fps": "广场只跑到 {fps} 帧",
  "settings.graphics.why.slow": "运行有点卡",

  "settings.fullscreen": "全屏",
  "settings.fullscreen.note": "玩的时候藏起浏览器栏，清清爽爽。",
  "settings.fullscreen.homeNote": "把游戏添加到主屏幕，就能不带浏览器栏畅玩。",
  "settings.fullscreen.how": "怎么弄",
  "settings.fullscreen.unavailable": "这个浏览器不支持全屏哦。",
  "settings.install": "主屏幕",
  "settings.install.note": "添加游戏：像 App 一样全屏打开。",

  "settings.language": "语言",
  "settings.language.note": "游戏也能说你的语言啦。",

  "settings.appIcon": "应用图标",

  "settings.match": "本场对战",
  "settings.match.onlineNote": "打开这里时，在线对战还在继续哦。",
  "settings.practice": "单人练习",
  "settings.practice.note": "英雄、冷却、目标和你的数据。",
  "settings.practice.button": "工具",
  "settings.skills": "你的技能",
  "settings.skills.note": "每个技能干嘛的、冷却多久。",
  "settings.skills.button": "技能",

  "settings.howto": "玩法介绍",
  "settings.howto.note": "英雄、技能、模式和广场，一网打尽。",
  "settings.controls": "操作",
  "settings.controlsKeys": "操作与按键",
  "settings.controls.touchNote": "按钮想放哪就放哪，大小随你调。",
  "settings.controls.keysNote": "键盘、鼠标、手柄和触屏。",
  "settings.guide": "新手指引",
  "settings.guide.note": "新手的每一步都有奖励～",
  "settings.report": "反馈问题",
  "settings.report.note": "哪里不对劲就告诉我们，每条反馈都会认真看。",
  "settings.report.button": "反馈",

  "settings.profile.guestNote":
    "正在以游客身份游玩：玩家名片能把进度保存到邮箱。",
  "settings.profile.note": "你的名字、头像框、称号和账号都在玩家名片上。",
  "settings.profile.button": "玩家名片",
  "settings.logout": "退出登录",
  "settings.logout.guestNote": "游客的进度只存在这台设备上哦。",
  "settings.logout.note": "随时都能用邮箱重新登录。",

  "settings.server": "服务器",
  "settings.server.note": "游戏正在自动重连，稍等一下～",
  "settings.version": "版本",
  "settings.version.dev": "开发版",
  "settings.beta": "公测",
  "settings.beta.note": "游戏还在长大，内容可能会变。快来说说你的想法！",
  "settings.beta.button": "支持",
  "settings.instagram.note": "@tussletails：新闻、新英雄和高能片段。",
  "settings.credits": "制作名单",
  "settings.credits.note": "是谁、用什么做出了这款游戏。",
  "settings.privacy": "隐私政策",
  "settings.privacy.note": "游戏保存了什么，为什么保存。",

  "settings.leave.room": "离开房间",
  "settings.leave.raid": "退出团本",
  "settings.leave.raidTeam": "队友会继续战斗",
  "settings.leave.raidEnds": "本次挑战结束",
  "settings.leave.match": "退出对战",
  "settings.leave.matchCost": "算作认输",
  "settings.stopWatching": "停止观战",

  "skills.title": "{name}的技能",
  "skills.basic": "普通攻击 · 无冷却",
  "skills.ultimate": "大招 · 战斗中充能",
  "skills.slot": "技能 {n} · 冷却 {seconds} 秒",
  "settings.gpuOff.title": "这个浏览器没有用显卡",
  "settings.gpuOff":
    "{title}，游戏只能靠 CPU 来画，任何画质都可能卡。去浏览器的设置 → 系统，打开“硬件加速”，然后重启浏览器。如果已经开着，可能需要更新显卡驱动。",
};
export default lines;
