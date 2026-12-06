/** Simplified Chinese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { misc } from "./en";

const lines: Lines<typeof misc> = {
  "misc.pwa.updateNow": "立即更新",
  "misc.pwa.later": "稍后",
  "misc.pwa.readyKicker": "更新已就绪",
  "misc.pwa.newVersion": "新版本",
  "misc.pwa.takeoverNote": "更新只要几秒钟。你的金币和进度都会保留哦。",
  "misc.pwa.updating": "正在更新到最新版竞技场…",
  "misc.pwa.accepted": "已接受更新 · 关闭菜单回到大厅或广场后生效。",
  "misc.pwa.asking": "新版本已就绪。更新只要几秒钟。",
  "misc.pwa.ready": "更新已就绪 · 关闭菜单回到大厅或广场后就能安装。",
  "misc.pwa.afterPractice": "练习后更新",
  "misc.pwa.afterMatch": "本局结束后更新",
  "misc.pwa.installOff": "暂时无法安装应用。在浏览器里照样能玩。",
  "misc.pwa.installed": "TussleTails 已安装。从主屏幕打开吧。",
  "misc.pwa.noProblem": "没问题。随时都可以把它添加到主屏幕。",
  "misc.pwa.blocked": "这个浏览器拦截了全屏。把游戏添加到主屏幕吧。",
  "misc.pwa.offline": "你已离线。实时对战需要联网，游戏会尝试重新连接。",

  "misc.fs.alreadyTitle": "你已经是全屏啦",
  "misc.fs.already.phone":
    "TussleTails 正从主屏幕运行，没有浏览器栏挡路。把手机横过来看效果最好。",
  "misc.fs.already.ipad":
    "TussleTails 正从主屏幕运行，没有浏览器栏挡路。把 iPad 横过来看效果最好。",
  "misc.fs.ipadNote":
    "顶部的时间和电量属于 iPadOS，主屏幕应用都会显示，网页游戏无法隐藏。如果游戏在窗口中打开，用窗口按钮（左上角）把它切成全屏。",
  "misc.fs.openIn": "用 {app} 打开这个页面。",
  "misc.fs.apple.share":
    "点 {share}（带箭头的方框；新版 iOS 可能在 {more} 按钮里）。",
  "misc.fs.apple.add": "选择 {add}，再点 {confirm}。",
  "misc.fs.openGame": "从主屏幕打开 {app}，把手机横过来。",
  "misc.fs.android.menu": "点右上角的 {menu} 菜单。",
  "misc.fs.android.install": "选择 {install}（或 {add}）。",
  "misc.fs.desktop.install":
    "在 Chrome 或 Edge 中，点地址栏右端的 {install} 图标。",
  "misc.fs.desktop.key": "或按 {key}（Mac 上是 {mac}）让浏览器全屏。",
  "misc.fs.ui.share": "共享",
  "misc.fs.ui.addHome": "添加到主屏幕",
  "misc.fs.ui.add": "添加",
  "misc.fs.ui.installApp": "安装应用",
  "misc.fs.ui.addHomeAndroid": "添加到主屏幕",
  "misc.fs.ui.install": "安装",
  "misc.fs.addButton": "添加到主屏幕",
  "misc.fs.nowButton": "先全屏玩",
  "misc.fs.title": "想要全屏吗？",
  "misc.fs.intro":
    "把 TussleTails 添加到主屏幕。它会像应用一样打开，没有地址栏和浏览器按钮占地方，下次启动也更快。",
  "misc.fs.oneTap": "你的浏览器一下就能搞定：",
  "misc.fs.iphoneNote":
    "iPhone 浏览器只会为主屏幕应用隐藏工具栏，所以这是在 iPhone 上全屏的办法。",
  "misc.fs.free": "免费，也不用额外设置。在线对战仍需要联网。",

  "misc.connect.slow": "游戏服务器连接有点慢。请再试一次。",

  "misc.drop.hidden": "游戏在后台时断开了连接。正在重连…",
  "misc.drop.offline": "你的设备断网了。正在重连…",
  "misc.drop.timeout": "连接没有响应。正在重连…",
  "misc.drop.dropped": "网络连接断了。正在重连…",
  "misc.renderer.restoring": "正在恢复竞技场画面…",
  "misc.renderer.reload": "重新加载并连接",

  "misc.invite.room": "房间邀请",
  "misc.invite.partyTitle": "队伍邀请",
  "misc.invite.waiting": "{n} 个待处理",
  "misc.invite.play": "{name} 邀请你一起玩",
  "misc.invite.party": "{name} 邀请你加入TA的队伍",
  "misc.invite.partyOf": "{name} 邀请你加入 {leader} 的队伍",
  "misc.invite.partyNote": "先在大厅站一起，再开玩",
  "misc.invite.joinParty": "加入队伍",
  "misc.invite.joinRoom": "加入房间",
  "misc.invite.joining": "正在加入…",
  "misc.invite.leaveFirst": "加入前先离开当前房间。",
  "misc.invite.partyGone": "那个队伍满了或已关闭。",
  "misc.invite.roomGone": "房间无法加入。可能已满或已开始。",
  "misc.invite.joinFailed": "加入失败。检查网络后再试吧。",
  "misc.invite.readyTitle": "准备确认",
  "misc.invite.seconds": "{n} 秒",
  "misc.invite.readyAsk": "{name} 问你准备好开玩了吗",
  "misc.invite.readyNote": "时间到之前回答哦",
  "misc.invite.notReady": "没准备好",
  "misc.invite.ready": "准备好了",
  "misc.invite.askTitle": "入队申请",
  "misc.invite.ask": "{name} 想加入你的队伍",
  "misc.invite.askNote": "TA会和你一起站在大厅",
  "misc.invite.accepting": "正在接受…",

  "misc.rank.unrankedLabel": "你的段位：未定级",
  "misc.rank.placing": "定级 {n}/{of}",
  "misc.rank.placingLabel": "定级赛：已打 {n}/{of} 场",
  "misc.rank.label": "你的段位：{rank}",
  "misc.rank.labelShield": "你的段位：{rank}。护盾就绪",
  "misc.rank.shieldHeld": "护盾挡住了：你仍在 {tier}。",
  "misc.rank.placed": "定级完成：{rank}。{tier} 称号永久归你。",
  "misc.rank.newTier": "新段位：{tier}！称号和一个护盾归你啦。",
  "misc.rank.newTierCoins":
    "新段位：{tier}！称号、{coins} 金币和一个护盾归你啦。",
  "misc.rank.up": "升段啦！你现在是 {rank}。",

  "misc.share.lastStanding": "最后的幸存者！",
  "misc.share.victory": "胜利 {mine}–{best}",
  "misc.share.foughtHard": "拼尽全力 {mine}–{best}",
  "misc.share.won":
    "我刚在 TussleTails 里以 {mine}–{best} 赢了 {versus}。你觉得你能赢我吗？",
  "misc.share.wonWith":
    "我刚在 TussleTails 里用 {fighter} 以 {mine}–{best} 赢了 {versus}。你觉得你能赢我吗？",
  "misc.share.lost":
    "在 TussleTails 里和 {versus} 打得好接近（{mine}–{best}）。来跟我再战！",
  "misc.share.you": "你",
  "misc.share.stats": "{dmg} 伤害 · {kos} 击倒",
  "misc.share.statsRounds": "{rounds} 回合 · {dmg} 伤害 · {kos} 击倒",
  "misc.share.mvp": "{stats} · MVP",
  "misc.share.playFree": "免费玩 · {site}",
  "misc.share.scan": "扫码来玩",
  "misc.share.scanTop": "扫码",
  "misc.share.scanBottom": "来玩",
  "misc.share.label": "你的对局结果图片",
  "misc.share.close": "关闭",
  "misc.share.save": "保存图片",
  "misc.share.share": "分享",
  "misc.share.failedSave": "这里打不开分享。点保存图片留下这张图吧。",
  "misc.share.failedHold": "这里打不开分享。长按图片保存吧。",
  "misc.share.saved": "已保存到下载。",
  "misc.share.holdPhotos": "长按图片，再选 {photos}。",
  "misc.share.ui.photos": "存储到照片",
  "misc.share.holdDownload": "或长按图片下载。",

  "misc.app.outTitle": "新版本来啦",
  "misc.app.outText":
    "TussleTails {version} 已上架 App Store，带来最新的斗士、技能和修复。你的金币和进度都会保留。",
  "misc.app.update": "更新",
  "misc.app.comingTitle": "更新在路上",
  "misc.app.comingText":
    "游戏有了这个版本的应用还不认识的新技能。你可以继续玩，但对战中看不到它们。新版应用很快就来。",
  "misc.beta.kicker": "iPhone 测试版",
  "misc.beta.title": "当应用来玩",
  "misc.beta.text":
    "iPhone 版 TussleTails 正在 TestFlight（Apple 用来测试新应用的 App）上公测，名额 {places} 个。同一账号，同一进度：从 App Store 安装 TestFlight，然后加入。",
  "misc.beta.join": "加入测试",
  "misc.beta.notNow": "以后再说",
  "misc.android.kicker": "Android 测试",
  "misc.android.title": "抢先玩 Android 版",
  "misc.android.text":
    "Android 版 TussleTails 快好啦！正式上架前，Google Play 要求测试玩家留在测试里满 14 天。用你的 Google 账号加入测试名单，测试开启时你会收到安装链接。",
  "misc.android.join": "加入测试",

  "misc.appIcon.failed": "应用图标没换成：{reason}。",
  "misc.appIcon.tryAgain": "再试一次",

  "misc.xp.aria": "获得的经验",
  "misc.xp.run": "本次 {n}",
  "misc.xp.firstWin": "首胜奖励 {n}",
  "misc.xp.missions": "每日任务 {n}",
  "misc.xp.spark": "每日火花奖励 {n}",
  "misc.xp.levelUp": "升级 · {before} → {after}",

  "misc.news.event": "活动",
  "misc.news.warning": "注意",
  "misc.news.info": "公告",
  "misc.news.ok": "好的",

  "misc.price.was": "原价",
  "misc.price.coins": "金币",
  "misc.price.shards": "虚空碎片",

  "misc.moved.room": "游戏已更新到新版本：请重新打开或加入房间。",
  "misc.records.failed": "这局没能存进你的战绩。",
  "misc.credits.title": "制作名单",
  "misc.credits.tagline": "来自 Elemental Plaza 的实时生物对决。",
  "misc.credits.world": "生物与世界",
  "misc.credits.worldText":
    "{n} 只原创生物，每只都是带关节和阴影的矢量骨架，有正面、背面和侧面视角，还有广场和斗技场。",
  "misc.credits.music": "音乐",
  "misc.credits.musicText":
    "原创音乐，使用 {vcsl} 和 {vsco} 的乐器录音演奏（CC0 公有领域）。",
  "misc.credits.built": "使用技术",

  "misc.photo.pick": "选一张照片（图片文件）。",
  "misc.photo.big": "这张照片超过 10 MB。换一张小点的吧。",
  "misc.photo.open": "这张照片打不开。换一张试试。",
  "misc.photo.small": "这张照片缩不到够小。换一张试试。",
};
export default lines;
