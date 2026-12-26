/**
 * A boss hits in a true circle, so its warning is one too, exactly as far as
 * the hit reaches: nobody is hit outside the ring, or stands safe inside it.
 */
import { describe, expect, it, vi } from "vitest";
import type { RaidWarning } from "../../packages/shared/src/raid";
import type { RaidBossId } from "../../packages/shared/src/raid";

interface Round {
  x: number;
  y: number;
  wide: number;
  high: number;
}
const rounds = vi.hoisted(() => [] as Round[]);
/** Takes any call and gives itself back; it writes down what is round. */
const pen = vi.hoisted(() => () => {
  const round =
    (halves: number) => (x: number, y: number, wide: number, high?: number) => {
      const flat = halves === 2 ? high! : wide;
      rounds.push({ x, y, wide: wide / halves, high: flat / halves });
      return it;
    };
  const own: Record<string | symbol, unknown> = {
    depth: 1,
    scene: {},
    fillCircle: round(1),
    strokeCircle: round(1),
    fillEllipse: round(2),
    strokeEllipse: round(2),
  };
  const it: object = new Proxy(own, {
    get: (known, key) => (key in known ? known[key] : () => it),
  });
  return it;
});
vi.mock("../../apps/client/src/raid-piece-stage", async (original) => ({
  ...(await original<object>()),
  pieceAtlas: () => "atlas",
  dropAtlas: () => undefined,
  stageOn: () => Object.assign(Object.create(pen()), { lines: pen() }),
}));
vi.mock("../../apps/client/src/fx-engine", async (original) => ({
  ...(await original<object>()),
  fxFor: () => Object.assign(Object.create(pen()), { density: 1 }),
}));
vi.mock("../../apps/client/src/raid-map-atlas", async (original) => ({
  ...(await original<object>()),
  mapAtlas: () => ({}),
  beginMapFrame: () => ({
    under: pen(),
    over: pen(),
    top: pen(),
    lines: pen(),
  }),
}));
const { drawRaidArena } = await import("../../apps/client/src/raid-ui");
const { bossFight } = await import("../visual/boss-attack-fights");

/** Each boss's hits that are a round at the place its warning names. */
const HITS: [RaidBossId, RaidWarning["kind"][]][] = [
  ["grumblecrag", ["twin-slam", "slam", "share", "eruption", "debris"]],
  ["tidewyrm", ["geyser", "dive"]],
  ["gloomshade", ["pounce", "curse", "pulse"]],
  ["somnara", ["twin-dream", "falling-stars", "dream-sequence"]],
  ["prismatail", ["eclipse"]],
  ["emberwing", ["ember-rain", "heat-mark"]],
  ["storm-twins", ["static-field", "thunderclap"]],
];
const REACH = 200,
  AT = { x: 700, y: 400 };

describe.each(HITS)("the hits of %s", (boss, kinds) => {
  const { snaps } = bossFight(boss, { size: 3, chapter: 1 }),
    quiet = snaps.find((s) => s.phase === "playing" && s.raid)!;
  it.each(kinds)(
    "%s is warned of by a true circle, as far as it hits",
    (kind) => {
      const state = structuredClone(quiet);
      state.raid!.warnings = [
        {
          ...{ id: 9, kind, ...AT, tx: AT.x, ty: AT.y, radius: REACH },
          // Late in its wind-up, when what follows a raider has stopped.
          ...{ at: state.time + 0.4, startedAt: state.time - 1 },
          lockAt: state.time - 0.1,
        } as RaidWarning,
      ];
      rounds.length = 0;
      drawRaidArena(pen() as never, state, true, 0, {
        ...{ boss: pen(), at: pen, court: true },
      } as never);
      const own = rounds.filter(
          (r) => Math.hypot(r.x - AT.x, r.y - AT.y) < 3 && r.wide > REACH / 2,
        ),
        furthest = own.reduce((a, b) => (b.wide > a.wide ? b : a));
      expect(furthest.wide).toBeCloseTo(REACH, 0);
      for (const r of own) expect(r.high).toBeCloseTo(r.wide, 1);
    },
  );
});
