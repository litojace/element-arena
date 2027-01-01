/**
 * Every briefing a player can meet, as the server sends it to the harness's
 * real client: a story stage from its own room, a raid's or the Spire's from
 * harness/rooms.ts. The pictures (shots.spec.ts) play from this one list.
 */
import type { Browser, Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";
import {
  briefingReady,
  openStageRoom,
} from "../../tests/visual/story-stage-open";
import { setInsets, type Insets } from "../../tests/visual/ui-measure";
import { STAGE_PLACES } from "../../apps/client/src/briefing/stage-places";
import type { Locale } from "../../apps/client/src/i18n/all";

export interface Briefing {
  name: string;
  /** What it is, for the inventory (Vietnamese, the owner reads it). */
  what: string;
  /** A story stage's id, or a room of harness/rooms.ts. */
  room:
    | { stage: string; encore?: boolean }
    | { kind: "raid" | "spire"; options: object };
}

export const BRIEFINGS: readonly Briefing[] = [
  { name: "wave", what: "Cốt truyện · đợt Bóng", room: { stage: "c1-t3" } },
  { name: "elite", what: "Cốt truyện · thủ lĩnh", room: { stage: "c1-s2" } },
  { name: "keeper", what: "Cốt truyện · Người Giữ", room: { stage: "c1-t8" } },
  { name: "escort", what: "Cốt truyện · hộ tống", room: { stage: "c4-t7" } },
  {
    name: "finale-waves",
    what: "Chương cuối · đợt Bóng",
    room: { stage: "finale-t1" },
  },
  {
    name: "medley",
    what: "Chương cuối · Bát Độ",
    room: { stage: "finale-t4" },
  },
  {
    name: "tussle",
    what: "Chương cuối · trận đầu",
    room: { stage: "finale-t5" },
  },
  { name: "duel", what: "Cốt truyện · 1 đấu 1", room: { stage: "c1-t1" } },
  { name: "ffa", what: "Cốt truyện · hỗn chiến", room: { stage: "c1-t2" } },
  { name: "teams", what: "Cốt truyện · 2 đấu 2", room: { stage: "c1-t4" } },
  {
    name: "encore",
    what: "Encore · đợt Bóng",
    room: { stage: "c1-t3", encore: true },
  },
  {
    name: "encore-keeper",
    what: "Encore · Người Giữ",
    room: { stage: "c1-t8", encore: true },
  },
  {
    name: "spire",
    what: "Tháp · tầng Bóng",
    room: { kind: "spire", options: { floor: 3, stage: "briefing" } },
  },
  {
    name: "spire-elite",
    what: "Tháp · tầng thủ lĩnh",
    room: { kind: "spire", options: { floor: 5, stage: "briefing" } },
  },
  {
    name: "spire-boss",
    what: "Tháp · tầng trùm",
    room: { kind: "spire", options: { floor: 10, stage: "briefing" } },
  },
  {
    name: "spire-party",
    what: "Tháp · đội 4 người",
    room: { kind: "spire", options: { floor: 3, stage: "briefing", seats: 4 } },
  },
  {
    name: "weekly",
    what: "Thử thách tuần",
    room: {
      kind: "spire",
      options: { stage: "briefing", weekly: { rule: "big-friends" } },
    },
  },
  {
    name: "raid",
    what: "Raid thường",
    room: { kind: "raid", options: { boss: "grumblecrag", phase: "briefing" } },
  },
  ...[...Object.keys(STAGE_PLACES), "c4-s1", "c4-t5", "c6-t7", "finale-t3"].map(
    (stage) => ({
      name: stage,
      what: stage,
      room: { stage },
    }),
  ),
];

export interface Size {
  name: string;
  width: number;
  height: number;
  phone: boolean;
  inset?: Insets;
}

/** Opens `briefing` in a page of `size`, its button ready to press. */
export async function openBriefing(
  browser: Browser,
  briefing: Briefing,
  size: Size,
  lang: Locale,
  {
    ready = async (_page: Page): Promise<void> => {},
    context = {} as Parameters<Browser["newContext"]>[0],
  } = {},
) {
  const page = await browser.newPage({
    viewport: { width: size.width, height: size.height },
    deviceScaleFactor: 2,
    isMobile: size.phone,
    hasTouch: size.phone,
    ...context,
  });
  await ready(page);
  const { room } = briefing;
  let errors: string[];
  // (Before the page is laid out, as on a phone: its picture measures it.)
  const inset = async () => {
    if (size.inset) await setInsets(page, size.inset);
  };
  if ("stage" in room) {
    errors = await openStageRoom(page, room.stage, lang, inset);
    if (room.encore)
      await page.evaluate(() => {
        const w = window as any;
        w.__snap = { ...w.__snap, story: { ...w.__snap.story, encore: true } };
        w.__push();
      });
  } else {
    await page.addInitScript(
      (id) => localStorage.setItem("ea-locale", id),
      lang,
    );
    errors = await openHub(page);
    await inset();
    await page.evaluate(({ kind, options }) => {
      const w = window as any;
      w.__room(kind, options);
      if (kind === "raid") w.__snap.phase = "briefing";
    }, room);
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page, { courtWithin: 120_000 });
  }
  await briefingReady(page);
  return { page, errors };
}
