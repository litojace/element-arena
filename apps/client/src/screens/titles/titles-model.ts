import type { Title } from "../../../../../packages/shared/src/accounts";
import type { FoundSecret } from "../../../../../packages/shared/src/achievements/api";
import type { AchievementSection } from "../../../../../packages/shared/src/achievements/types";
import {
  tierRank,
  type CosmeticTier,
} from "../../../../../packages/shared/src/cosmetic-tier";
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import {
  TITLE_TIER_ROWS,
  currentTitle,
  titleKnown,
  titleTier,
  type TitleTierRow,
} from "../../../../../packages/shared/src/title-tier";
import { locale } from "../../i18n";
import { titleItem } from "../../new-marks/item-place";
import type { NewMarks } from "../../new-marks/marks";
import {
  claimRef,
  isMilestone,
  titleBoss,
  titleGoal,
  titleSection,
  type TitleRecords,
} from "./title-goals";

/**
 * The Titles page's list: every title the game has, with the player's own in
 * it. Data only (no DOM); title-goals.ts words what wins each.
 */
export const TITLE_KINDS = [
  "mine",
  "near",
  "all",
  "arena",
  "raid",
  "spire",
  "story",
  "plaza",
  "champions",
  "friends",
  "collection",
  "events",
  "secret",
] as const;
export type TitleKind = (typeof TITLE_KINDS)[number];
/** The kinds a title itself can be of (the others are ways to look). */
type OwnKind = Exclude<TitleKind, "mine" | "near" | "all">;

/** A screen where a title not won yet is won. */
export type TitleWay = "raids" | "spire" | "ranks" | "journey";
const WAY: Partial<Record<TitleTierRow["source"], TitleWay>> = {
  raid: "raids",
  spire: "spire",
  rank: "ranks",
  journey: "journey",
};

export interface PageTitle {
  /** Its English name, as the server and title-tier.ts know it. */
  name: string;
  /** The server's id, once yours: what wearing it sends. */
  id?: string;
  color?: string;
  tier: CosmeticTier;
  kind: OwnKind;
  goal: string;
  have: number;
  need: number;
  owned: boolean;
  worn: boolean;
  /** New since the page was last open: it leads its tier. */
  fresh: boolean;
  /** Given for a time only, or never again. */
  limited: boolean;
  /** Can't be won any more. */
  ended: boolean;
  /** Won and waiting to be claimed: what the claim is made under. */
  claim?: string;
  /** Where to go for it, when one screen is that place, and its boss. */
  way?: TitleWay;
  boss?: RaidBossId;
}
/** What the page is made from (profile-view.ts has all of it). */
export interface TitlesSource extends NewMarks, TitleRecords {
  /** The player's titles, and the one worn (by name). */
  titles: readonly Title[];
  title: string | null;
}

/** A medal's title stands with the place its medal is from. */
const SECTION_KIND: Record<AchievementSection, OwnKind> = {
  "first-steps": "arena",
  battle: "arena",
  courts: "arena",
  champions: "champions",
  raids: "raid",
  spire: "spire",
  story: "story",
  plaza: "plaza",
  friends: "friends",
};
function kindOf(r: TitleTierRow): OwnKind {
  switch (r.source) {
    case "raid":
    case "spire":
    case "plaza":
    case "story":
      return r.source;
    case "rank":
      return "arena";
    case "mastery":
      return "champions";
    case "party":
      return "friends";
    case "journey":
      return "collection";
    case "legacy":
    case "supporter":
      return "events";
    case "achievement":
      return isMilestone(r.name)
        ? "collection"
        : SECTION_KIND[titleSection(r.name) ?? "battle"];
  }
}
/** A title no table knows: an administrator's, or a secret found. */
function handMade(
  title: Title,
  secrets: readonly FoundSecret[],
): Pick<PageTitle, "kind" | "goal"> {
  const secret = secrets.find((s) => s.titles.includes(title.name));
  return secret
    ? { kind: "secret", goal: secret.words[locale()]?.goal ?? "" }
    : { kind: "events", goal: title.description };
}

export function pageTitles(d: TitlesSource): PageTitle[] {
  const mine = new Map(d.titles.map((x) => [currentTitle(x.name), x]));
  const worn = d.title ? currentTitle(d.title) : null;
  const yours = (name: string, x: Title | undefined) => ({
    name,
    id: x?.id,
    color: x?.color,
    owned: !!x,
    worn: !!x && name === worn,
    fresh: !!x && !!d.led?.has(titleItem(x.id)),
  });
  // The server says what is reached: a count alone doesn't (the last
  // milestone asks for more than its medals).
  const done = new Set(d.achievements?.done),
    claimed = new Set(d.achievements?.claimed);
  const waiting = (ref: string | undefined) =>
    ref && done.has(ref) && !claimed.has(ref) ? ref : undefined;
  const known = TITLE_TIER_ROWS.map((r): PageTitle => {
    const x = mine.get(r.name);
    const { text, have, need } = titleGoal(r, d, !!x);
    const ended = r.source === "legacy";
    return {
      ...yours(r.name, x),
      tier: r.tier,
      kind: kindOf(r),
      goal: text,
      have: x ? need : Math.min(have, need),
      need,
      limited: !!r.limited || ended,
      ended,
      claim: x ? undefined : waiting(claimRef(r.name)),
      way: WAY[r.source],
      boss: titleBoss(r.name),
    };
  });
  const secrets = d.achievements?.secrets.found ?? [];
  const others = d.titles
    .filter((x) => !titleKnown(x.name))
    .map((x): PageTitle => ({
      ...yours(x.name, x),
      ...handMade(x, secrets),
      tier: titleTier(x.name),
      have: 1,
      need: 1,
      limited: false,
      ended: false,
    }));
  // A secret found and not claimed yet: its title is known from then on.
  const found = secrets.flatMap((s) =>
    s.titles
      .filter((name) => !mine.has(name) && waiting(s.ref))
      .map((name): PageTitle => ({
        ...yours(name, undefined),
        kind: "secret",
        goal: s.words[locale()]?.goal ?? "",
        tier: s.tier,
        have: 1,
        need: 1,
        limited: false,
        ended: false,
        claim: s.ref,
      })),
  );
  return [...known, ...others, ...found];
}

