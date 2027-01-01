/**
 * Every way a match can end, as the server sends it to the harness's real
 * client: which room, what its last snapshot says, and what the account's
 * records, coins and XP answer. The pictures (today.spec.ts) and
 * tests/visual/results-stage.spec.ts play from this one list.
 */
import { expect, type Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  skipTour,
} from "../../tests/visual/helpers";
import { ISLAND, setInsets, type Insets } from "../../tests/visual/ui-measure";
import type { ArenaId, CharacterId } from "../../packages/shared/src/index";
import type { ChampionLook } from "../../packages/shared/src/shop";
import { FOUR_PRIZES } from "../../tests/visual/story-four-prizes";
import { STORY_FRAME } from "../../packages/shared/src/journey";
import {
  chestRef,
  payoutOf,
  stageRef,
  type StoryPayout,
} from "../../packages/shared/src/story/rewards";
import { storyStage } from "../../packages/shared/src/story/catalog";
import {
  FRIENDSHIP_REWARDS,
  FRIEND_LEVELS,
  friendRef,
} from "../../packages/shared/src/story/friendship";
import { FINALE_T5 } from "../../packages/shared/src/story/chapters/finale";
import { C1_LINES } from "../../packages/shared/src/story/lines/c1";
import type { StoryResultMessage } from "../../packages/shared/src/story/result";
import {
  PARTY_WIN,
  type PartyWinOutcome,
} from "../../packages/shared/src/party-wins";

const AT = "2026-12-25T20:00:00Z";
const REF = "results-2-0";
/** What the account held before, and what the end paid it in coins. */
export interface Pay {
  xpBefore: number;
  coins: number;
  /** The season's XP with it; no tier is reached without. */
  seasonXp?: number;
}
/** One row of the account's XP, as the server lists it. */
interface XpRow {
  ref: string;
  amount: number;
  source: string;
  at: string;
}
/** A match's 250 XP: its own, a mission's and the Spark on both. */
const matchXp = (ref: string): XpRow[] => [
  { ref, amount: 75, source: "match", at: AT },
  { ref: "2026-12-25:1", amount: 50, source: "mission", at: AT },
  { ref: `match:${ref}`, amount: 75, source: "spark", at: AT },
  { ref: "mission:2026-12-25:1", amount: 50, source: "spark", at: AT },
];
/** A story stage's: what its first clear pays, the day's Spark used up. */
const storyXp = (paid: readonly StoryPayout[]): XpRow[] =>
  paid
    .filter((p) => p.xp)
    .map(({ ref, xp }) => ({ ref, amount: xp, source: "story", at: AT }));
/** The XP this end pays. */
const xpRows = ({ room, story }: End): XpRow[] =>
  story
    ? storyXp(story.recorded?.paid ?? [])
    : matchXp(`${room.kind === "raid" ? "raid" : "match"}:${REF}`);
const journey = (recent: XpRow[], pay: Pay) => ({
  xp: pay.xpBefore + recent.reduce((n, row) => n + row.amount, 0),
  recent,
  season: {
    id: "2026-12",
    xp: pay.seasonXp ?? 1900,
    week: "2026-W52",
    goals: {},
    completed: [],
    tiers: 30,
    tierXp: 800,
    itemTiers: [5, 12, 20, 30],
  },
  spark: { day: "2026-12-25", used: 125, limit: 500 },
  unlocked: [],
});

export interface End {
  name: string;
  /** What it is, for the inventory. */
  what: string;
  room:
    | { kind: "pvp"; mode: "duel" | "teams" | "ffa" }
    | { kind: "raid"; boss: string }
    | { kind: "spire"; floor: number; seats?: number }
    | { kind: "story"; stage: string; mode: "ffa" | "duel" | "teams" }
    /** A story chapter's Keeper stage: the server's own raid room. */
    | { kind: "keeper"; stage: string };
  /** Run on the harness's snapshot `s` before the fight: who else is in it. */
  seats?: string;
  /** Run on the harness's snapshot `s`, as the match ends. */
  end: string;
  /** More than any stage gives today: on a phone its rewards scroll. */
  overfull?: boolean;
  pay?: Pay;
  /** The match report's rating, for a rated match. */
  rating?: object;
  /** The server's `story-result`. */
  story?: StoryResultMessage;
  /** Seen by somebody watching, not playing. */
  watched?: boolean;
  /** Stop before the server has saved it. */
  unsaved?: boolean;
  /** Played by a guest account. */
  guest?: boolean;
}

