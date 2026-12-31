/**
 * What a tap on Golden Hour's tag tells you (owner, 31 Dec 2026): how long
 * is left, what it pays, which matches count, the hours on your own clock,
 * the Weekend Cup it scores for, and PLAY. Drawn in the game's large preview
 * (item-preview.ts); every number is the shared rules'.
 */
import { GOLDEN_HOUR } from "../../../../packages/shared/src/golden-hour";
import { WEEKEND_CUP } from "../../../../packages/shared/src/weekend-cup";
import { t } from "../i18n";
import {
  openItemPreview,
  openItemPreviewNow,
  type ItemPreview,
} from "../item-preview";
import { goldenClock, goldenNow } from "./golden-clock";
import { goldenDial } from "./golden-dial";

export interface GoldenInfoHooks {
  /** The player's level; the Cup shows from the level it counts from. */
  level?: number;
  /** The phone's time zone. */
  timeZone: string;
  locale: string;
  play(): void;
  cup(): void;
}

const HOUR = 3_600_000;

/** This evening's hours on the player's own clock; none on Pacific time's. */
function ownHours(start: number, h: GoldenInfoHooks) {
  const end = start + (GOLDEN_HOUR.end - GOLDEN_HOUR.start) * HOUR;
  const hours = (timeZone: string) =>
    new Intl.DateTimeFormat(h.locale, {
      timeZone,
      weekday: "short",
      hour: "numeric",
      minute: "2-digit",
    }).formatRange(start, end);
  const own = hours(h.timeZone);
  return own === hours(GOLDEN_HOUR.timeZone) ? "" : own;
}

/** The window's words at this moment; nothing far from Golden Hour. */
export function goldenPreview(
  now: number,
  h: GoldenInfoHooks,
): ItemPreview | undefined {
  const golden = goldenNow(now);
  if (!golden) return;
  const cup = h.level !== undefined && h.level >= WEEKEND_CUP.level;
  return {
    variant: "golden",
    accent: "var(--gold)",
    art: { html: goldenDial(golden.on) },
    kicker: t("hub.golden.when", {
      from: GOLDEN_HOUR.start % 12,
      to: GOLDEN_HOUR.end % 12,
    }),
    name: t("hub.golden.name"),
    kind: t(golden.on ? "hub.golden.left" : "hub.golden.starts", {
      time: goldenClock(golden.left),
    }),
    facts: [
      {
        label: t("hub.golden.pays"),
        text: t("hub.golden.pays.text", {
          coins: GOLDEN_HOUR.coins,
          shards: GOLDEN_HOUR.shards,
          cap: GOLDEN_HOUR.shardsPerDay,
        }),
      },
      { label: t("hub.golden.counts"), text: t("hub.golden.counts.text") },
      { label: t("hub.golden.yours"), text: ownHours(golden.start, h) },
      {
        label: t("players.cup.title"),
        text: cup
          ? t("hub.golden.cup.text", {
              win: WEEKEND_CUP.win,
              loss: WEEKEND_CUP.loss,
            })
          : "",
      },
    ],
    second: cup
      ? { label: t("hub.golden.cup"), icon: "leaderboard", run: h.cup }
      : undefined,
    action: { label: t("hub.play"), icon: "battle", main: true, run: h.play },
  };
}

const TICK_MS = 5_000;

/** Opens the window; its time runs while it shows, and it ends with it. */
export function openGoldenInfo(hooks: GoldenInfoHooks) {
  const leaving = (run: () => void) => () => {
    openItemPreviewNow()?.close();
    run();
  };
  const h = {
    ...hooks,
    play: leaving(hooks.play),
    cup: leaving(hooks.cup),
  };
  const first = goldenPreview(Date.now(), h);
  if (!first) return;
  const preview = openItemPreview(first);
  let shown = first.kind;
  const timer = setInterval(() => {
    if (!preview.isOpen) return clearInterval(timer);
    const next = goldenPreview(Date.now(), h);
    if (!next) return preview.close();
    if (next.kind === shown) return;
    shown = next.kind;
    preview.update(next);
  }, TICK_MS);
}
