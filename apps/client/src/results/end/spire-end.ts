/** The end of a climb: held, cleared, a zone conquered, or the summit. */
import { nextPrizeIn } from "../../spire/prize/next";
import { spirePrizes } from "../../spire/prizes";
import type { Snapshot } from "@arena/shared";
import {
  SPIRE_BUILT_TOP,
  SPIRE_FLOORS,
  spireCatchUpPicks,
  spireStartCheckpoint,
} from "../../../../../packages/shared/src/spire";
import { stoppedAtSpireGate } from "../../../../../packages/shared/src/spire-gate";
import { t } from "../../i18n";
import { gateWords } from "../../screens/spire-model";
import {
  ascendantOf,
  floorName,
  held,
  nextClimb,
  zoneOf,
} from "../../spire-climb";
import { spireFinishTip, spireZoneName } from "../../spire-words";
import { raidCast } from "./cast";
import { momentsOf } from "./moments";
import { meIn, partyFoot } from "./party";
import { partyWin } from "./party-win";
import { coinsProgress, num } from "./progress";
import type { EndButton, EndView, Status } from "./view";
import { clock } from "./words";

/** Opens the raid that opens the Spire's next floor (end-actions.ts). */
export const GATE_BUTTON = "spire-gate-raid";
export interface SpireFacts {
  state: Snapshot;
  myId: string;
  /** Your highest floor before this climb, where the account knows it. */
  highest?: number;
}
type Climb = NonNullable<NonNullable<Snapshot["raid"]>["spire"]>;

/** What happened, in the title, the line under it and what comes next. */
function outcome(
  s: Climb,
  won: boolean,
  message: string,
): Pick<EndView, "title" | "line" | "note"> & {
  /** The zone's boss, when it was beaten. */
  beaten?: string;
  /** Where to climb from here, for Details. */
  goOn?: string;
} {
  const top = SPIRE_FLOORS[s.best],
    floor = SPIRE_FLOORS[s.floor],
    climbed = `${t("spire.end.time")} ${clock(s.climbSeconds)}`,
    // The boss that ended it, and how close it was: never "0% left".
    left =
      s.bossLeft && floor
        ? t("spire.end.bossLeft", {
            boss: ascendantOf(floor),
            percent: Math.max(1, Math.round(s.bossLeft * 100)),
          })
        : undefined;
  // The zone's boss beaten: the zone is conquered (a climb ends there).
  if (won && top?.kind === "boss") {
    const next = SPIRE_FLOORS[s.best + 1],
      open = next && next.floor <= SPIRE_BUILT_TOP ? next : undefined,
      zone = spireZoneName(zoneOf(top));
    return {
      beaten: ascendantOf(top),
      // No next zone: the summit, and the whole Spire with it.
      title: t(next ? "spire.end.conquered" : "spire.end.summit", {
        zone: top.zone,
      }),
      line: open
        ? t("spire.end.yoursNextOpen", { zone, next: open.zone })
        : t("spire.end.zoneYours", { zone }),
      goOn: !next
        ? t("spire.end.summitText", { n: zoneOf(top).id })
        : open
          ? t("spire.end.nextZone", { zone: open.zone, floor: open.floor })
          : t("spire.end.moreSoon"),
    };
  }
  return {
    title: won
      ? t("spire.end.cleared", { floor: s.best })
      : floor?.kind === "boss"
        ? t("spire.end.bossHeld", { boss: ascendantOf(floor), floor: s.floor })
        : t("spire.end.echoesHeld", { floor: s.floor }),
    line: left ?? climbed,
    // Lost, the title has said it, and the button where the next one starts.
    note: won
      ? {
          text: stoppedAtSpireGate(s)
            ? t("spire.end.gate", gateWords())
            : spireFinishTip(message),
        }
      : undefined,
  };
}