const STATS =
  "const stats = [[1480, 975, 3, 4], [830, 1210, 1, 1], [1264, 660, 4, 5], [690, 1399, 0, 0]]; s.players.forEach((p, i) => Object.assign(p.stats, { dealt: stats[i][0], received: stats[i][1], kos: stats[i][2], combos: stats[i][3] }));";
const duel = (won: boolean, more = "") =>
  `${STATS} s.phase = "finished"; s.winner = "${won ? "me" : "p2"}"; s.scores = { me: ${won ? 3 : 1}, p2: ${won ? 1 : 3} }; ${more}`;
const teams = (won: boolean) =>
  `${STATS} s.players.forEach((p, i) => (p.team = i % 2)); s.phase = "finished"; s.winner = "${won ? "me" : "p2"}"; s.winnerTeam = ${won ? 0 : 1}; s.teamScores = ${won ? "[3, 2]" : "[1, 3]"};`;
const ffa = (scores: number[]) =>
  `${STATS} const wins = ${JSON.stringify(scores)}; s.players.forEach((p, i) => (s.scores[p.id] = wins[i])); s.phase = "finished"; s.winner = s.players[wins.indexOf(Math.max(...wins))].id;`;
const raidPlay = `s.raid.contributions = { me: { ...(s.raid.contributions?.me ?? {}), damage: 4210, revives: 1, pillars: 2 }, p2: { ...(s.raid.contributions?.p2 ?? {}), damage: 3805, revives: 0, pillars: 1 } };`;
const raid = (won: boolean) =>
  `${raidPlay} s.phase = "finished"; s.winnerTeam = ${won ? 0 : 1}; s.raid.result = "${won ? "victory" : "defeat"}"; s.raid.resultId = "${REF}"; s.raid.rewardStatus = "saved"; s.raid.elapsed = 104; s.raid.revives = 1; s.raid.downs = 2;`;

/** You are the room's only fighter. */
const ALONE = `s.players = s.players.filter((p) => p.id === "me");`;

/** What the win paid with a friend, or why it paid nothing. */
const withFriend = (outcome: PartyWinOutcome) =>
  `s.raid.partyWin = { me: { outcome: "${outcome}", coins: ${outcome === "paid" ? PARTY_WIN.coins : 0}, titles: [], items: [] } };`;

const win = (
  before: number,
  after: number,
  next: object,
  rank = "Flare III",
) => ({
  rating: after,
  before,
  matches: 21,
  rank,
  previousRank: "Flare III",
  next,
});
/** What a stage's first clear pays. */
const firstPay = (stageId: string) =>
  payoutOf(stageRef(stageId), storyStage(stageId)!.stage.firstClear);
const T2_PAY = firstPay("c1-t2");
const KEEPER_PAY = firstPay("c1-t8");
const FINALE_PAY = payoutOf(stageRef(FINALE_T5.id), FINALE_T5.firstClear);
/** Both of chapter 1's leads, from no heart to three: the most at once. */
const FRIEND_PAYS = (["wombolder", "terradon"] as const).flatMap((lead) =>
  FRIEND_LEVELS.map((level) =>
    payoutOf(friendRef(lead, level), FRIENDSHIP_REWARDS[level]),
  ),
);
const FULLEST_PAY = payoutOf(stageRef("c1-t2"), FOUR_PRIZES);
const CHEST_PAY = payoutOf(chestRef("c1", 6), {
  coins: 60,
  items: [{ id: STORY_FRAME.id, since: 1 }],
});
const told = (
  won: boolean,
  stars: number,
  added: number,
  paid: StoryPayout[],
): StoryResultMessage => ({
  stageId: "c1-t2",
  encore: false,
  status: won ? "saved" : "lost",
  stars,
  seconds: 83,
  recorded: won ? { stars, added, encore: false, paid } : undefined,
});
/** A Keeper's stage won, on the Keeper's own last line. */
const KEEPER_WON = `s.phase = "finished"; s.raid.result = "victory"; s.raid.elapsed = 104; s.raid.message = ${JSON.stringify(C1_LINES.sitsDown)};`;
/** The database didn't answer. */
const UNSAVED = { status: "unavailable", recorded: undefined } as const;
const CLIMB: Pay = { xpBefore: 5200, coins: 0 };

