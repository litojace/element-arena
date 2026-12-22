import { expect, it } from "vitest";
import type { Snapshot } from "@arena/shared";
import {
  RaidTracker,
  type RaidCue,
} from "../../apps/client/src/game-audio/raid-tracker";

const LONGEST = 1.5;
interface Warning {
  id: number;
  kind: string;
  at: number;
}
/** A raid as its snapshots tell it; what matters to a test is set over it. */
function raid(
  time: number,
  o: {
    warnings?: Warning[];
    boss?: object;
    raid?: object;
    me?: object;
  } = {},
) {
  return {
    time,
    phase: "playing",
    players: [
      { id: "boss", x: 800, y: 400, hp: 900, ...o.boss },
      { id: "me", x: 500, y: 400, hp: 100, ...o.me },
    ],
    raid: {
      boss: "grumblecrag",
      bossId: "boss",
      seed: 1,
      phase: 1,
      result: null,
      staggerUntil: 0,
      exposedUntil: 0,
      pillars: [],
      downed: {},
      warnings: (o.warnings ?? []).map((w) => ({ x: 1, y: 2, ...w })),
      ...o.raid,
    },
  } as unknown as Snapshot;
}
const listen = (...snapshots: Snapshot[]) => {
  const tracker = new RaidTracker(() => LONGEST);
  return snapshots.flatMap((s) => tracker.observe(s));
};
const said = (cues: RaidCue[]) =>
  cues.map((c) =>
    [
      c.what,
      "attack" in c ? c.attack : "prop" in c ? c.prop : "",
      "nth" in c ? c.nth : "",
    ]
      .filter((v) => v !== "")
      .join(" "),
  );
const slam = { id: 1, kind: "slam", at: 2 };

it("warns as long as the raid does, then sounds the blow", () => {
  const cues = listen(
    raid(0),
    raid(1, { warnings: [slam] }),
    raid(1.5, { warnings: [slam] }),
    raid(2.03),
  );
  expect(said(cues)).toEqual(["warning slam", "hit slam 0"]);
  expect(cues[0]).toMatchObject({ left: 1 });
});
it("holds a long warning until its sound can end on the blow", () => {
  const late = { ...slam, at: 3 };
  expect(said(listen(raid(0), raid(1, { warnings: [late] })))).toEqual([]);
  const cues = listen(raid(0), raid(1.6, { warnings: [late] }));
  expect(said(cues)).toEqual(["warning slam"]);
});
it("calls a warning off when the boss is staggered, with no blow", () => {
  const cues = listen(
    raid(0),
    raid(1, { warnings: [slam] }),
    raid(1.3, { raid: { staggerUntil: 5 } }),
  );
  expect(said(cues)).toEqual(["warning slam", "calledOff", "open"]);
});
it("warns once for blows that land together, and counts a chain's", () => {
  const rocks = [1, 2, 3].map((id) => ({ id, kind: "debris", at: 2 }));
  const cues = listen(
    raid(0),
    raid(1, { warnings: rocks }),
    raid(2.01),
    raid(2.1, { warnings: [{ id: 9, kind: "debris", at: 2.8 }] }),
    raid(2.81),
  );
  expect(said(cues).filter((c) => c.startsWith("warning"))).toHaveLength(2);
  expect(said(cues).at(-1)).toBe("hit debris 1");
});
it("hears the boss run after its warning and stop at the pillar", () => {
  const charge = { id: 4, kind: "charge", at: 1 };
  const cues = listen(
    raid(0),
    raid(0.5, { warnings: [charge] }),
    raid(1),
    raid(1.1, { boss: { x: 870 } }),
    raid(1.2, { boss: { x: 870 } }),
  );
  expect(said(cues)).toEqual([
    "warning charge",
    "hit charge 0",
    "run charge",
    "stopped",
  ]);
});
it("says who went down, each quarter of the revive, and who is up", () => {
  const down = (progress: number) => ({
    me: { hp: 0 },
    raid: { downed: { me: { progress, self: false } } },
  });
  const cues = listen(
    raid(0),
    raid(1, down(0)),
    raid(2, down(0.3)),
    raid(3, down(0.4)),
    raid(4, down(0.8)),
    raid(5),
  );
  expect(said(cues)).toEqual(["down", "reviving 0", "reviving 2", "revived"]);
});
it("sounds nothing for what stood when you came in, or on another try", () => {
  const under = { raid: { phase: 2, exposedUntil: 9, downed: { me: {} } } };
  expect(said(listen(raid(3, under)))).toEqual([]);
  expect(said(listen(raid(3), raid(0, { raid: { seed: 2 } })))).toEqual([]);
});