/** How the floors of this climb are being saved. */
function saveStatus(s: Climb): Status | undefined {
  const n = s.saves.length;
  if (!n) return;
  if (s.saves.some((v) => v.status === "saving"))
    return { tone: "busy", text: t("spire.end.saving") };
  return s.saves.some((v) => v.status === "unavailable")
    ? { tone: "error", text: t("spire.end.saveFailed") }
    : {
        tone: "saved",
        text: t(n === 1 ? "spire.end.saved.one" : "spire.end.saved.other", {
          n,
        }),
      };
}

export function spireEnd({ state, myId, highest }: SpireFacts): EndView {
  const raid = state.raid,
    s = raid?.spire;
  if (!raid || !s)
    throw new Error(`spireEnd: room ${state.code} is not a climb`);
  const me = meIn(state, myId, "spireEnd"),
    won = raid.result === "victory",
    { beaten, goOn, ...how } = outcome(s, won, raid.message),
    claims = s.saves.flatMap((v) =>
      (v.claims ?? []).filter((c) => c.playerId === myId),
    ),
    coins = claims.reduce((n, c) => n + c.coins, 0),
    // This room climbs its zone again from its start; the account's
    // checkpoint moves on to the next zone once this one is conquered.
    next = nextClimb(s),
    owed = spireCatchUpPicks(s.zone, next),
    fromFloor = t("results.end.fromFloor", { floor: next }),
    friends = partyWin(raid, myId),
    { foot, setup, away, size } = partyFoot(state, me, {
      again: t("spire.end.climbAgain"),
      waitingLabel: t("spire.end.waitingLabel"),
      menu: t("spire.end.menu"),
      setup: t("spire.end.setup"),
      setupLabel: t("spire.end.setupLabel"),
    });
  // Stopped at the gate: the way on is the raid that opens the next floor
  // (another climb would stop here again), so going again is in Details.
  const gate: EndButton | undefined =
    won && stoppedAtSpireGate(s)
      ? {
          id: GATE_BUTTON,
          label: t("spire.end.gateButton", gateWords()),
          value: size > 1 ? "party" : "solo",
        }
      : undefined;
  // One line fits on the screen: the others are in Details.
  const [note, ...later] = [friends.note, how.note].filter((n) => !!n);
  return {
    ...how,
    mood: won ? "win" : "loss",
    mode: {
      token: "spire",
      word: t("spire.name"),
      place: t("spire.floorTitle", {
        floor: s.floor,
        name: floorName(SPIRE_FLOORS[s.floor]),
      }),
    },
    cast: raidCast(state, myId),
    moments: momentsOf({
      items: spirePrizes(claims.flatMap((c) => c.items ?? [])),
      titles: claims
        .flatMap((c) => c.titles)
        .map((name) => ({ name, note: t("results.slot.title") })),
    }),
    rewards: [
      ...(coins ? [coinsProgress(coins, t("spire.end.firstClears"))] : []),
      ...friends.rewards,
      {
        id: "best",
        label: t("spire.end.best"),
        name: s.best ? String(s.best) : "—",
      },
    ],
    status: away ?? saveStatus(s),
    ...foot,
    ...(gate ? { main: gate } : {}),
    ready: gate
      ? undefined
      : [foot.ready, fromFloor].filter((w) => !!w).join(" · "),
    prize: nextPrizeIn(s, highest),
    note,
    details: {
      facts: [
        {
          label: t("spire.end.checkpoint"),
          value: String(beaten ? spireStartCheckpoint(s.best + 1) : next),
        },
        { label: t("spire.end.time"), value: clock(s.climbSeconds) },
        { label: t("spire.end.downs"), value: num(raid.downs) },
        { label: t("spire.end.blessings"), value: held(state, myId) },
      ],
      progress: [],
      lines: [
        ...(beaten ? [t("spire.end.defeated", { boss: beaten })] : []),
        ...(goOn ? [goOn] : []),
        ...later.map((n) => n.text),
        ...(size === 1
          ? [
              t("spire.end.again", {
                floor: next,
                owed: owed
                  ? t("spire.end.owed", { n: owed })
                  : t("spire.end.noBlessings"),
              }),
            ]
          : []),
      ],
      buttons: gate && foot.main ? [foot.main, setup] : [setup],
    },
  };
}