/** Floor 4 beaten by a climber whom the gate lets no higher. */
const GATE = `s.raid.result = "victory"; Object.assign(s.raid.spire, { best: 4, ceiling: 4, saves: [{ floor: 4, status: "saved" }] });`;

export const ENDS: End[] = [
  {
    name: "duel-win",
    what: "1v1, thắng (có hạng)",
    room: { kind: "pvp", mode: "duel" },
    end: duel(true),
    pay: { xpBefore: 5200, coins: 45 },
    rating: win(1112, 1126, { name: "Flare II", at: 1140 }),
  },
  {
    name: "duel-loss",
    what: "1v1, thua (có hạng)",
    room: { kind: "pvp", mode: "duel" },
    end: duel(false),
    pay: { xpBefore: 5200, coins: 10 },
    rating: win(1126, 1114, { name: "Flare II", at: 1140 }),
  },
  {
    name: "duel-level-up",
    what: "1v1, thắng và lên cấp",
    room: { kind: "pvp", mode: "duel" },
    end: duel(true),
    pay: { xpBefore: 4060, coins: 95 },
    rating: win(1112, 1126, { name: "Flare II", at: 1140 }),
  },
  {
    name: "duel-busy",
    what: "1v1, thắng, lên cấp và thăng hạng",
    room: { kind: "pvp", mode: "duel" },
    end: duel(true),
    pay: { xpBefore: 4060, coins: 95 },
    rating: win(1132, 1146, { name: "Flare I", at: 1175 }, "Flare II"),
  },
  {
    name: "duel-saving",
    what: "1v1, thắng, chưa lưu xong",
    room: { kind: "pvp", mode: "duel" },
    end: duel(true, `s.activityStatus = "saving";`),
    unsaved: true,
  },
  {
    name: "duel-left",
    what: "1v1, đối thủ thoát",
    room: { kind: "pvp", mode: "duel" },
    end: duel(true, `s.players[1].connected = false; s.players[1].out = true;`),
    pay: { xpBefore: 5200, coins: 45 },
  },
  {
    name: "bot-win",
    what: "Đánh với bot, thắng",
    room: { kind: "pvp", mode: "duel" },
    end: duel(true, `s.vsBot = "normal";`),
    pay: { xpBefore: 5200, coins: 0 },
  },
  {
    name: "bot-loss-streak",
    what: "Đánh với bot, thua ba trận liền",
    room: { kind: "pvp", mode: "duel" },
    end: duel(
      false,
      `s.vsBot = "hard"; localStorage.setItem("arena-bot-losses", JSON.stringify({ streak: 2 }));`,
    ),
    pay: { xpBefore: 5200, coins: 0 },
  },
  {
    name: "bot-loss-idle",
    what: "Đánh với bot, đứng yên cả trận, thua ba trận liền: không có XP",
    room: { kind: "pvp", mode: "duel" },
    end: `s.players.forEach((p, i) => Object.assign(p.stats, { dealt: i ? 1800 : 0, received: i ? 0 : 1800, kos: i ? 3 : 0, combos: 0 })); s.phase = "finished"; s.winner = "p2"; s.scores = { me: 0, p2: 3 }; s.vsBot = "hard"; s.activityEligible = []; localStorage.setItem("arena-bot-losses", JSON.stringify({ streak: 2 }));`,
    unsaved: true,
  },
  {
    name: "teams-win",
    what: "2v2, thắng",
    room: { kind: "pvp", mode: "teams" },
    end: teams(true),
    pay: { xpBefore: 5200, coins: 40 },
  },
  {
    name: "teams-loss",
    what: "2v2, thua",
    room: { kind: "pvp", mode: "teams" },
    end: teams(false),
    pay: { xpBefore: 5200, coins: 10 },
  },
  {
    name: "ffa-first",
    what: "Free-for-all, hạng nhất",
    room: { kind: "pvp", mode: "ffa" },
    end: ffa([3, 1, 2, 0]),
    pay: { xpBefore: 5200, coins: 40 },
  },
  {
    name: "ffa-third",
    what: "Free-for-all, hạng ba",
    room: { kind: "pvp", mode: "ffa" },
    end: ffa([1, 2, 3, 0]),
    pay: { xpBefore: 5200, coins: 14 },
  },
  {
    name: "roulette-second",
    what: "Roulette, hạng nhì",
    room: { kind: "pvp", mode: "ffa" },
    end: `s.mutators = ["random"]; ${ffa([2, 1, 3, 0])}`,
    pay: { xpBefore: 5200, coins: 20 },
  },
  {
    name: "arcade-win",
    what: "Đấu tuần (arcade), thắng",
    room: { kind: "pvp", mode: "duel" },
    end: duel(
      true,
      `s.arena = "conductor-ring"; s.arcade = { id: "crown-chase", week: "2026-12-21" };`,
    ),
    pay: { xpBefore: 5200, coins: 20 },
  },
  {
    name: "duel-placement",
    what: "1v1, thắng, còn hai trận định hạng",
    room: { kind: "pvp", mode: "duel" },
    end: duel(true),
    pay: { xpBefore: 5200, coins: 45 },
    rating: {
      rating: 1012,
      before: 992,
      matches: 3,
      rank: "Unranked",
      previousRank: "Unranked",
      placementLeft: 2,
      next: { name: "Spark II", at: 1035 },
    },
  },
  {
    name: "guest-win",
    what: "Khách chơi thử, thắng bot",
    room: { kind: "pvp", mode: "duel" },
    end: duel(true, `s.vsBot = "easy";`),
    pay: { xpBefore: 5200, coins: 0 },
    guest: true,
  },
  {
    name: "raid-clear",
    what: "Raid, hạ boss",
    room: { kind: "raid", boss: "grumblecrag" },
    end: `${raid(true)} ${withFriend("paid")}`,
    pay: CLIMB,
  },
  {
    name: "raid-guest-friend",
    what: "Raid, hạ boss, bạn cùng đội là khách",
    room: { kind: "raid", boss: "grumblecrag" },
    end: `${raid(true)} ${withFriend("friend-guest")}`,
    pay: CLIMB,
  },
  {
    name: "raid-solo",
    what: "Raid, một mình, hạ boss",
    room: { kind: "raid", boss: "grumblecrag" },
    end: `${ALONE} ${raid(true)} delete s.raid.contributions.p2;`,
    pay: CLIMB,
  },
  {
    name: "raid-brief",
    what: "Raid, một mình, thua sau 14 giây, không có XP: ít đồ nhất",
    room: { kind: "raid", boss: "grumblecrag" },
    end: `${ALONE} ${raid(false)} delete s.raid.contributions.p2; Object.assign(s.raid.contributions.me, { damage: 120, revives: 0, pillars: 0 }); Object.assign(s.raid, { elapsed: 14, revives: 0, downs: 1 }); s.activityStatus = "saved"; s.activityEligible = [];`,
    unsaved: true,
  },
  {
    name: "raid-four",
    what: "Raid, bốn người, hạ boss",
    room: { kind: "raid", boss: "grumblecrag" },
    seats: `const kai = s.players.find((p) => p.id === "p2"); s.players.push({ ...kai, id: "p3", name: "Rae", character: "tidefin" }, { ...kai, id: "p4", name: "Mina", character: "coilemur" });`,
    end: `${raid(true)} Object.assign(s.raid.contributions, { p3: { damage: 2960, revives: 0, pillars: 1 }, p4: { damage: 2540, revives: 0, pillars: 0 } }); ${withFriend("paid")}`,
    // …and a level: everything a raid can pay at once.
    pay: { xpBefore: 4060, coins: 0 },
  },
  {
    name: "raid-wipe",
    what: "Raid, thua boss",
    room: { kind: "raid", boss: "grumblecrag" },
    end: raid(false),
    pay: CLIMB,
  },
  {
    name: "spire-fall",
    what: "Spire, gục ở tầng 4",
    room: { kind: "spire", floor: 4 },
    end: "",
  },
  {
    name: "spire-gate",
    what: "Spire, qua tầng 4, chưa hạ Cragmuff: dừng ở cổng",
    room: { kind: "spire", floor: 4 },
    end: GATE,
  },
  {
    name: "spire-gate-two",
    what: "Spire, hai người dừng ở cổng tầng 4",
    room: { kind: "spire", floor: 4, seats: 2 },
    end: GATE,
  },
  {
    name: "spire-zone",
    what: "Spire, chiếm vùng 1 (tầng 10)",
    room: { kind: "spire", floor: 10 },
    end: "",
  },
  {
    name: "spire-zone-two",
    what: "Spire, chiếm vùng 1 cùng một người chưa kết bạn",
    room: { kind: "spire", floor: 10, seats: 2 },
    end: withFriend("no-friend"),
  },
  {
    name: "story-win",
    what: "Story, qua màn, thưởng lần đầu",
    room: { kind: "story", stage: "c1-t2", mode: "ffa" },
    end: `s.phase = "finished"; s.winner = "me";`,
    story: told(true, 0b011, 0b011, [T2_PAY]),
  },
  {
    name: "story-level-up",
    what: "Story, một sao, thưởng lần đầu và lên cấp",
    room: { kind: "story", stage: "c1-t2", mode: "ffa" },
    end: `s.phase = "finished"; s.winner = "me";`,
    story: told(true, 0b001, 0b001, [T2_PAY]),
    pay: { xpBefore: 4060, coins: 0 },
  },
  {
    name: "story-new-star",
    what: "Story, đánh lại, thêm một sao",
    room: { kind: "story", stage: "c1-t2", mode: "ffa" },
    end: `s.phase = "finished"; s.winner = "me";`,
    story: told(true, 0b111, 0b100, []),
  },
  {
    name: "story-unsaved",
    what: "Story, qua màn, không lưu được sao",
    room: { kind: "story", stage: "c1-t2", mode: "ffa" },
    end: `s.phase = "finished"; s.winner = "me";`,
    story: { ...told(true, 0b011, 0, []), ...UNSAVED },
  },
  {
    name: "story-partner",
    what: "Story, qua màn cùng bạn đồng hành",
    room: { kind: "story", stage: "c1-t4", mode: "teams" },
    end: `const terra = s.players[2]; terra.character = "terradon"; ${teams(true)}`,
    story: {
      ...told(true, 0b011, 0b011, [firstPay("c1-t4")]),
      stageId: "c1-t4",
    },
  },
  {
    name: "story-waves",
    what: "Story, qua màn nhiều đợt trên sân tháp",
    room: { kind: "spire", floor: 4 },
    end: `s.story = { stageId: "c1-t3", encore: false }; s.raid.result = "victory";`,
    story: {
      ...told(true, 0b111, 0b111, [firstPay("c1-t3")]),
      stageId: "c1-t3",
    },
  },
  {
    name: "story-loss",
    what: "Story, chưa qua màn",
    room: { kind: "story", stage: "c1-t2", mode: "ffa" },
    end: `s.phase = "finished"; s.winner = "p2";`,
    story: told(false, 0, 0, []),
  },
  {
    name: "keeper-win",
    what: "Story, qua màn Keeper chương 1",
    room: { kind: "keeper", stage: "c1-t8" },
    end: KEEPER_WON,
    story: { ...told(true, 0b111, 0b111, [KEEPER_PAY]), stageId: "c1-t8" },
  },
  {
    name: "keeper-friends",
    what: "Story, qua màn Keeper, hai bạn đồng hành lên đủ ba tim",
    room: { kind: "keeper", stage: "c1-t8" },
    end: KEEPER_WON,
    story: {
      ...told(true, 0b011, 0b011, [KEEPER_PAY, ...FRIEND_PAYS]),
      stageId: "c1-t8",
    },
  },
  {
    name: "story-finale",
    what: "Story, màn cuối: danh hiệu, ba món đồ và nốt nhạc",
    room: { kind: "story", stage: FINALE_T5.id, mode: "ffa" },
    end: `s.phase = "finished"; s.winner = "me";`,
    story: {
      ...told(true, 0b111, 0b111, [FINALE_PAY]),
      stageId: FINALE_T5.id,
    },
  },
  {
    name: "keeper-again",
    what: "Story, qua lại màn Keeper, đủ sao từ trước",
    room: { kind: "keeper", stage: "c1-t8" },
    end: KEEPER_WON,
    story: { ...told(true, 0b111, 0, []), stageId: "c1-t8" },
  },
  {
    name: "keeper-chest",
    what: "Story, Keeper chương 1 và một rương",
    room: { kind: "keeper", stage: "c1-t8" },
    end: KEEPER_WON,
    story: {
      ...told(true, 0b111, 0b111, [KEEPER_PAY, CHEST_PAY]),
      stageId: "c1-t8",
    },
  },
  {
    name: "story-chest",
    what: "Story, thưởng nhiều nhất: danh hiệu, ba món đồ và một rương",
    room: { kind: "story", stage: "c1-t2", mode: "ffa" },
    end: `s.phase = "finished"; s.winner = "me";`,
    story: told(true, 0b111, 0b111, [FULLEST_PAY, CHEST_PAY]),
    overfull: true,
  },
  {
    name: "watch-duel",
    what: "Người xem, 1v1",
    room: { kind: "pvp", mode: "duel" },
    end: `${duel(true)} s.winner = "m1"; s.scores = { m1: 3, p2: 1 };`,
    watched: true,
    unsaved: true,
  },
  {
    name: "watch-raid",
    what: "Người xem, raid",
    room: { kind: "raid", boss: "grumblecrag" },
    end: `${raid(true)} s.raid.contributions = { m1: s.raid.contributions.me, p2: s.raid.contributions.p2 };`,
    watched: true,
    unsaved: true,
  },
];

