import { expect, it } from "vitest";
import { listen, raid, said } from "./raid-snapshots";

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
  expect(said(listen(raid(0), raid(1, { warnings: [late] })))).toEqual([
    "begins slam",
  ]);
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
    "stopped charge",
  ]);
});
it("stops the run that is heard, whatever else lands meanwhile", () => {
  const charge = { id: 4, kind: "charge", at: 1 };
  const rock = { id: 5, kind: "debris", at: 1.1 };
  const cues = listen(
    raid(0),
    raid(0.5, { warnings: [charge, rock] }),
    raid(1, { warnings: [rock] }),
    raid(1.1, { warnings: [rock], boss: { x: 870 } }),
    raid(1.2, { boss: { x: 940 } }),
    raid(1.3, { boss: { x: 940 } }),
  );
  expect(cues.filter((c) => c.what === "run" || c.what === "stopped")).toEqual([
    expect.objectContaining({ what: "run", attack: "charge" }),
    { what: "stopped", attack: "charge" },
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

it("hears the party on a Spire wave, where there is no boss", () => {
  const wave = (more: object = {}) =>
    ({ raid: { bossId: "nobody", ...more } }) as object;
  expect(
    said(listen(raid(0, wave()), raid(1, wave({ downed: { me: {} } })))),
  ).toEqual(["down"]);
});
