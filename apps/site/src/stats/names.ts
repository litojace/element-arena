// What the stats page calls each page and source. The database keeps raw
// names ("/iphone/", "m.facebook.com", "yandex.kz"); here they become words,
// and one source's many addresses become one line. A new name goes in the
// tables below; what no table knows shows as it came.
import type { IconName } from "./icons";
import type { Row } from "./types";

/** The path the App Store's link and every tap on the badge count under
 * (visit.js). */
export const APP_STORE_PATH = "/iphone/";

/** What a line is about; stats.css gives each its colour (data-kind). */
export type Kind =
  "search" | "social" | "direct" | "game" | "site" | "other" | "page";
export type Named = Row & {
  label: string;
  kind: Kind;
  icon: IconName;
  /** The raw names behind the line, for its tooltip. */
  raw: string[];
};

/** The kinds of source, in the order their legend lists equals. */
export const SOURCE_KINDS: Record<
  Exclude<Kind, "page">,
  { label: string; icon: IconName }
> = {
  search: { label: "Search", icon: "search" },
  direct: { label: "Direct", icon: "arrow" },
  social: { label: "Social", icon: "heart" },
  game: { label: "The game", icon: "game" },
  site: { label: "This site", icon: "home" },
  other: { label: "Other sites", icon: "globe" },
};

const PAGES: Record<string, { label: string; icon?: IconName; kind?: Kind }> = {
  "/": { label: "Home", icon: "home" },
  "/vi/": { label: "Home, Vietnamese", icon: "home" },
  "/es/": { label: "Home, Spanish", icon: "home" },
  "/zh-hans/": { label: "Home, Chinese", icon: "home" },
  "/ja/": { label: "Home, Japanese", icon: "home" },
  "/ko/": { label: "Home, Korean", icon: "home" },
  "/account/": { label: "Account" },
  "/privacy/": { label: "Privacy" },
  "/terms/": { label: "Terms" },
  "/support/": { label: "Support" },
  [APP_STORE_PATH]: { label: "To the App Store", icon: "phone", kind: "game" },
  "/(other)": { label: "Other pages" },
};

/** The first rule that matches a source names it. Hosts match whole, so a
 * campaign tag such as "ig-reel" keeps its own line. */
const SOURCES: [match: RegExp, label: string, kind: Exclude<Kind, "page">][] = [
  [/^direct$/, "Typed in, or from an app", "direct"],
  [/^internal$/, "Another page here", "site"],
  [/^qr$/, "The home page's QR code", "site"],
  [/^play\.(tussletails|elementarenausa)\.com$/, "The game", "game"],
  [
    /^(google\.[a-z]{2,3}(\.[a-z]{2})?|com\.google\.android\.googlequicksearchbox)$/,
    "Google",
    "search",
  ],
  [/^([a-z]+\.)?bing\.com$/, "Bing", "search"],
  [/^([a-z]+\.)?duckduckgo\.com$/, "DuckDuckGo", "search"],
  [/^([a-z]+\.)*search\.yahoo\.(com|co\.jp)$/, "Yahoo", "search"],
  [/^(yandex\.[a-z]{2,3}(\.[a-z]{2})?|ya\.ru)$/, "Yandex", "search"],
  [/^search\.brave\.com$/, "Brave Search", "search"],
  [/^ecosia\.org$/, "Ecosia", "search"],
  [/^([a-z]+\.)?baidu\.com$/, "Baidu", "search"],
  [/^(ig|instagram|([a-z]+\.)?instagram\.com)$/, "Instagram", "social"],
  [/^(fb|facebook|([a-z]+\.)?facebook\.com)$/, "Facebook", "social"],
  [/^(threads|([a-z]+\.)?threads\.(net|com))$/, "Threads", "social"],
  [/^(tiktok|([a-z]+\.)?tiktok\.com)$/, "TikTok", "social"],
  [/^(youtube|([a-z]+\.)?youtube\.com|youtu\.be)$/, "YouTube", "social"],
  [/^(reddit|([a-z]+\.)?reddit\.com)$/, "Reddit", "social"],
  [/^(discord|discord\.com|discord\.gg)$/, "Discord", "social"],
  [/^(twitter|t\.co|x\.com|twitter\.com)$/, "X", "social"],
  [/^other$/, "Other", "other"],
];

/** Each page under its name, the most viewed first. */
export function namePages(rows: Row[]): Named[] {
  return rows
    .map((r) => {
      const known = PAGES[r.name];
      return {
        ...r,
        label: known?.label ?? r.name,
        kind: known?.kind ?? "page",
        icon: known?.icon ?? "page",
        raw: [r.name],
      } satisfies Named;
    })
    .sort((a, b) => b.views - a.views || b.visitors - a.visitors);
}

/** Each source under its name, its addresses added up, the most visitors
 * first. */
export function nameSources(rows: Row[]): Named[] {
  const lines = new Map<string, Named>();
  for (const r of rows) {
    const rule = SOURCES.find(([match]) => match.test(r.name));
    const label = rule?.[1] ?? r.name;
    const line = lines.get(label);
    if (line) {
      line.visitors += r.visitors;
      line.views += r.views;
      line.raw.push(r.name);
      continue;
    }
    const kind = rule?.[2] ?? "other";
    const { icon } = SOURCE_KINDS[kind];
    lines.set(label, { ...r, label, kind, icon, raw: [r.name] });
  }
  return [...lines.values()].sort(
    (a, b) => b.visitors - a.visitors || b.views - a.views,
  );
}

export type Share = {
  kind: Exclude<Kind, "page">;
  label: string;
  icon: IconName;
  visitors: number;
  /** Of all visitors in the period, 0 to 1. */
  share: number;
};

/** Visitors by kind of source, the biggest first; kinds that brought nobody
 * are left out. */
export function sourceShares(sources: Named[]): Share[] {
  const total = sources.reduce((t, s) => t + s.visitors, 0);
  if (!total) return [];
  return (Object.keys(SOURCE_KINDS) as Share["kind"][])
    .map((kind) => {
      const visitors = sources
        .filter((s) => s.kind === kind)
        .reduce((t, s) => t + s.visitors, 0);
      return { kind, ...SOURCE_KINDS[kind], visitors, share: visitors / total };
    })
    .filter((s) => s.visitors > 0)
    .sort((a, b) => b.visitors - a.visitors);
}