export const SIZE = { width: 852, height: 393 };
/** The phone it is seen on: its safe areas and its language. */
export interface Look {
  inset: Insets;
  lang: "en" | "vi" | "es" | "zh-Hans" | "ja" | "ko";
  /** The victory scene you own (skins/signature.ts), played on a win. */
  victory?: string;
  /** The skins you wear, by champion. */
  skins?: Partial<Record<CharacterId, ChampionLook>>;
  /** The match's court, when not the harness's own. */
  court?: ArenaId;
  /** Waited for once everyone is seated, before the match ends. */
  beforeEnd?: (page: Page) => Promise<void>;
}
/** An iPhone with the Dynamic Island, SIZE wide. */
export const PHONE: Look = { inset: ISLAND, lang: "en" };
/** A small phone (667×375) has no notch. */
export const SMALL = { width: 667, height: 375 };
export const NO_INSET: Insets = { left: 0, right: 0, bottom: 0, top: 0 };

/** The account before the match, and what it holds once saved. */
async function account(page: Page, end: End, { victory, skins }: Look) {
  const pay = end.pay ?? { xpBefore: 5200, coins: 0 };
  await page.addInitScript(
    ({ journey, pay, rating, guest, victory, skins }) => {
      const w = window as any;
      if (guest) w.__accountPatch = { guest };
      w.__economyPatch = {
        journey: { ...journey, xp: pay.xpBefore, recent: [] },
        balance: 1200,
        ...(skins && { looks: skins }),
      };
      if (victory)
        w.__raids = {
          loadout: { victory },
          bosses: {},
          clears: 0,
          highestPeril: 0,
          bestSeconds: null,
          titles: [],
          cosmetics: [victory],
        };
      w.__after = { journey, balance: 1200 + pay.coins };
      w.__progress = {
        matches: 32,
        wins: 18,
        fighters: { voltkit: { matches: 12, wins: 7 } },
        achievements: [],
        season: { id: "2026-12", matches: 32, wins: 18 },
      };
      w.__rating = rating;
      localStorage.setItem(
        "arena-unlocks:11111111-1111-4111-8111-111111111111",
        "99",
      );
    },
    {
      journey: journey(xpRows(end), pay),
      pay,
      rating: end.rating,
      guest: end.guest ?? false,
      victory,
      skins,
    },
  );
}