it("sounds each lullaby ring as it leaves, not as it is planned", () => {
  const ring = (id: number, startedAt: number) => ({
    id,
    startedAt,
    x: 1,
    y: 1,
  });
  const out = { raid: { dreamRings: [ring(1, 1), ring(2, 3.3)] } };
  expect(said(listen(raid(0), raid(1, out), raid(1.1, out)))).toEqual([
    "prop ring 0",
  ]);
  expect(said(listen(raid(3.2, out), raid(3.3, out), raid(3.4, out)))).toEqual([
    "prop ring 0",
  ]);
});
it("tells how far a dream has come, that it is solved, or lost", () => {
  const dream = (id: number, step: number, more = {}) => ({
    raid: { dream: { id, step, length: 2 }, ...more },
  });
  const begin = [raid(0), raid(1, dream(1, 0)), raid(2, dream(1, 1))];
  expect(
    said(listen(...begin, raid(3, { raid: { dreamsSolved: 1 } }))),
  ).toEqual(["prop dream 0", "prop dream-step 0", "prop dream-step 1"]);
  expect(
    said(listen(...begin, raid(3, dream(2, 0, { dreamMistakes: 1 })))).at(-1),
  ).toBe("prop nightmare 0");
});
it("pops a bubble that goes early, and lets one that is over go", () => {
  const bubble = { raid: { dreamBubbles: [{ id: 1, until: 5, x: 1, y: 1 }] } };
  expect(said(listen(raid(1, bubble), raid(2)))).toEqual(["prop pop 0"]);
  expect(said(listen(raid(4.9, bubble), raid(5)))).toEqual([]);
});
it("marks each raider for their own ears", () => {
  const marked = (cancelled: boolean) => ({
    raid: { polarities: [{ playerId: "me", sign: -1, until: 9, cancelled }] },
  });
  const cues = listen(raid(0), raid(1, marked(false)), raid(2, marked(true)));
  expect(said(cues)).toEqual(["prop minus 0", "prop settled 0"]);
  expect(cues.every((c) => "who" in c && c.who === "me")).toBe(true);
});
it("a twin's fall is not the end: it counts down and gets up", () => {
  const twins = (reviveAt?: number) => ({
    boss: { hp: reviveAt ? 0 : 900 },
    raid: {
      twins: [
        { id: "boss", exposedUntil: 0, reviveAt, fallenAt: reviveAt && 1 },
        { id: "p2", exposedUntil: 0 },
      ],
    },
  });
  const cues = listen(
    raid(0, twins()),
    ...[1, 5, 5.1, 6, 7].map((t) => raid(t, twins(8))),
    raid(8, twins()),
  );
  expect(said(cues)).toEqual([
    "prop twin-falls 0",
    "prop twin-clock 0",
    "prop twin-clock 1",
    "prop twin-clock 2",
    "prop twin-up 0",
  ]);
});
it("hears the beam as long as it burns", () => {
  const on = { raid: { stormBeam: { points: [], until: 9 } } };
  expect(said(listen(raid(0), raid(1, on), raid(2, on), raid(3)))).toEqual([
    "run link-beam",
    "stopped",
  ]);
});
it("hears the party on a Spire wave, where there is no boss", () => {
  const wave = (more: object = {}) =>
    ({ raid: { bossId: "nobody", ...more } }) as object;
  expect(
    said(listen(raid(0, wave()), raid(1, wave({ downed: { me: {} } })))),
  ).toEqual(["down"]);
});
