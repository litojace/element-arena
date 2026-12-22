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
    [c.what, "attack" in c ? c.attack : "", "nth" in c ? c.nth : ""]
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
