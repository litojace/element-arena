/** Simplified Chinese: every line of en.ts, in the same order. */
import type { Lines } from "../../define";
import type { party } from "./en";

const lines: Lines<typeof party> = {
  "party.note.paid": "今天和好友的第一场胜利！",
  "party.note.already":
    "又和好友赢了一场！今天的 {n} 金币已经到手，明天还有哦。",
  "party.note.guest":
    "你正在用游客身份玩。保存账号后，每天和好友的第一场胜利可得 {n} 金币。",
  "party.note.no-friend": "互相加为好友，下次就能拿 {n} 金币。",
  "party.note.sat-out":
    "这次你没怎么出手。下次打打首领或复活队友，就能拿 {n} 金币。",
  "party.note.friend-guest":
    "你的好友正在用游客身份玩。等 TA 保存账号后，一起获胜可得 {n} 金币。",
  "party.note.friend-sat-out":
    "你的好友这次没怎么出手。下次并肩作战，就能拿 {n} 金币。",

  "party.card.label": "和好友一起获胜",
  "party.card.kicker": "和好友一起",
  "party.card.today": "今天和好友的首胜",
  "party.card.how": "一起通关团本或 Spire 的一层。",
  "party.card.done": "今天已经和好友赢过啦！",
  "party.card.tomorrow": "明天还有 {n} 金币。",
  "party.card.play": "团本",
  "party.card.rewards": "查看和好友获胜的全部奖励",
  "party.card.next": "下一个：{reward}",
  "party.card.all": "全部奖励都到手啦！",
  "party.card.earned": "已获得",
  "party.card.rule": "互为好友，而且两人都出了力才算。",

  "party.goal.days.one": "和好友赢一场",
  "party.goal.days.other": "在 {n} 个不同的日子和好友获胜",
  "party.goal.friends": "同时和 {n} 位好友一起获胜",
  "party.goal.floor": "和好友通关 Spire 第 {n} 层",
  "party.goal.bosses": "和好友击败全部 {n} 个团本首领",
};
export default lines;
