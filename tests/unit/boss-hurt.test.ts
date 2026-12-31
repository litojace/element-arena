import { describe, expect, it } from "vitest";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import { BossLife } from "../../apps/client/src/raid-boss-life";
import { cragmuffPose } from "../../apps/client/src/boss-cragmuff";
import { inkPose } from "../../apps/client/src/boss-inkpurr";
import { lumiwickPose } from "../../apps/client/src/boss-lumiwick";
import { prismellPose } from "../../apps/client/src/boss-prismell";
import { snoozakuPose } from "../../apps/client/src/boss-snoozaku";
import { tidelotlPose } from "../../apps/client/src/boss-tidelotl";
import { twinPose } from "../../apps/client/src/boss-vector-twins";

const FRAME = 1 / 30;
/** The boss's hurt and face, a frame at a time, hit at these frames, stunned until `stun`. */
const hitAt = (frames: number[], count = 120, stun = 0) => {
  const a = createRaidArena("ART", "somnara");
  a.add("hero", "Hero");
  a.start();
  a.phase = "playing";
  const state = a.snapshot(),
    boss = a.boss()!,
    life = new BossLife();
  state.raid!.staggerUntil = stun * FRAME;
  return Array.from({ length: count }, (_, f) => {
    state.time = f * FRAME;
    if (frames.includes(f)) boss.hp -= 3;
    return life.sample(state, boss, 10 + f * FRAME, false);
  });
};
/** How many frames each face stayed, the first and last stretch left out. */
const stays = (faces: unknown[]) => {
  const runs: number[] = [];
  let from = 0;
  faces.forEach((face, i) => {
    if (!i || face === faces[i - 1]) return;
    runs.push(i - from);
    from = i;
  });
  return runs.slice(1);
};
/** Four friends' hits, 0.1 to 0.4 s apart, as recorded on Snoozaku. */
const CROWD = [10, 14, 21, 30, 37, 44, 47, 59, 63, 72, 81, 84, 95, 104];

describe("a boss's face under a crowd's hits", () => {
  it("stays about 0.3 s each time it changes", () => {
    const runs = stays(hitAt(CROWD).map((l) => l.hurtFace));
    expect(runs.length).toBeGreaterThan(2);
    for (const frames of runs) expect(frames * FRAME).toBeGreaterThan(0.29);
  });
  it("shows at once on a first hit, and leaves after 0.3 s", () => {
    const faces = hitAt([20]).map((l) => l.hurtFace);
    expect(faces.indexOf(true)).toBe(20);
    expect(faces.lastIndexOf(true)).toBeGreaterThanOrEqual(28);
    expect(faces.lastIndexOf(true)).toBeLessThanOrEqual(30);
  });
  it("a hit in a stun leaves no wince to blink as the stun ends", () => {
    for (let hit = 20; hit < 60; hit++) {
      const faces = hitAt([hit], 90, 60).map((l) => l.hurtFace),
        shown = faces.filter(Boolean).length;
      if (shown) expect(shown * FRAME).toBeGreaterThan(0.29);
      expect(faces.slice(0, 60)).not.toContain(true);
    }
  });
  it("leaves the flinch itself as quick as the hits", () => {
    const hurts = hitAt(CROWD).map((l) => l.hurt);
    for (const f of CROWD) expect(hurts[f]).toBe(1);
    expect(hurts[29]).toBe(0);
  });

  const still = {
    x: 0,
    y: 0,
    angle: 1.57,
    time: 1,
    clock: 1,
    phase: 1,
    reduced: false,
    windup: 0.6,
    castAge: 99,
    roarAge: 99,
    deathAge: 0,
    deadAge: 0,
    charge: 0,
    slam: 0,
    impact: 0,
    transform: 0,
    crash: 0,
    speed: 0,
    flight: 1,
    groundAge: 9,
    takeoffAge: 99,
    nightmareAge: 99,
    downAge: 9,
    rise: 1,
    dive: 0,
    deathSink: 0,
    twin: 0,
  };
  type Posed = { expr?: string; look?: string; mouth?: string };
  type Pose = (cue: any) => Posed;
  it.each<[string, Pose, string]>([
    ["Cragmuff", cragmuffPose, "debris"],
    ["Tidelotl", tidelotlPose, "wave"],
    ["Inkpurr", inkPose, "hands"],
    ["Snoozaku", snoozakuPose, "falling-stars"],
    ["Prismell", prismellPose, "prism-lance"],
    ["Lumiwick", lumiwickPose, "ember-rain"],
    ["Fizz", twinPose, "link-beam"],
  ])("%s wears the held face, not the hit's own", (_, pose, windKind) => {
    const face = (hurt: number, hurtFace: boolean) => {
      const p = pose({ ...still, windKind, hurt, hurtFace });
      return p.expr ?? p.look;
    };
    const casting = face(0, false);
    expect(casting).not.toBe("hurt");
    expect(face(0, true)).toBe("hurt");
    expect(face(1, false)).toBe(casting);
  });

  const stagger = { stagger: true, windup: 0 };
  it.each<[string, Pose, object]>([
    ["Cragmuff", cragmuffPose, stagger],
    ["Cragmuff dazed by a pillar", cragmuffPose, { dazed: true, windup: 0 }],
    ["Tidelotl", tidelotlPose, stagger],
    ["Tidelotl stranded", tidelotlPose, { stranded: true, windup: 0 }],
    ["Inkpurr", inkPose, stagger],
    ["Snoozaku", snoozakuPose, stagger],
    ["Prismell", prismellPose, stagger],
    ["Lumiwick", lumiwickPose, stagger],
    ["Lumiwick grounded", lumiwickPose, { exposed: true, groundAge: 1.7 }],
    ["Fizz", twinPose, stagger],
    ["Crackle", twinPose, { ...stagger, twin: 1 }],
  ])("%s stays dizzy through a hit, only rocked by it", (_, pose, stun) => {
    const at = (hit: object) => pose({ ...still, hurt: 0, ...stun, ...hit }),
      face = (p: Posed) => [p.expr ?? p.look, p.mouth],
      dizzy = at({ hurtFace: false });
    expect(face(dizzy)[0]).toBe("dizzy");
    for (const hit of [
      { hurt: 1, hurtFace: true },
      { hurt: 0, hurtFace: true },
      { hurt: 1 },
    ])
      expect(face(at(hit))).toEqual(face(dizzy));
    // the flinch still moves its body
    expect(at({ hurt: 1, hurtFace: true })).not.toEqual(dizzy);
  });
  it("a stranded Tidelotl still glares as its tail sweep winds up", () => {
    const sweep = { stranded: true, windKind: "slam", windup: 0.9 };
    expect(tidelotlPose({ ...still, hurt: 0, ...sweep } as any).expr).toBe(
      "glare",
    );
  });
});
