/** What once changed from one picture to the next while everybody was looking
 *  (the council, 2 Jan). */
import { describe, expect, it, vi } from "vitest";
import { CLIPS } from "../../scripts/series/episodes/ep3/clips/all";
import {
  CUT_SHOTS,
  filmedAs,
} from "../../scripts/series/episodes/ep3/plan/cut";
import { LAST_DOOR_CLIPS } from "../../scripts/series/episodes/ep3/clips/last-door";
import { FIRST_PULL_CLIP } from "../../scripts/series/episodes/ep3/clips/first-pull";
import { GIVES_IT_BACK } from "../../scripts/series/episodes/ep3/clips/gives-it-back";
import { HIP_SHUTS_IT } from "../../scripts/series/episodes/ep3/clips/hip-shuts-it";
import {
  IT_SAID_HI,
  nutArm,
} from "../../scripts/series/episodes/ep3/clips/it-said-hi";
import { LONG_BLINK_CLIPS } from "../../scripts/series/episodes/ep3/clips/long-blink";
import {
  rubbedAt,
  SLIPS_OFF,
} from "../../scripts/series/episodes/ep3/clips/back-again";
import { swingsUp } from "../../scripts/series/episodes/ep3/clips/box-goes-up";
import { keysShow } from "../../scripts/series/episodes/ep3/props/under-the-tank";
import {
  BACK_AGAIN,
  BOX_UP,
} from "../../scripts/series/episodes/ep3/plan/moments";
import { SAYS_RUN_CLIP } from "../../scripts/series/episodes/ep3/clips/says-run";
import type { Clip } from "../../scripts/series/episodes/ep3/clips/clip";
import type { RoofThings } from "../../scripts/series/episodes/ep3/props/roof-things";
import { liesFlat } from "../../scripts/series/episodes/ep3/props/metal-things";
import { MORNING_SHOTS } from "../../scripts/series/episodes/ep3/shots/morning";
import { sleeping } from "../../scripts/series/episodes/ep3/shots/asleep-on-tail";

/** (No rig is drawn here: what draws one is only a name.) */
vi.hoisted(() => {
  // Whatever is asked of it, or done with it, is this again.
  const blank: unknown = new Proxy(() => {}, {
    get: (_, name) => (name === Symbol.toPrimitive ? () => 0 : blank),
    apply: () => blank,
    set: () => true,
  });
  vi.stubGlobal(
    "Path2D",
    class {
      constructor() {
        return blank as object;
      }
    },
  );
  vi.stubGlobal("document", { createElement: () => blank });
});
vi.mock("phaser", () => ({ default: {} }));

const FPS = 30;
const CAST = ["voltkit", "pyranda", "coilemur", "mossloth"];
/** (Whatever stands on the roof draws nothing.) */
const ready = new Proxy(
  { hat: {}, metal: {} },
  { get: (it, name) => Reflect.get(it, name) ?? (() => () => []) },
) as unknown as RoofThings;
/** Of one of a shot's cast, all the pictures of it. */
function pictures(clips: readonly Clip[], shot: number, who: string) {
  const clip = clips.find((it) => it.shot.shot === shot)!,
    still = clip.shot.staged(ready);
  return Array.from({ length: Math.round(clip.seconds * FPS) }, (_, i) => {
    const moved = clip.moves(i / FPS, still, ready);
    return (moved.who ?? still.who).find(({ id }) => id === who)!;
  });
}
/** How far its eyes are shut by what it does, on a stage that is only a name. */
function shutIn({ act }: ReturnType<typeof pictures>[number]) {
  const part = () => ({ x: 0, y: 0, rotation: 0 });
  let shut = 0;
  const stage = {
    side: 1,
    p: new Proxy({} as Record<string, ReturnType<typeof part>>, {
      get: (parts, name: string) => (parts[name] ??= part()),
    }),
    // (Whoever says it last says it for good.)
    shut: (k: number) => (shut = k),
  };
  // (What else it does to itself is nothing to its eyes.)
  act!(
    new Proxy(stage, {
      get: (it, name) => Reflect.get(it, name) ?? (() => {}),
    }) as never,
  );
  return shut;
}
/** Shots whose moves measure real drawings, which there are none of here. */
const NEEDS_ART: readonly number[] = [51, 60, 62];
/** Who may: Voltkit whirled round by the tail's pull (18, 19), and under its
 *  towel (27). Shot, who, and the first picture of the new side. */
