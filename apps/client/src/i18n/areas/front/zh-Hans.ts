/** Simplified Chinese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { front } from "./en";

const lines: Lines<typeof front> = {
  "front.kicker": "实时萌兽对战",
  "front.tap": "轻触开始",
  "front.click": "点击开始",
  "front.connecting": "连接中…",
  "front.tapHint": "轻触屏幕任意位置",
  "front.clickHint": "点击任意位置，或按 Enter",
  "front.who": "{name}，{level} 级，通过{how}登录。切换账号",
  "front.whoNew": "{name}，通过{how}登录。切换账号",
  "front.how.email": "邮箱",
  "front.how.guest": "游客通行证",
  "front.switch": "切换账号",
  "front.version": "版本 {build}",
  "front.online": "服务器在线",
  "front.reaching": "正在连接服务器…",
  "front.quick.support": "客服",
  "front.quick.repair": "修复",
  "front.replaced.title": "账号正在别的设备上玩",
  "front.replaced.text":
    "这个账号刚在另一台设备或标签页打开。同一时间只能有一个游戏会话。",
  "front.replaced.note": "在这里继续，另一台设备上的游戏会暂停。",
  "front.replaced.here": "在这台设备上玩",
  "front.otherAccount": "换个账号",
  "front.checking": "正在检查账号…",
  "front.connectingPlaza": "正在连接 Elemental Plaza…",
  "front.error": "没能加载你的资料。检查一下网络再试试。",
  "front.retry": "再试一次",
  "front.unavailable": "暂时无法登录，请稍后再试。",
  "front.invite": "你被邀请进入房间 {room}。登录或注册账号就能加入。",
  "front.lead": "十八位元素英雄。一座热闹的广场。你的下一个对手已经在这儿了。",
  "front.guest.kicker": "游客通行证",
  "front.guest.title": "你正在以游客身份游玩",
  "front.guest.ok.title": "全都能玩",
  "front.guest.ok.text": "对战、团本、好友、商店：马上全都能玩。",
  "front.guest.danger.title": "只存在这台设备上",
  "front.guest.danger.text":
    "退出登录、删除应用或它的数据，或者换设备，就永远没了。谁也找不回来，我们也不行。",
  "front.guest.keep.title": "绑定邮箱就能留住",
  "front.guest.keep.text":
    "随时在玩家名片里添加邮箱。你的战绩、对战、金币、称号和好友都会跟着你。",
  "front.guest.gotIt": "知道了",
  "front.guest.save": "保存账号",
  "front.link.resetExpired":
    "这个重置密码链接已过期或已被使用。点“忘记密码？”获取新链接。",
  "front.link.resetFailed":
    "这个重置密码链接没生效。点“忘记密码？”获取新链接。",
  "front.link.signIn": "登录没完成，请再试一次。",
  "front.link.emailExpired":
    "这个邮件链接已过期或已被使用。如果你已经验证过邮箱，直接登录就好。",
  "front.link.emailFailed": "这个邮件链接没生效，请再试一次。",
};
export default lines;
