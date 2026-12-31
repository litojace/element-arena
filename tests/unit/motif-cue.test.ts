import { describe, expect, it, vi } from "vitest";
import { CHARACTERS, type CharacterId } from "../../packages/shared/src";
import { rigAssets } from "../../apps/client/src/animation/assets";
import type { AnimationPose } from "../../apps/client/src/animation/controller";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { MOTIF_MS } from "../../apps/client/src/skins/motif-cue";
import type { FxContext } from "../../apps/client/src/skins/skin-fx";
import { RigImage as Image } from "./rig-stage";

vi.mock("phaser", () => ({ default: {} }));
/** What the skin is told each frame, and how much of its motif shows. */
const seen = vi.hoisted(() => ({ frames: [] as unknown[] }));
vi.mock("../../apps/client/src/skins/epic-signature-fx", async (load) => {
  const real =
    await load<
      typeof import("../../apps/client/src/skins/epic-signature-fx")
    >();
  const { motifOut } = await import("../../apps/client/src/skins/motif-cue");
  return {
    ...real,
    drawEpicSignature: (ctx: FxContext, skin: string) => {
      // The burst and its ring on the ground go out together.
      let rings = 0;
      const emit: FxContext["emit"] = (p) => {
        if (p.shape === "shock") rings++;
        ctx.emit(p);
      };
      real.drawEpicSignature({ ...ctx, emit }, skin);
      seen.frames.push({
        now: ctx.now,
        alpha: motifOut(ctx)?.seen ?? 0,
        rings,
        wentOff: ctx.ultimate,
      });
    },
  };
});
interface Frame {
  now: number;
  alpha: number;
  rings: number;
  /** What a Mythical's strike starts on. */
  wentOff: boolean;
}

// A wind-up borrows the ultimate's pose, and until 26 Dec 2026 the rig took it
// for an ultimate going off: the motif came out at the wind-up, was gone for
// about a third of a second at the cast, and came out again. An ordinary
// skill with a wind-up showed the ultimate's motif too.

const STEP = 1000 / 60;
const BY = "-sky-pirates";

function fight(id: CharacterId) {
  const graphics: any = new Proxy({}, { get: () => () => graphics });
  const scene = {
    time: { now: 0 },
    textures: { exists: () => true },
    add: {
      container: () => new Image(),
      graphics: () => graphics,
      image: (x: number, y: number, key: string) =>
        new Image().setPosition(x, y).setTexture(key),
    },
  };
  const rig = new FighterRig(scene as any, id, rigAssets(id));
  let now = 5000,
    casts = 0;
  seen.frames.length = 0;
  const play = (ms: number, pose: Partial<AnimationPose> = {}) => {
    for (const end = now + ms; now < end - 1e-6; now += STEP)
      rig.render(
        {
          hp: 100,
          speed: 0,
          angle: Math.PI / 2,
          dash: false,
          jump: false,
          skin: { skin: id + BY, stage: 1 },
          ambient: true,
          fighting: true,
          ...pose,
        },
        200,
        200,
        now,
        1,
      );
  };
  return {
    play,
    /** The player's own press, shown before the server answers. */
    press: (slot: number) =>
      rig.controller.windUp(
        slot === 3,
        now,
        CHARACTERS[id].skills[slot].cast * 1000,
      ),
    /** The server's charge, then its cast. */
    windUp: (slot: number, ms = CHARACTERS[id].skills[slot].cast * 1000) =>
      play(ms, { charging: true, chargingUlt: slot === 3 }),
    cast: (slot: number) =>
      rig.trigger(`skill${slot}` as "skill3", now, 650, ++casts),
    hurt: () => rig.trigger("hurt", now, 200, ++casts),
    now: () => now,
    frames: seen.frames as Frame[],
  };
}

/** How many times the motif came out, and for how long in all. */
function showings(frames: Frame[]) {
  const starts = frames.filter(
      ({ alpha }, i) => alpha > 0 && !(frames[i - 1]?.alpha > 0),
    ),
    shown = frames.filter(({ alpha }) => alpha > 0);
  return {
    times: starts.length,
    from: starts[0]?.now,
    ms: shown.length * STEP,
  };
}
/** The motif never jumps: the most its strength changes between two frames. */
const jump = (frames: Frame[]) =>
  Math.max(
    ...frames.slice(1).map(({ alpha }, i) => Math.abs(alpha - frames[i].alpha)),
  );