/** Opens the client and plays `end` out, up to its results on the screen. */
export async function playOut(page: Page, end: End, look: Look = PHONE) {
  await skipTour(page);
  await account(page, end, look);
  await page.addInitScript(
    (lang) => localStorage.setItem("ea-locale", lang),
    look.lang,
  );
  const errors = await openHub(page);
  await setInsets(page, look.inset);
  const room = end.room;
  if (room.kind === "story") await openStory(page, room.stage, room.mode);
  else if (room.kind === "keeper") await openKeeper(page);
  else {
    await page.evaluate((room) => {
      const w = window as any;
      if (room.kind === "pvp")
        w.__room("pvp", { mode: room.mode, phase: "playing" });
      else if (room.kind === "raid") w.__room("raid", { boss: room.boss });
      else
        w.__room("spire", {
          floor: room.floor,
          seats: room.seats,
          stage: "playing",
        });
    }, room);
    await openPlayPanel(page);
    if (end.watched) await watchRoom(page);
    else await createRoom(page);
  }
  if (look.court)
    await page.evaluate(
      (court) => ((window as any).__snap.arena = court),
      look.court,
    );
  await pushUntilBattle(page);
  if (room.kind === "keeper") await holdKeeper(page, room.stage);
  await setInsets(page, look.inset);
  await answerReports(page, end);
  await countIn(page, end.seats);
  await look.beforeEnd?.(page);
  await finish(page, end);
  await saved(page, end);
  return errors;
}