const SPUN = [
  "18 voltkit 16",
  "18 voltkit 21",
  "19 voltkit 43",
  "27 voltkit 23",
];
/** The pictures where it faces another way than just before, eyes open. */
const opensEyesIn = (seen: ReturnType<typeof pictures>) =>
  seen.flatMap((it, i) => {
    const was = seen[i - 1];
    if (!it || !was || it.facing === was.facing) return [];
    const shut = [was, it].map((at) => (at.act ? shutIn(at) : 0));
    return Math.min(...shut) < 0.85 ? [i] : [];
  });

describe("episode 3: nothing changes all at once", () => {
  it("shot 10: Mossloth comes out of the cab's haze bit by bit", () => {
    const seen = pictures(LAST_DOOR_CLIPS, 10, "mossloth").map((it) =>
        it.rides ? (it.emerges ?? 0) : 1,
      ),
      steps = seen.slice(1).map((k, i) => k - seen[i]);
    expect(seen[0]).toBe(0);
    expect(seen.at(-1)).toBe(1);
    expect(Math.max(...steps)).toBeLessThan(0.3);
    expect(seen.filter((k) => k > 0 && k < 1).length).toBeGreaterThan(5);
  });
  it("shot 27: the towel lands over the whole face, and slides off over it", () => {
    const first = Math.ceil(BACK_AGAIN.towel * FPS),
      last = Math.ceil(SLIPS_OFF * FPS) - 1,
      over = Array.from(
        { length: last - first + 1 },
        (_, i) => rubbedAt((first + i) / FPS).overFace!,
      ),
      steps = over.slice(1).map((k, i) => Math.abs(k - over[i]));
    expect(over[0]).toBeGreaterThan(0.95);
    expect(over.at(-1)).toBeGreaterThan(0.8);
    expect(Math.min(...over)).toBe(0);
    expect(Math.max(...steps)).toBeLessThan(0.5);
  });
  it("shot 42: Mossloth is the nearer one only once the two are clear", () => {
    const mossloth = pictures(IT_SAID_HI, 42, "mossloth"),
      voltkit = pictures(IT_SAID_HI, 42, "voltkit"),
      nearer = mossloth.map(({ at }, i) => at.y > voltkit[i].at.y),
      turns = nearer.findIndex((it, i) => i > 0 && it !== nearer[i - 1]);
    expect(nearer[0]).toBe(false);
    expect(nearer.at(-1)).toBe(true);
    // (A head with its ears is 0.75 wide, a bag on a back included.)
    expect(mossloth[turns].at.x - voltkit[turns].at.x).toBeGreaterThan(0.75);
    expect(nearer.slice(turns)).not.toContain(false);
  });
  it("shot 58: the ring of keys comes up out of the ink by degrees", () => {
    const shown = Array.from({ length: 12 }, (_, i) => keysShow(i / 11));
    expect(shown[0]).toBe(0);
    expect(shown[1]).toBeLessThan(0.2);
    expect(shown.at(-1)).toBe(1);
  });
  it("shot 45: the chestnut is under the coat before it is in the paw", () => {
    const withNut = pictures(IT_SAID_HI, 45, "pyranda").findIndex((it) =>
      it.arms?.some(({ nut }) => nut),
    );
    const inCoat = pictures(IT_SAID_HI, 45, "pyranda").map((it) =>
      it.without?.includes("armR"),
    );
    expect(withNut).toBeGreaterThan(0);
    expect(inCoat.slice(0, withNut).every(Boolean)).toBe(true);
  });
  it("shot 45: while it weighs the nut its sleeve keeps one cut", () => {
    // (props/sleeve.ts cuts it otherwise below a bend of some 88 degrees.)
    for (let t = 0.72; t < 1.34; t += 1 / FPS) {
      const { upper, fore } = nutArm(t, 0);
      expect(fore - upper, `at ${t.toFixed(2)} s`).toBeGreaterThan(89.5);
    }
  });
  it.each([
    [8, [HIP_SHUTS_IT]],
    [24, [SAYS_RUN_CLIP]],
  ])("shot %i: Pyranda turns round through its front", (shot, clips) => {
    const ways = pictures(clips, shot, "pyranda").map((it) => it.facing);
    expect(ways.filter((way) => way === "down").length).toBeGreaterThan(2);
    expect(ways.indexOf("down")).toBeGreaterThan(ways.indexOf("right"));
    expect(ways.indexOf("left")).toBeGreaterThan(ways.lastIndexOf("down"));
  });
  it("nobody turns with its eyes open, anywhere in the film", () => {
    const filmed = CLIPS.map(({ shot }) => shot.shot).filter(
      (shot) =>
        !NEEDS_ART.includes(shot) &&
        CUT_SHOTS.some(({ name }) => filmedAs(name) === String(shot)),
    );
    expect(filmed.length).toBeGreaterThan(40);
    const open = filmed.flatMap((shot) =>
      CAST.flatMap((id) =>
        opensEyesIn(pictures(CLIPS, shot, id)).map(
          (picture) => `${shot} ${id} ${picture}`,
        ),
      ),
    );
    expect(open).toEqual(SPUN);
  });
  it("shots 18 and 25: Voltkit's ears go by degrees as the box comes and goes", () => {
    const off = pictures([FIRST_PULL_CLIP], 18, "voltkit").map((it) =>
        it.box && "onHead" in it.box && it.box.onHead ? 1 : (it.earsAside ?? 0),
      ),
      on = Array.from({ length: BOX_UP * FPS }, (_, i) => swingsUp(i / FPS))
        .map(({ earsAside }) => earsAside ?? 0)
        .concat(1);
    for (const [aside, first, last] of [
      [off, 1, 0],
      [on, 0, 1],
    ] as const) {
      const steps = aside.slice(1).map((k, i) => Math.abs(k - aside[i]));
      expect(aside[0]).toBe(first);
      expect(aside.at(-1)).toBe(last);
      expect(Math.max(...steps)).toBeLessThan(0.6);
    }
  });
  it("shot 49: Pyranda's eyes stay shut until it wakes", () => {
    const shut = pictures(LONG_BLINK_CLIPS, 49, "pyranda").map(shutIn);
    expect(Math.min(...shut.slice(0, 1.05 * FPS))).toBe(1);
    expect(Math.min(...shut)).toBe(0);
  });
  it("shot 53: the paws go up with the hat, and are out before they are up", () => {
    const arms = pictures(GIVES_IT_BACK, 53, "voltkit")
      .slice(1.9 * FPS, 2.4 * FPS)
      .map((it) => it.arms!.map(({ bones }) => bones));
    // None hangs straight down beside it while the hat flies.
    for (const { upper, fore } of arms.flat())
      expect(upper > 45 || Math.abs(fore) > 45, `${upper} ${fore}`).toBe(true);
  });
  it("shots 47 to 51: the box is before the same gap, night and morning", () => {
    for (const { who, box } of [
      sleeping(ready),
      MORNING_SHOTS.find(({ shot }) => shot === 51)!.staged(ready),
    ]) {
      const at = (id: string) => who.find((it) => it.id === id)!.at.x;
      expect(box!.x).toBeGreaterThan(at("voltkit"));
      expect(box!.x).toBeLessThan(at("coilemur"));
    }
  });
});

describe("episode 3: what the tail let go of", () => {
  it("lies on its side, not on one corner", () => {
    // A bucket is narrower at its bottom; the umbrella's hook sticks out.
    expect(liesFlat("bucket")).toBeCloseTo(81, 0);
    expect(liesFlat("umbrella")).toBeCloseTo(-100.8, 0);
  });
});
