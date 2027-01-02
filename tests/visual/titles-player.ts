import type { Page } from "@playwright/test";
import type { AchievementState } from "../../packages/shared/src/achievements/api";
import {
  ACHIEVEMENT_MILESTONES,
  ACHIEVEMENTS,
} from "../../packages/shared/src/achievements/catalogue";
import {
  milestoneRef,
  stepRef,
} from "../../packages/shared/src/achievements/refs";
import { TITLE_LOOK_COLORS } from "../../packages/shared/src/title-tier";
import { shopServer } from "./shop-server";

/** A player in the middle of it all, for the Titles page: their counts, and
 *  the titles those counts have won. */
const COUNTS: Record<string, number> = {
  wins: 64,
  friends: 4,
  pvpWins: 43,
  flawless: 3,
  hardBotWins: 7,
  rivalsBeaten: 2,
  comebacks: 1,
  championsWon: 7,
  bossesBeaten: 6,
  raidClears: 27,
  bossesNoDowns: 2,
  spireFloor: 23,
  spireWeeks: 1,
  keepers: 4,
  fishKinds: 19,
  fishCaught: 86,
  firstPondFish: 15,
  partyDays: 6,
  honors: 12,
  teamWins: 11,
  mostFriendsInWin: 2,
  partyFloor: 7,
  partyBosses: 3,
  "play-days": 21,
  "combos-as:voltkit": 27,
  "combos-as:cindrake": 19,
  "raid-clears:grumblecrag": 12,
};
/** Secrets found, made up for the tests: the last two wait to be claimed. */
const secret = (ref: string, name: string, goal: string) => ({
  ref,
  tier: "rare" as const,
  coins: 50,
  titles: [name],
  items: [],
  words: Object.fromEntries(
    ["en", "vi", "es", "zh-Hans", "ja", "ko"].map((l) => [l, { name, goal }]),
  ) as AchievementState["secrets"]["found"][number]["words"],
});
const SECRETS = [
  secret("secret:night-owl", "Night Owl", "Play a match after midnight"),
  secret("secret:test-one", "Test Secret One", "Found in a test"),
  secret("secret:test-two", "Test Secret Two", "Found in a test too"),
];
const MEDALS = 61;
export const STATE: AchievementState = {
  counts: COUNTS,
  done: [
    ...ACHIEVEMENTS.flatMap((c) =>
      c.steps
        .filter((s) => (COUNTS[c.metric] ?? 0) >= s.at)
        .map((s) => stepRef(c, s)),
    ),
    ...ACHIEVEMENT_MILESTONES.filter((m) => m.medals <= MEDALS).map(
      milestoneRef,
    ),
    ...SECRETS.map((x) => x.ref),
  ],
  claimed: ["secret:night-owl"],
  medals: MEDALS,
  secrets: {
    total: 12,
    hidden: [],
    found: SECRETS,
  },
};
const WON = [
  ...new Set([
    ...ACHIEVEMENTS.flatMap((c) =>
      c.steps
        .filter((s) => (COUNTS[c.metric] ?? 0) >= s.at)
        .flatMap((s) => s.today?.titles ?? []),
    ),
    "Cragbreaker",
    "Mountain Conqueror",
    "Lone Mountain",
    "Sprout",
    "Spark",
    "Rising Spark",
    "Voltkit Master",
    "Founder",
    "Night Owl",
  ]),
];
const COLORS: Record<string, string> = {
  Cragbreaker: "#d9b98a",
  "Mountain Conqueror": "#e8b06a",
  "Lone Mountain": "#ffbc65",
  Founder: TITLE_LOOK_COLORS.supporter,
};
export const titleId = (name: string) =>
  `55555555-5555-4555-8555-${String(WON.indexOf(name)).padStart(12, "0")}`;
export const OWNED = WON.map((name) => ({
  id: titleId(name),
  name,
  description: "",
  color: COLORS[name] ?? "#a7b3c6",
  active: true,
  createdAt: null,
}));
/** The title each claim gives (fake-api.ts). */
const CLAIM_GIVES = Object.fromEntries(
  [
    ...ACHIEVEMENT_MILESTONES.map((m) => [milestoneRef(m), m.title] as const),
    ...ACHIEVEMENTS.flatMap((c) =>
      c.steps.flatMap((x) =>
        (x.gift?.titles ?? []).map((name) => [stepRef(c, x), name] as const),
      ),
    ),
    ...SECRETS.map((x) => [x.ref, x.titles[0]!] as const),
  ].map(([ref, name], i) => [
    ref,
    {
      id: `66666666-6666-4666-8666-${String(i).padStart(12, "0")}`,
      name,
      description: "",
      color: "#a7b3c6",
      active: true,
      createdAt: null,
    },
  ]),
);
export const WORN = "Mountain Conqueror";
/** Won since the page was last open. */
export const NEW = ["Lone Mountain", "Spark"];

/** Before the Lobby opens: this player, or a new one with no title. */
export async function titlesPlayer(page: Page, newcomer = false) {
  await shopServer(page, {
    fresh: newcomer ? [] : NEW.map((name) => `title-${titleId(name)}`),
  });
  await page.addInitScript(
    ({ patch, state, progress, gives }) => {
      Object.assign(window, {
        __accountPatch: patch,
        __achievements: state,
        __progress: progress,
        __claimGives: gives,
      });
    },
    {
      gives: CLAIM_GIVES,
      patch: newcomer
        ? { title: null, titleColor: null, ownedTitles: [] }
        : { title: WORN, titleColor: COLORS[WORN], ownedTitles: OWNED },
      state: newcomer
        ? {
            ...STATE,
            counts: {},
            done: [],
            claimed: [],
            medals: 0,
            secrets: { ...STATE.secrets, found: [] },
          }
        : STATE,
      progress: {
        matches: newcomer ? 0 : 214,
        wins: newcomer ? 0 : 121,
        fighters: newcomer
          ? {}
          : {
              voltkit: { matches: 74, wins: 40 },
              mossloth: { matches: 41, wins: 22 },
              cindrake: { matches: 15, wins: 8 },
            },
        achievements: [],
        season: { id: "2027-01", matches: 3, wins: 1 },
        ...(newcomer
          ? {}
          : {
              rating: {
                rating: 1110,
                matches: 62,
                peak: 1140,
                rank: "Flare III",
                placementLeft: 0,
                next: { name: "Flare II", at: 1140 },
                honors: 12,
              },
            }),
      },
    },
  );
}