/** When the ultimate went off, its burst and ring thrown in that frame. */
const wentOff = (frames: Frame[]) => {
  const at = frames.filter((f) => f.wentOff);
  expect(frames.filter((f) => f.rings)).toEqual(at);
  expect(at.every((f) => f.rings === 1)).toBe(true);
  return at.map((f) => f.now);
};

const champions = Object.keys(CHARACTERS) as CharacterId[];
const windsUp = champions.filter((id) => CHARACTERS[id].skills[3].cast > 0);

describe("a motif answers its ultimate once", () => {
  it("has ultimates with a wind-up to check", () =>
    expect(windsUp.length).toBeGreaterThan(10));

  it.each(windsUp)("%s: from the wind-up through the cast", (id) => {
    const f = fight(id);
    f.play(200);
    const pressed = f.now();
    f.windUp(3);
    const cast = f.now();
    f.cast(3);
    f.play(3000);
    const { times, from, ms } = showings(f.frames);
    expect(times).toBe(1);
    expect(from! - pressed).toBeLessThan(3 * STEP);
    expect(ms).toBeGreaterThan(MOTIF_MS - 4 * STEP);
    expect(jump(f.frames)).toBeLessThan(0.15);
    // The burst, the ring and a Mythical's strike: once, with the cast.
    const off = wentOff(f.frames);
    expect(off).toHaveLength(1);
    expect(off[0]).toBeGreaterThan(cast);
  });

  it("stays out between the press and the server's answer", () => {
    // 0.15 s of wind-up on a 200 ms connection: the shown one ends first.
    const f = fight("cindrake");
    f.play(200);
    f.press(3);
    f.play(200);
    f.windUp(3);
    f.cast(3);
    f.play(3000);
    expect(showings(f.frames).times).toBe(1);
    expect(jump(f.frames)).toBeLessThan(0.15);
    expect(wentOff(f.frames)).toHaveLength(1);
  });

  it("stays out when a hit takes the cast's pose", () => {
    const f = fight("voltkit");
    f.windUp(3);
    f.hurt();
    f.cast(3);
    f.play(3000);
    expect(showings(f.frames).times).toBe(1);
    expect(showings(f.frames).ms).toBeGreaterThan(MOTIF_MS - 4 * STEP);
  });

  it.each(windsUp)("%s: fades out when the cast is called off", (id) => {
    const f = fight(id);
    f.windUp(3, CHARACTERS[id].skills[3].cast * 500);
    f.play(3000);
    const { times, ms } = showings(f.frames);
    expect(times).toBe(1);
    expect(ms).toBeLessThan(MOTIF_MS / 2);
    expect(jump(f.frames)).toBeLessThan(0.15);
    expect(wentOff(f.frames)).toEqual([]);
  });

  it("comes out again for the next ultimate", () => {
    const f = fight("voltkit");
    for (let i = 0; i < 2; i++) {
      f.windUp(3);
      f.cast(3);
      f.play(4000);
    }
    expect(showings(f.frames).times).toBe(2);
    expect(wentOff(f.frames)).toHaveLength(2);
  });

  it.each(champions.filter((id) => !windsUp.includes(id)))(
    "%s: after the flash, with no wind-up",
    (id) => {
      const f = fight(id);
      f.play(200);
      const cast = f.now();
      f.cast(3);
      f.play(3000);
      const { times, from } = showings(f.frames);
      expect(times).toBe(1);
      expect(from! - cast).toBeGreaterThan(400);
      expect(wentOff(f.frames)).toHaveLength(1);
    },
  );
});

describe("an ordinary skill with a wind-up", () => {
  it.each(
    champions.flatMap((id) =>
      CHARACTERS[id].skills.flatMap(({ name, cast }, slot) =>
        slot < 3 && cast > 0 ? [[id, name, slot] as const] : [],
      ),
    ),
  )("%s's %s brings no motif", (id, _, slot) => {
    const f = fight(id);
    f.press(slot);
    f.play(60);
    f.windUp(slot);
    f.cast(slot);
    f.play(3000);
    expect(showings(f.frames).times).toBe(0);
    expect(wentOff(f.frames)).toEqual([]);
  });
});
