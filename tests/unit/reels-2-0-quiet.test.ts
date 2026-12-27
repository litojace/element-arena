import { describe, expect, it } from "vitest";
import { quiet } from "../../scripts/instagram/reels-2-0/quiet";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";

const SNAP = {
  time: 1,
  events: [
    { kind: "cast", owner: "me", abilityId: "yuzu-toss" },
    { kind: "hit", source: "me", abilityId: "yuzu-toss" },
    { kind: "hit", source: "p3", abilityId: "mallet-bop" },
    { kind: "cast", owner: "p3", abilityId: "moon-hop" },
    { kind: "dash" },
    { kind: "hit", source: "raid-boss", abilityId: "tremor" },
    { kind: "raid-impact" },
    { kind: "hazard", abilityId: "hazard-wind" },
  ],
  zones: [
    { owner: "me", abilityId: "yuzu-toss" },
    { owner: "p2", abilityId: "shell-up" },
  ],
  projectiles: [{ owner: "p2", abilityId: "sunseed" }],
};

describe("a fight as a Reel hears it", () => {
  const [heard] = quiet([SNAP], {
    ...SCENES["terradon-wake"],
    battle: {
      kind: "pvp",
      fighters: [
        ["biscuit", "sunbara"],
        ["pebble", "terradon"],
        ["mochi_", "astrabun"],
      ],
    },
    script: [
      [{ at: 1, cast: 0, aim: "p3" }],
      [],
      [
        { at: 0, cast: 0, aim: "me" },
        { at: 1, strike: "me" },
      ],
    ],
  });

  it("keeps the scene's own moves and its boss, and drops the rest and the court's wind", () => {
    expect(heard.events).toEqual([0, 1, 2, 3, 5, 6].map((i) => SNAP.events[i]));
    expect(heard.zones).toEqual([SNAP.zones[0]]);
    expect(heard.projectiles).toEqual([]);
  });

  it("leaves the filmed snapshot, and its clock, as they were", () => {
    expect(heard.time).toBe(1);
    expect(SNAP.events).toHaveLength(8);
  });

  it("keeps all of a real round", () => {
    expect(quiet([SNAP], SCENES["roster-last"])).toEqual([SNAP]);
  });

  it("keeps what a script casts, and the dash it asks for", () => {
    const scene = SCENES["cragmuff-charge"];
    const events = [
      { kind: "cast", owner: "me", abilityId: "thunderstorm" },
      { kind: "hit", source: "p2", abilityId: "riptide-wave" },
      { kind: "hit", source: "p3", abilityId: "prism-jab" },
      { kind: "dash", owner: "me" },
      { kind: "dash", owner: "p4" },
    ];
    const [snap] = quiet([{ ...SNAP, events }], scene);
    expect(snap.events).toEqual([events[0], events[1], events[3]]);
  });

  it("keeps the basic attacks a script asks for, and only those", () => {
    const scene = SCENES["terradon-wake"];
    const events = [
      { kind: "hit", source: "p2", abilityId: "tentacle-lash" },
      { kind: "hit", source: "p3", abilityId: "prism-jab" },
      { kind: "hit", source: "p2", abilityId: "kraken-grasp" },
    ];
    const [snap] = quiet([{ ...SNAP, events }], scene);
    expect(snap.events).toEqual([events[0], events[1]]);
  });
});