/** A round's countdown, as in a real match: the results' stage is made then. */
async function countIn(page: Page, seats = "") {
  const push = (phase: string, change = "") =>
    page.evaluate(
      ({ phase, change }) => {
        const w = window as any;
        w.__snap.phase = phase;
        new Function("s", change)(w.__snap);
        w.__push();
      },
      { phase, change },
    );
  await push("countdown", seats);
  await page
    .locator(".rx-stage.is-asleep")
    .waitFor({ state: "attached", timeout: 30_000 });
  await push("playing");
}

/** Watches the room instead of joining it, as watch-room.spec.ts does. */
async function watchRoom(page: Page) {
  const code = await page.evaluate(() => {
    const w = window as any;
    // The Watch box takes six characters, and nobody in the room is you.
    w.__snap.code = "WATCH1";
    for (const p of w.__snap.players) if (p.id === "me") p.id = "m1";
    const reply = w.__reply;
    w.__reply = (ev: string, data: unknown) =>
      ev === "watch" ? { ok: true, code: w.__snap.code } : reply(ev, data);
    return w.__snap.code as string;
  });
  await page.fill("#code", code);
  await page.click("#watch");
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          (window as any).__push();
          return document.body.classList.contains("spectating");
        }),
      { timeout: 60_000, intervals: [400] },
    )
    .toBe(true);
}

