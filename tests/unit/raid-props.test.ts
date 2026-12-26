import { expect, it } from "vitest";
import { listen, raid, said } from "./raid-snapshots";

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
    "stopped link-beam",
  ]);
});

it("counts a sealed raider's last seconds, and says when they are freed", () => {
  const sealed = {
    raid: { prisons: [{ playerId: "me", x: 1, y: 1, until: 6 }] },
  };
  const waiting = [1, 3.9, 4, 4.7, 5.4].map((t) => raid(t, sealed));
  expect(said(listen(raid(0), ...waiting, raid(5.5)))).toEqual([
    "prop hurry 0",
    "prop hurry 1",
    "prop hurry 2",
    "prop freed 0",
  ]);
  // Swallowed: no sound of being freed.
  const gone = raid(6, { me: { hp: 0 } });
  expect(said(listen(raid(5.5, sealed), gone))).toEqual([]);
});
it("hears an island sink, the flood drain and the whirlpool as long as it is", () => {
  const isle = (sunk: boolean) => ({
    raid: { islands: [{ x: 1, y: 1, sunk }] },
  });
  expect(
    said(
      listen(raid(0, isle(false)), raid(1, isle(true)), raid(2, isle(true))),
    ),
  ).toEqual(["prop sinks 0"]);
  const flood = { raid: { floodUntil: 5 } };
  expect(said(listen(raid(1, flood), raid(4, flood), raid(5)))).toEqual([
    "prop ebb 0",
  ]);
  const pull = { raid: { undertow: { x: 1, y: 1, until: 4 } } };
  expect(said(listen(raid(0), raid(1, pull), raid(2, pull), raid(4)))).toEqual([
    "run undertow",
    "stopped undertow",
  ]);
});
it("keeps Tidelotl's swim home silent: it hurts nobody", () => {
  const home = { raid: { submerged: true }, boss: { x: 700 } };
  expect(said(listen(raid(0), raid(0.1, home)))).toEqual([]);
});

it("turns Inkpurr's tiles when they change places", () => {
  const hands = { id: 1, kind: "hands", at: 2, shiftAt: 1.2 };
  const cues = listen(
    raid(0),
    ...[0.6, 1.1, 1.2, 1.3].map((t) => raid(t, { warnings: [hands] })),
  );
  expect(said(cues)).toEqual(["warning hands", "prop flip 0"]);
});
it("hears a lantern relit by a raider, not by a new chapter", () => {
  const yard = (lit: boolean, phase = 1) => ({
    raid: { phase, lanterns: [{ x: 1, y: 1, lit, hits: 0 }] },
  });
  expect(said(listen(raid(0, yard(false)), raid(1, yard(true))))).toEqual([
    "prop relit 0",
  ]);
  expect(said(listen(raid(0, yard(false)), raid(1, yard(true, 2))))).toEqual([
    "moment",
  ]);
});
it("tells only you that the curse has you, once", () => {
  const curse = (stacks: number, hauntedUntil: number) => ({
    raid: { curses: { me: { stacks, hauntedUntil } } },
  });
  const cues = listen(
    raid(0),
    raid(1, curse(2, 0)),
    raid(2, curse(3, 8)),
    raid(3, curse(3, 8)),
  );
  expect(cues).toEqual([
    expect.objectContaining({ prop: "haunted", who: "me" }),
  ]);
});
it("pops a copy that is hit, not those that go with the real one found", () => {
  const yard = (ids: number[], more: object = {}) => ({
    raid: { decoys: ids.map((id) => ({ id, x: 1, y: 1 })), ...more },
  });
  expect(said(listen(raid(0, yard([1, 2])), raid(1, yard([1]))))).toEqual([
    "prop copy-pops 0",
  ]);
  const found = raid(1, yard([], { exposedUntil: 5 }));
  expect(said(listen(raid(0, yard([1, 2])), found))).toEqual(["open"]);
  // It splits anew: other copies in other places.
  expect(said(listen(raid(0, yard([1, 2])), raid(1, yard([3, 4]))))).toEqual(
    [],
  );
});

it("climbs with each one the light reaches, then breaks the shield", () => {
  const links = (n: number, shieldBreaks = 0) => ({
    raid: {
      shieldBreaks,
      lightLinks: Array.from({ length: n }, (_, i) => ({ tx: i, ty: 1 })),
    },
  });
  const cues = listen(
    ...[links(0), links(1), links(3), links(2), links(4, 1)].map((l, t) =>
      raid(t, l),
    ),
  );
  expect(said(cues)).toEqual(["prop link 0", "prop link 2", "prop shield 0"]);
});
it("tells a mirror a raider turns from one that turns back by itself", () => {
  const mirror = (angle: number, scrambleAt?: number) => ({
    raid: { mirrors: [{ x: 1, y: 1, angle, scrambleAt }] },
  });
  const cues = listen(
    raid(0, mirror(0)),
    raid(1, mirror(0.8)),
    raid(2, mirror(0.8, 3)),
    raid(3, mirror(2.4)),
  );
  expect(said(cues)).toEqual(["prop turn 0", "prop scramble 0"]);
});

it("counts the braziers that burn, and hears one burn out in flight", () => {
  const sky = (airborne: boolean, ...until: number[]) => ({
    raid: {
      airborne,
      braziers: until.map((litUntil) => ({ x: 1, y: 1, litUntil })),
    },
  });
  const cues = listen(
    raid(0, sky(false, 0, 0, 0)),
    raid(1, sky(true, 0, 0, 0)),
    raid(2, sky(true, 5, 0, 0)),
    raid(3, sky(true, 5, 8, 0)),
    raid(5, sky(true, 0, 8, 0)),
    // Down it comes, and they burn out unheard.
    raid(6, sky(false, 0, 8, 0)),
    raid(8, sky(false, 0, 8, 0)),
  );
  expect(said(cues)).toEqual([
    "prop takeoff 0",
    "prop lit 0",
    "prop lit 1",
    "prop burnt-out 0",
  ]);
});