const inKind = (x: PageTitle, kind: TitleKind) =>
  kind === "all" || (kind === "mine" ? x.owned : x.kind === kind);

/** Owned and total of a kind. A Limited title counts only for who has it, so
 *  a kind can always be finished. */
export function tally(all: readonly PageTitle[], kind: TitleKind) {
  const here = all.filter((x) => (!x.ended || x.owned) && inKind(x, kind));
  return { owned: here.filter((x) => x.owned).length, total: here.length };
}

const nearness = (x: PageTitle) => x.have / x.need;
/** Inside a tier: what waits to be claimed, new ones, yours, then the nearest
 *  to being won. */
const byUse = (a: PageTitle, b: PageTitle) =>
  Number(!!b.claim) - Number(!!a.claim) ||
  Number(b.fresh) - Number(a.fresh) ||
  Number(b.owned) - Number(a.owned) ||
  nearness(b) - nearness(a);

/** How many titles "Almost there" lists, besides those to claim. */
const NEAR_MOST = 12;
/** What a player with no title can win first. */
const FIRST_TITLES = ["First Victory", "First Nibble", "Rising Spark"];

const startTitles = (all: readonly PageTitle[]) =>
  all.filter((x) => FIRST_TITLES.includes(x.name));
export const toClaim = (all: readonly PageTitle[]) =>
  all
    .filter((x) => x.claim)
    .sort((a, b) => tierRank(b.tier) - tierRank(a.tier));
const nearest = (all: readonly PageTitle[]) =>
  all
    .filter((x) => !x.owned && !x.claim && !x.ended && x.need > 1 && x.have > 0)
    .sort((a, b) => nearness(b) - nearness(a) || a.need - b.need)
    .slice(0, NEAR_MOST);
/** Nothing of yours to list yet: nobody's list is empty, so these two kinds
 *  show the first titles a new player can win. */
export const isStart = (all: readonly PageTitle[], kind: TitleKind) =>
  (kind === "mine" && !all.some((x) => x.owned)) ||
  (kind === "near" && !toClaim(all).length && !nearest(all).length);

export interface TitleGroup {
  /** A tier's heading, or what these have in common; none: no heading. */
  head: CosmeticTier | "ready" | "near" | "ended" | null;
  titles: PageTitle[];
}
/** The list of a kind: highest tier first, what can't be won any more last. */
export function groupsOf(
  all: readonly PageTitle[],
  kind: TitleKind,
): TitleGroup[] {
  if (isStart(all, kind))
    return [
      {
        head: null,
        titles: startTitles(all),
      },
    ];
  if (kind === "near") {
    const ready = toClaim(all),
      near = nearest(all);
    if (!ready.length) return [{ head: null, titles: near }];
    return [
      { head: "ready" as const, titles: ready },
      { head: "near" as const, titles: near },
    ].filter((g) => g.titles.length);
  }
  const here = all.filter((x) => inKind(x, kind));
  const ended = here.filter((x) => x.ended && !x.owned);
  const open = here.filter((x) => !x.ended || x.owned);
  const tiers = [...new Set(open.map((x) => x.tier))].sort(
    (a, b) => tierRank(b) - tierRank(a),
  );
  return [
    ...tiers.map((tier) => ({
      head: tier,
      titles: open.filter((x) => x.tier === tier).sort(byUse),
    })),
    ...(ended.length ? [{ head: "ended" as const, titles: ended }] : []),
  ];
}

/** The title the page shows worn: the one just claimed (claiming takes it off
 *  the list it was tapped in), the one picked, if this kind lists it, else the
 *  one you wear, else the list's first. */
export function pickedOf(
  all: readonly PageTitle[],
  groups: readonly TitleGroup[],
  picked: string | null,
  claimed: string | null = null,
): PageTitle | undefined {
  const here = groups.flatMap((g) => g.titles);
  return (
    (claimed ? all.find((x) => x.name === claimed) : undefined) ??
    here.find((x) => x.name === picked) ??
    here.find((x) => x.worn) ??
    here[0] ??
    all.find((x) => x.worn) ??
    startTitles(all)[0]
  );
}