async function openStory(page: Page, stageId: string, mode: string) {
  await page.evaluate(
    ({ stageId, mode }) => {
      const w = window as any;
      w.__room("pvp", { mode, phase: "playing" });
      const reply = w.__reply;
      w.__reply = (ev: string, data: unknown) =>
        ev === "story-stage"
          ? { ok: true, id: "me", token: "t", code: w.__snap.code }
          : reply(ev, data);
      w.__snap.story = { stageId, encore: false };
    },
    { stageId, mode },
  );
  await expect
    .poll(() => page.evaluate(() => !!(window as any).__storyStage))
    .toBe(true);
  await page.evaluate((id) => (window as any).__storyStage.start(id), stageId);
}

/** A Keeper's raid, opened as any raid is (story-keeper-phase.spec.ts). */
async function openKeeper(page: Page) {
  await page.evaluate(() =>
    (window as any).__room("raid", { boss: "grumblecrag" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
}

/** The Keeper's story room in that raid's place, at its phase. */
const holdKeeper = (page: Page, stageId: string) =>
  page.evaluate(async (stageId) => {
    const w = window as any;
    const { createStoryKeeperDemo } = await import("/story-keeper-demo.ts");
    const keeper = createStoryKeeperDemo(
      (w.__raidArena?.serial ?? 0) + 1000,
      stageId,
    );
    keeper.snapshot();
    keeper.hold();
  }, stageId);

/** The server's answer to the match report: saved, records and rating. */
const answerReports = (page: Page, end: End) =>
  page.evaluate(
    ({ rating, bot, mode }) => {
      const w = window as any;
      const reply = w.__reply;
      const others = bot
        ? []
        : mode === "duel"
          ? [{ id: "kai-id", name: "Kai", wins: 4, losses: 3 }]
          : [];
      w.__reply = (ev: string, data: unknown) =>
        ev === "match-report"
          ? {
              ok: true,
              report: {
                confirmed: true,
                records: others,
                achievements: [],
                rating,
              },
            }
          : reply(ev, data);
    },
    {
      rating: end.rating,
      bot: /vsBot/.test(end.end),
      mode: end.room.kind === "pvp" ? end.room.mode : "",
    },
  );

async function finish(page: Page, end: End) {
  if (end.room.kind === "spire") {
    await page.evaluate(
      ({ floor, seats, change }) => {
        const w = window as any;
        w.__room("spire", { floor, seats, stage: "finished", ceiling: floor });
        new Function("s", change)(w.__snap);
        w.__push();
      },
      { floor: end.room.floor, seats: end.room.seats, change: end.end },
    );
    return;
  }
  await page.evaluate(
    ({ change, ref, pvp }) => {
      const w = window as any,
        s = w.__snap;
      if (pvp) {
        s.matchId = ref;
        s.activityStatus = "saved";
      }
      new Function("s", change)(s);
      w.__push();
    },
    { change: end.end, ref: REF, pvp: end.room.kind === "pvp" },
  );
}

/** The server saved it: the coins and the XP arrive, and the stars. */
async function saved(page: Page, end: End) {
  if (end.unsaved) return;
  await page.evaluate((story) => {
    const w = window as any;
    w.__economyPatch = w.__after;
    w.__sock.fire("economy-changed");
    if (story) w.__sock.fire("story-result", story);
  }, end.story);
  await page.waitForTimeout(400);
  await page.evaluate(() => (window as any).__push());
}

/**
 * The next frame, painted. The words are fitted to a new room in a
 * ResizeObserver, just before the paint: a reading between the two finds what
 * nobody sees (CI's run 52595511694: a title of 351 px in 316 at 852x393, and
 * at 844x340 "Stars saved" over the gold button).
 */
export const painted = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      ),
  );

/** Every animation at its end, no toast over the picture, and it painted. */
export async function settled(page: Page, after = 3200) {
  await page.waitForTimeout(after);
  await page.evaluate(() => {
    for (const a of document.getAnimations())
      if (a.effect?.getTiming().iterations !== Infinity) a.finish();
    document.getElementById("toast")?.classList.remove("show");
  });
  if (after >= 500) await page.waitForTimeout(500);
  await painted(page);
}
