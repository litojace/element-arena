import { describe, expect, it, vi } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  drawSkinFx,
  type FxContext,
} from "../../apps/client/src/skins/skin-fx";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import {
  previewUntailored,
  tailoredSkins,
} from "../../apps/client/src/skins/tailored/preview";
import { EPIC_SIGNATURES } from "../../apps/client/src/skins/epic-signature-fx";

const ids = Object.keys(CHARACTERS) as CharacterId[];
const angles = [Math.PI / 2, 0, Math.PI, -Math.PI / 2];

function frame(
  now: number,
  ambient: boolean,
  angle = Math.PI / 2,
  extra: Partial<FxContext> = {},
) {
  const commands: unknown[][] = [];
  const g: any = new Proxy(
    {},
    {
      get:
        (_t, k) =>
        (...args: unknown[]) => {
          commands.push([k, ...args]);
          return g;
        },
    },
  );
  const emit = vi.fn();
  const ctx = {
    g,
    under: g,
    emit,
    chance: () => true,
    x: 200,
    y: 174,
    headX: 200,
    headY: 120,
    sc: 1,
    now,
    dt: 1 / 60,
    angle,
    moving: false,
    dashing: false,
    hurt: false,
    defeated: false,
    greeting: false,
    celebrating: false,
    knockedOut: false,
    ultimate: false,
    ambient,
    ...extra,
  } as FxContext;
  return { ctx, commands, emit };
}
const finite = (commands: unknown[][]) =>
  commands.every((c) =>
    c
      .slice(1)
      .every((v) =>
        typeof v === "number"
          ? Number.isFinite(v)
          : Array.isArray(v)
            ? v.every((p: any) => Number.isFinite(p.x) && Number.isFinite(p.y))
            : true,
      ),
  );

/** How often Hồn Việt's gold glint is drawn at the collar in a frame. */
const collarGlints = (skin: string) => {
  const { ctx, commands } = frame(1000, true);
  drawSkinFx(ctx, { ...SKIN_ART[skin], trail: undefined }, 1);
  return commands.filter(([name, color], i) => {
    const [next, x] = commands[i + 1] ?? [];
    return (
      name === "fillStyle" &&
      color === 0xffe08a &&
      next === "fillCircle" &&
      x === ctx.x
    );
  }).length;
};

describe("Legendary signature effects", () => {
  it("gives each Legendary skin its own signature, and Epics only the small glint", () => {
    const legendary = CHAMPION_SKINS.filter((s) => s.rarity === "legendary");
    expect(legendary).toHaveLength(ids.length * 9);
    for (const s of legendary) {
      expect(SKIN_ART[s.id].signature, s.id).toBe(s.id);
      expect(EPIC_SIGNATURES[s.id], s.id).toBeDefined();
    }
    // No other skin carries a moving motif: on a busy court they read as
    // clutter, so they stay a Legendary mark.
    for (const [id, art] of Object.entries(SKIN_ART))
      if (art.signature)
        expect(
          legendary.map((s) => s.id),
          id,
        ).toContain(id);
    for (const s of CHAMPION_SKINS.filter((s) =>
      ["abyssal-expedition"].includes(s.collection as string),
    ))
      expect(SKIN_ART[s.id].detail, s.id).toBe("glint");
    const sigs = Object.values(EPIC_SIGNATURES);
    expect(sigs).toHaveLength(162);
    expect(new Set(sigs.map((s) => s.name)).size).toBe(162);
    expect(new Set(sigs.map((s) => s.draw)).size).toBe(162);
  });

  it("gives the new Epics no landing or victory of their own", () => {
    for (const s of CHAMPION_SKINS.filter((s) =>
      ["abyssal-expedition"].includes(s.collection as string),
    ))
      for (const moment of ["greeting", "celebrating"] as const) {
        const f = frame(3000, false, Math.PI / 2, { [moment]: true });
        drawSkinFx(f.ctx, { ...SKIN_ART[s.id], trail: undefined }, 1);
        expect(f.emit, `${s.id} ${moment}`).not.toHaveBeenCalled();
      }
  });

  it("stays within the drawing budget in every facing, compact when ambient is off", () => {
    for (const id of Object.keys(EPIC_SIGNATURES))
      for (const angle of angles)
        for (const now of [0, 333, 1250, 2900, 7400]) {
          const art = { ...SKIN_ART[id], trail: undefined };
          const low = frame(now, false, angle);
          drawSkinFx(low.ctx, art, 1);
          expect(low.commands.length, `${id} low`).toBeGreaterThan(0);
          expect(low.commands.length, `${id} low`).toBeLessThanOrEqual(20);
          expect(low.emit, `${id} low`).not.toHaveBeenCalled();
          expect(finite(low.commands), `${id} low`).toBe(true);
          const full = frame(now, true, angle);
          drawSkinFx(full.ctx, art, 1);
          expect(full.commands.length, `${id} full`).toBeLessThanOrEqual(40);
          expect(full.emit.mock.calls.length, `${id} full`).toBeLessThanOrEqual(
            1,
          );
          expect(finite(full.commands), `${id} full`).toBe(true);
        }
  });

  it("lets the firecrackers glow up and die down, never blink", () => {
    const POP = 0xfff36a,
      art = { ...SKIN_ART["voltkit-hua-yun"], trail: undefined },
      cast = frame(5000, true, Math.PI / 2, { ultimate: true });
    drawSkinFx(cast.ctx, art, 1);
    /** How bright each cracker's spark is: it is drawn after its tube. */
    const sparks = (now: number) => {
      cast.commands.length = 0;
      drawSkinFx({ ...cast.ctx, now, ultimate: false }, art, 1);
      const bright = new Map<number, number>();
      let tubes = 0;
      cast.commands.forEach(([name, color, alpha], i) => {
        if (name === "fillRect") tubes++;
        if (
          name === "fillStyle" &&
          color === POP &&
          cast.commands[i + 1]?.[0] === "fillTriangle"
        )
          bright.set(tubes, (alpha as number) ?? 1);
      });
      return bright;
    };
    // Frame by frame, while the string hangs there.
    const [from, to, step] = [5750, 6150, 1000 / 60];
    let before = sparks(from),
      seen = 0;
    for (let now = from + step; now < to; now += step) {
      const after = sparks(now);
      for (const cracker of new Set([...before.keys(), ...after.keys()]))
        expect(
          Math.abs((after.get(cracker) ?? 0) - (before.get(cracker) ?? 0)),
          `cracker ${cracker}, ${now.toFixed(0)} ms`,
        ).toBeLessThan(0.15);
      seen += after.size;
      before = after;
    }
    expect(seen).toBeGreaterThan(0);
  });

  it("animates", () => {
    for (const id of Object.keys(EPIC_SIGNATURES)) {
      const a = frame(400, true),
        b = frame(1170, true);
      drawSkinFx(a.ctx, SKIN_ART[id], 1);
      drawSkinFx(b.ctx, SKIN_ART[id], 1);
      expect(a.commands, id).not.toEqual(b.commands);
    }
  });

  it("swells for an ultimate with one burst in its own shape, then settles", () => {
    for (const id of Object.keys(EPIC_SIGNATURES)) {
      const art = { ...SKIN_ART[id], trail: undefined };
      const cast = frame(5000, true, Math.PI / 2, { ultimate: true });
      drawSkinFx(cast.ctx, art, 1);
      const shapes = cast.emit.mock.calls.map(([p]) => p.shape);
      expect(shapes, id).toContain("shock");
      expect(
        shapes.filter((s) => s === EPIC_SIGNATURES[id].burst).length,
        id,
      ).toBeGreaterThanOrEqual(6);
      expect(cast.emit.mock.calls.length, id).toBeLessThanOrEqual(14);
      // On the same Graphics, the motif is larger mid-swell and back to
      // normal once the swell is over.
      const again = (now: number) => {
        cast.commands.length = 0;
        drawSkinFx({ ...cast.ctx, now, ultimate: false }, art, 1);
        return JSON.stringify(cast.commands);
      };
      const fresh = (now: number) => {
        const f = frame(now, true);
        drawSkinFx(f.ctx, art, 1);
        return JSON.stringify(f.commands);
      };
      // Held back while the ultimate's flash passes (350 ms), then popping
      // in, held, then gone: the idle frame has none of the motif.
      expect(again(5200), id).toBe(fresh(5200));
      expect(again(5800), id).not.toBe(fresh(5800));
      expect(again(6850), id).not.toBe(fresh(6850));
      expect(again(7350), id).toBe(fresh(7350));
    }
  });

  it("gives only the Legendary Nova Vanguard suits a hero landing and a victory", () => {
    for (const id of Object.keys(EPIC_SIGNATURES)) {
      const legendary = id.endsWith("-nova-vanguard");
      // Sky Pirates, Hồn Việt, Stars & Stripes, Sun Dynasty and Wa no
      // Kokoro land and win over several frames (tested below).
      if (
        id.endsWith("-sky-pirates") ||
        id.endsWith("-hon-viet") ||
        id.endsWith("-stars-stripes") ||
        id.endsWith("-sun-dynasty") ||
        id.endsWith("-wa-no-kokoro") ||
        id.endsWith("-arirang") ||
        id.endsWith("-hua-yun") ||
        id.endsWith("-alma-mexicana")
      )
        continue;
      const art = { ...SKIN_ART[id], trail: undefined };
      // Ambient off: no idle particles, so every emission is the moment's.
      const land = frame(3000, false, Math.PI / 2, { greeting: true });
      drawSkinFx(land.ctx, art, 1);
      const landShapes = land.emit.mock.calls.map(([p]) => p.shape);
      const win = frame(3000, false, Math.PI / 2, { celebrating: true });
      drawSkinFx(win.ctx, art, 1);
      const winCalls = win.emit.mock.calls.map(([p]) => p);
      if (legendary) {
        expect(landShapes, id).toContain("beam");
        // The column of light rises behind the hero, never over its face.
        expect(
          land.emit.mock.calls.find(([p]) => p.shape === "beam")![0].behind,
          id,
        ).toBe(true);
        expect(landShapes, id).toContain("shock");
        expect(
          winCalls.filter((p) => p.shape === "star").length,
          id,
        ).toBeGreaterThanOrEqual(6);
        // Victory sparkles stay behind the fighter, off its face.
        expect(
          winCalls.every((p) => p.behind),
          id,
        ).toBe(true);
        // The motif is summoned for the moment, then leaves.
        const again = (now: number) => {
          land.commands.length = 0;
          drawSkinFx({ ...land.ctx, now, greeting: false }, art, 1);
          return JSON.stringify(land.commands);
        };
        const fresh = (now: number) => {
          const f = frame(now, false);
          drawSkinFx(f.ctx, art, 1);
          return JSON.stringify(f.commands);
        };
        expect(again(3600), id).not.toBe(fresh(3600));
        expect(again(5000), id).toBe(fresh(5000));
      } else {
        expect(land.emit, id).not.toHaveBeenCalled();
        expect(win.emit, id).not.toHaveBeenCalled();
      }
    }
  });

  it("lands Sky Pirates with an anchor and wins with a treasure chest, then clears", () => {
    for (const id of Object.keys(EPIC_SIGNATURES).filter((k) =>
      k.endsWith("-sky-pirates"),
    )) {
      const art = { ...SKIN_ART[id], trail: undefined };
      for (const [moment, ms, shape] of [
        ["greeting", 1100, "shock"],
        ["celebrating", 1400, "coin"],
      ] as const) {
        const f = frame(1000, false, Math.PI / 2, { [moment]: true });
        drawSkinFx(f.ctx, art, 1);
        const idle = frame(1000, false);
        drawSkinFx(idle.ctx, art, 1);
        // Drawn over the next frames: more on the layers than idle.
        expect(f.commands.length, `${id} ${moment}`).toBeGreaterThan(
          idle.commands.length,
        );
        // The anchor bites (or the chest opens) partway through.
        let shapes: string[] = [];
        for (let t = 1016; t < 1000 + ms; t += 16) {
          f.emit.mockClear();
          drawSkinFx({ ...f.ctx, now: t, [moment]: false }, art, 1);
          shapes = shapes.concat(f.emit.mock.calls.map(([p]) => p.shape));
          // Coins and dust stay behind the captain, off its face.
          for (const [p] of f.emit.mock.calls)
            if (p.shape === "coin" || p.shape === "puff")
              expect(p.behind, `${id} ${moment}`).toBe(true);
        }
        expect(shapes, `${id} ${moment}`).toContain(shape);
        // Afterwards the moment is gone: the frame matches an idle one.
        f.commands.length = 0;
        drawSkinFx(
          { ...f.ctx, now: 1000 + ms + 2000, [moment]: false },
          art,
          1,
        );
        const later = frame(1000 + ms + 2000, false);
        drawSkinFx(later.ctx, art, 1);
        expect(JSON.stringify(f.commands), `${id} ${moment}`).toBe(
          JSON.stringify(later.commands),
        );
      }
    }
  });

  it("keeps the champion's motif off the idle frame: idle light lives on the suit", () => {
    for (const id of Object.keys(EPIC_SIGNATURES)) {
      const art = { ...SKIN_ART[id], trail: undefined };
      for (const now of [0, 700, 2900]) {
        const idle = frame(now, false);
        drawSkinFx(idle.ctx, art, 1);
        // Compact: the Legendary aura (pool, gold rim, one comet) and the
        // suit's own light (emblem, seam pulse or brim glint).
        expect(idle.commands.length, id).toBeLessThanOrEqual(20);
        const summoned = frame(now + 400, false, Math.PI / 2, {});
        const cast = frame(now, false, Math.PI / 2, { ultimate: true });
        drawSkinFx(cast.ctx, art, 1);
        cast.commands.length = 0;
        drawSkinFx({ ...cast.ctx, now: now + 400, ultimate: false }, art, 1);
        drawSkinFx(summoned.ctx, art, 1);
        // The aura steps back to its rim then (a subset of its idle self),
        // so whatever the cast frame draws that idle does not is the motif.
        const idleSet = new Set(
          summoned.commands.map((c) => JSON.stringify(c)),
        );
        const motif = cast.commands.filter(
          (c) => !idleSet.has(JSON.stringify(c)),
        );
        expect(motif.length, id).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("leaves its own trail while moving, with particles that slow and fade in", () => {
    for (const id of Object.keys(EPIC_SIGNATURES)) {
      const f = frame(1000, false, 0, { moving: true });
      drawSkinFx(f.ctx, SKIN_ART[id], 1);
      const calls = f.emit.mock.calls.map(([p]) => p);
      expect(calls.length, id).toBeGreaterThan(0);
      // Behind the feet, and only one kind of trail (the generic one is off).
      expect(
        calls.some((p) => p.behind),
        id,
      ).toBe(true);
      expect(calls.length, id).toBeLessThanOrEqual(3);
      const still = frame(1000, false);
      drawSkinFx(still.ctx, SKIN_ART[id], 1);
      expect(still.emit, id).not.toHaveBeenCalled();
    }
  });

  it("never draws a negative size while a motif pops in and out", () => {
    const sizes: Record<string, number[]> = {
      fillCircle: [2],
      strokeCircle: [2],
      arc: [2],
      fillEllipse: [2, 3],
      strokeEllipse: [2, 3],
    };
    // Some 470,000 numbers: an expect for each took 85% of the test's time,
    // past its limit on a busy machine. The faults are gathered instead.
    const faults: string[] = [];
    for (const id of Object.keys(EPIC_SIGNATURES)) {
      const art = { ...SKIN_ART[id], trail: undefined };
      const cast = frame(1000, true, Math.PI / 2, { ultimate: true });
      drawSkinFx(cast.ctx, art, 1);
      for (let now = 1000; now < 3000; now += 40)
        for (const ambient of [true, false]) {
          cast.commands.length = 0;
          drawSkinFx({ ...cast.ctx, now, ambient, ultimate: false }, art, 1);
          for (const [k, ...args] of cast.commands)
            for (const i of sizes[k as string] ?? [])
              if (!((args[i] as number) >= 0))
                faults.push(`${id} ${k as string} @${now}: size ${args[i]}`);
          // Fading never pushes alpha out of range.
          for (const [k, ...args] of cast.commands)
            if (k === "fillStyle" || k === "lineStyle") {
              const al = args[k === "fillStyle" ? 1 : 2] as number | undefined;
              if (al !== undefined && !(al >= 0 && al <= 1.0001))
                faults.push(`${id} ${k as string} @${now}: alpha ${al}`);
            }
        }
    }
    expect(faults).toEqual([]);
  });

  it("lands Stars & Stripes on a Walk-of-Fame star and wins with fireworks, then clears", () => {
    for (const id of Object.keys(EPIC_SIGNATURES).filter((k) =>
      k.endsWith("-stars-stripes"),
    )) {
      const art = { ...SKIN_ART[id], trail: undefined };
      for (const [moment, ms] of [
        ["greeting", 1300],
        ["celebrating", 1900],
      ] as const) {
        const f = frame(1000, false, Math.PI / 2, { [moment]: true });
        drawSkinFx(f.ctx, art, 1);
        // The Walk-of-Fame star and the fireworks are the whole moment:
        // neither brings Nova's column of light, shock ring or star fan.
        const shapes = f.emit.mock.calls.map(([p]) => p.shape);
        expect(shapes, `${id} ${moment}`).not.toContain("beam");
        expect(shapes, `${id} ${moment}`).not.toContain("shock");
        expect(shapes, `${id} ${moment}`).not.toContain("star");
        f.commands.length = 0;
        drawSkinFx({ ...f.ctx, now: 1000 + ms * 0.5, [moment]: false }, art, 1);
        const mid = f.commands.length;
        const idle = frame(1000 + ms * 0.5, false);
        drawSkinFx(idle.ctx, art, 1);
        expect(mid, `${id} ${moment}`).toBeGreaterThan(idle.commands.length);
        expect(finite(f.commands), `${id} ${moment}`).toBe(true);
        f.commands.length = 0;
        drawSkinFx(
          { ...f.ctx, now: 1000 + ms + 2000, [moment]: false },
          art,
          1,
        );
        const later = frame(1000 + ms + 2000, false);
        drawSkinFx(later.ctx, art, 1);
        expect(JSON.stringify(f.commands), `${id} ${moment}`).toBe(
          JSON.stringify(later.commands),
        );
      }
    }
  });

  it("lands Wa no Kokoro in a ring of lanterns and wins with a hanabi, then clears", () => {
    for (const id of Object.keys(EPIC_SIGNATURES).filter((k) =>
      k.endsWith("-wa-no-kokoro"),
    )) {
      const art = { ...SKIN_ART[id], trail: undefined };
      for (const [moment, ms] of [
        ["greeting", 1300],
        ["celebrating", 1900],
      ] as const) {
        const f = frame(1000, false, Math.PI / 2, { [moment]: true });
        drawSkinFx(f.ctx, art, 1);
        const calls = f.emit.mock.calls.map(([p]) => p);
        // Landing throws sakura petals behind the feet; neither moment
        // brings Nova's column of light.
        expect(
          calls.map((p) => p.shape),
          `${id} ${moment}`,
        ).not.toContain("beam");
        if (moment === "greeting") {
          expect(calls.length, id).toBeGreaterThanOrEqual(5);
          expect(
            calls.every((p) => p.behind && p.shape === "leaf"),
            id,
          ).toBe(true);
        }
        // Midway the moment draws more than an idle frame, in finite numbers.
        for (const at of [0.15, 0.5, 0.9]) {
          f.commands.length = 0;
          drawSkinFx(
            { ...f.ctx, now: 1000 + ms * at, [moment]: false },
            art,
            1,
          );
          const mid = f.commands.length;
          const idle = frame(1000 + ms * at, false);
          drawSkinFx(idle.ctx, art, 1);
          expect(mid, `${id} ${moment} ${at}`).toBeGreaterThan(
            idle.commands.length,
          );
          expect(finite(f.commands), `${id} ${moment} ${at}`).toBe(true);
        }
        // Then it is gone.
        f.commands.length = 0;
        drawSkinFx(
          { ...f.ctx, now: 1000 + ms + 2000, [moment]: false },
          art,
          1,
        );
        const later = frame(1000 + ms + 2000, false);
        drawSkinFx(later.ctx, art, 1);
        expect(JSON.stringify(f.commands), `${id} ${moment}`).toBe(
          JSON.stringify(later.commands),
        );
      }
    }
  });

  it("lands Arirang on a bojagi and wins with sangmo ribbons, then clears", () => {
    for (const id of Object.keys(EPIC_SIGNATURES).filter((k) =>
      k.endsWith("-arirang"),
    )) {
      const art = { ...SKIN_ART[id], trail: undefined };
      for (const [moment, ms] of [
        ["greeting", 1300],
        ["celebrating", 1900],
      ] as const) {
        const f = frame(1000, false, Math.PI / 2, { [moment]: true });
        drawSkinFx(f.ctx, art, 1);
        const calls = f.emit.mock.calls.map(([p]) => p);
        // Landing throws confetti in the five colours behind the feet; neither moment
        // brings Nova's column of light.
        expect(
          calls.map((p) => p.shape),
          `${id} ${moment}`,
        ).not.toContain("beam");
        if (moment === "greeting") {
          expect(calls.length, id).toBeGreaterThanOrEqual(5);
          expect(
            calls.every((p) => p.behind && p.shape === "confetti"),
            id,
          ).toBe(true);
        }
        // Midway the moment draws more than an idle frame, in finite numbers.
        for (const at of [0.15, 0.5, 0.9]) {
          f.commands.length = 0;
          drawSkinFx(
            { ...f.ctx, now: 1000 + ms * at, [moment]: false },
            art,
            1,
          );
          const mid = f.commands.length;
          const idle = frame(1000 + ms * at, false);
          drawSkinFx(idle.ctx, art, 1);
          expect(mid, `${id} ${moment} ${at}`).toBeGreaterThan(
            idle.commands.length,
          );
          expect(finite(f.commands), `${id} ${moment} ${at}`).toBe(true);
        }
        // Then it is gone.
        f.commands.length = 0;
        drawSkinFx(
          { ...f.ctx, now: 1000 + ms + 2000, [moment]: false },
          art,
          1,
        );
        const later = frame(1000 + ms + 2000, false);
        drawSkinFx(later.ctx, art, 1);
        expect(JSON.stringify(f.commands), `${id} ${moment}`).toBe(
          JSON.stringify(later.commands),
        );
      }
    }
  });

  it("lands Hua Yun on a paper-cut and wins with a silk dragon, then clears", () => {
    for (const id of Object.keys(EPIC_SIGNATURES).filter((k) =>
      k.endsWith("-hua-yun"),
    )) {
      const art = { ...SKIN_ART[id], trail: undefined };
      for (const [moment, ms] of [
        ["greeting", 1300],
        ["celebrating", 1900],
      ] as const) {
        const f = frame(1000, false, Math.PI / 2, { [moment]: true });
        drawSkinFx(f.ctx, art, 1);
        const calls = f.emit.mock.calls.map(([p]) => p);
        // Landing throws red and gold confetti behind the feet; neither moment
        // brings Nova's column of light.
        expect(
          calls.map((p) => p.shape),
          `${id} ${moment}`,
        ).not.toContain("beam");
        if (moment === "greeting") {
          expect(calls.length, id).toBeGreaterThanOrEqual(5);
          expect(
            calls.every((p) => p.behind && p.shape === "confetti"),
            id,
          ).toBe(true);
        }
        // Midway the moment draws more than an idle frame, in finite numbers.
        for (const at of [0.15, 0.5, 0.9]) {
          f.commands.length = 0;
          drawSkinFx(
            { ...f.ctx, now: 1000 + ms * at, [moment]: false },
            art,
            1,
          );
          const mid = f.commands.length;
          const idle = frame(1000 + ms * at, false);
          drawSkinFx(idle.ctx, art, 1);
          expect(mid, `${id} ${moment} ${at}`).toBeGreaterThan(
            idle.commands.length,
          );
          expect(finite(f.commands), `${id} ${moment} ${at}`).toBe(true);
        }
        // Then it is gone.
        f.commands.length = 0;
        drawSkinFx(
          { ...f.ctx, now: 1000 + ms + 2000, [moment]: false },
          art,
          1,
        );
        const later = frame(1000 + ms + 2000, false);
        drawSkinFx(later.ctx, art, 1);
        expect(JSON.stringify(f.commands), `${id} ${moment}`).toBe(
          JSON.stringify(later.commands),
        );
      }
    }
  });

  it("lands Alma Mexicana in marigolds and wins with papel picado, then clears", () => {
    for (const id of Object.keys(EPIC_SIGNATURES).filter((k) =>
      k.endsWith("-alma-mexicana"),
    )) {
      const art = { ...SKIN_ART[id], trail: undefined };
      for (const [moment, ms] of [
        ["greeting", 1300],
        ["celebrating", 1900],
      ] as const) {
        const f = frame(1000, false, Math.PI / 2, { [moment]: true });
        drawSkinFx(f.ctx, art, 1);
        const calls = f.emit.mock.calls.map(([p]) => p);
        // Landing throws marigold petals behind the feet; neither moment
        // brings Nova's column of light.
        expect(
          calls.map((p) => p.shape),
          `${id} ${moment}`,
        ).not.toContain("beam");
        if (moment === "greeting") {
          expect(calls.length, id).toBeGreaterThanOrEqual(5);
          expect(
            calls.every((p) => p.behind && p.shape === "leaf"),
            id,
          ).toBe(true);
        }
        // Midway the moment draws more than an idle frame, in finite numbers.
        for (const at of [0.15, 0.5, 0.9]) {
          f.commands.length = 0;
          drawSkinFx(
            { ...f.ctx, now: 1000 + ms * at, [moment]: false },
            art,
            1,
          );
          const mid = f.commands.length;
          const idle = frame(1000 + ms * at, false);
          drawSkinFx(idle.ctx, art, 1);
          expect(mid, `${id} ${moment} ${at}`).toBeGreaterThan(
            idle.commands.length,
          );
          expect(finite(f.commands), `${id} ${moment} ${at}`).toBe(true);
        }
        // Then it is gone.
        f.commands.length = 0;
        drawSkinFx(
          { ...f.ctx, now: 1000 + ms + 2000, [moment]: false },
          art,
          1,
        );
        const later = frame(1000 + ms + 2000, false);
        drawSkinFx(later.ctx, art, 1);
        expect(JSON.stringify(f.commands), `${id} ${moment}`).toBe(
          JSON.stringify(later.commands),
        );
      }
    }
  });

  it("lands Sun Dynasty on a mosaic sun and wins with a winged sunrise, then clears", () => {
    for (const id of Object.keys(EPIC_SIGNATURES).filter((k) =>
      k.endsWith("-sun-dynasty"),
    )) {
      const art = { ...SKIN_ART[id], trail: undefined };
      for (const [moment, ms] of [
        ["greeting", 1300],
        ["celebrating", 1900],
      ] as const) {
        const f = frame(1000, false, Math.PI / 2, { [moment]: true });
        drawSkinFx(f.ctx, art, 1);
        // Landing throws gold sand behind the feet; neither moment brings
        // Nova's column of light.
        const shapes = f.emit.mock.calls.map(([p]) => p.shape);
        expect(shapes, `${id} ${moment}`).not.toContain("beam");
        if (moment === "greeting") {
          expect(shapes.length, id).toBeGreaterThan(0);
          expect(
            f.emit.mock.calls.every(([p]) => p.behind),
            id,
          ).toBe(true);
        }
        f.commands.length = 0;
        drawSkinFx({ ...f.ctx, now: 1000 + ms * 0.5, [moment]: false }, art, 1);
        const mid = f.commands.length;
        const idle = frame(1000 + ms * 0.5, false);
        drawSkinFx(idle.ctx, art, 1);
        expect(mid, `${id} ${moment}`).toBeGreaterThan(idle.commands.length);
        expect(finite(f.commands), `${id} ${moment}`).toBe(true);
        f.commands.length = 0;
        drawSkinFx(
          { ...f.ctx, now: 1000 + ms + 2000, [moment]: false },
          art,
          1,
        );
        const later = frame(1000 + ms + 2000, false);
        drawSkinFx(later.ctx, art, 1);
        expect(JSON.stringify(f.commands), `${id} ${moment}`).toBe(
          JSON.stringify(later.commands),
        );
      }
    }
  });

  it("lands Hồn Việt on a Đông Sơn drum and wins with rising lanterns, then clears", () => {
    for (const id of Object.keys(EPIC_SIGNATURES).filter((k) =>
      k.endsWith("-hon-viet"),
    )) {
      const art = { ...SKIN_ART[id], trail: undefined };
      for (const [moment, ms] of [
        ["greeting", 1200],
        ["celebrating", 1800],
      ] as const) {
        const f = frame(1000, false, Math.PI / 2, { [moment]: true });
        drawSkinFx(f.ctx, art, 1);
        // The landing throws petals off the drum, behind the champion.
        if (moment === "greeting") {
          const petals = f.emit.mock.calls.map(([p]) => p);
          expect(petals.length, id).toBeGreaterThanOrEqual(5);
          expect(
            petals.every((p) => p.behind && p.shape === "leaf"),
            id,
          ).toBe(true);
        }
        // Midway the moment draws more than an idle frame.
        f.commands.length = 0;
        drawSkinFx({ ...f.ctx, now: 1000 + ms * 0.4, [moment]: false }, art, 1);
        const mid = f.commands.length;
        const idle = frame(1000 + ms * 0.4, false);
        drawSkinFx(idle.ctx, art, 1);
        expect(mid, `${id} ${moment}`).toBeGreaterThan(idle.commands.length);
        expect(finite(f.commands), `${id} ${moment}`).toBe(true);
        // Afterwards the frame matches an idle one.
        f.commands.length = 0;
        drawSkinFx(
          { ...f.ctx, now: 1000 + ms + 2000, [moment]: false },
          art,
          1,
        );
        const later = frame(1000 + ms + 2000, false);
        drawSkinFx(later.ctx, art, 1);
        expect(JSON.stringify(f.commands), `${id} ${moment}`).toBe(
          JSON.stringify(later.commands),
        );
      }
    }
  });

  it("wears a Legendary aura at rest: a gold rim with a comet, its collection's marks in full", () => {
    const GOLD = 0xffbf3c;
    const rimOf = (commands: unknown[][]) =>
      commands.some(([k, , c]) => k === "lineStyle" && c === GOLD);
    const marks: Record<string, string> = {};
    for (const id of Object.keys(EPIC_SIGNATURES)) {
      const art = { ...SKIN_ART[id], trail: undefined };
      for (const angle of angles) {
        const low = frame(900, false, angle);
        drawSkinFx(low.ctx, art, 1);
        // Every graphics level shows the tier: the rim and a comet's head.
        expect(rimOf(low.commands), `${id} low`).toBe(true);
        expect(
          low.commands.some(
            ([k, c, a]) =>
              k === "fillStyle" && c === 0xffffff && (a as number) > 0.9,
          ),
          `${id} low`,
        ).toBe(true);
        const full = frame(900, true, angle);
        drawSkinFx(full.ctx, art, 1);
        expect(rimOf(full.commands), `${id} full`).toBe(true);
        // In full, more on the layers than compact: marks, glints, back light.
        expect(full.commands.length, id).toBeGreaterThan(
          low.commands.length + 8,
        );
      }
      // The marks are the collection's own: same within a collection
      // (the first mark's outline), different across them.
      const full = frame(900, true);
      drawSkinFx(full.ctx, art, 1);
      const first = full.commands.find(
        ([k, p]) => k === "fillPoints" && Array.isArray(p),
      );
      const outline = ((first?.[1] ?? []) as { x: number; y: number }[])
        .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
        .join(" ");
      const collection = id.slice(id.indexOf("-") + 1);
      marks[collection] ??= outline;
      expect(marks[collection], id).toBe(outline);
    }
    expect(new Set(Object.values(marks)).size).toBe(Object.keys(marks).length);
    // The aura is a function of time only: two fighters at the same moment
    // draw it the same, and it moves.
    const a = frame(1234, true),
      b = frame(1234, true),
      c = frame(2100, true);
    const art = { ...SKIN_ART["voltkit-hon-viet"], trail: undefined };
    drawSkinFx(a.ctx, art, 1);
    drawSkinFx(b.ctx, art, 1);
    drawSkinFx(c.ctx, art, 1);
    expect(a.commands).toEqual(b.commands);
    expect(a.commands).not.toEqual(c.commands);
  });

  it("steps the aura back to its rim while the ultimate's motif is out", () => {
    for (const id of Object.keys(EPIC_SIGNATURES)) {
      const art = { ...SKIN_ART[id], trail: undefined };
      const cast = frame(1000, true, Math.PI / 2, { ultimate: true });
      drawSkinFx(cast.ctx, art, 1);
      cast.commands.length = 0;
      drawSkinFx({ ...cast.ctx, now: 1800, ultimate: false }, art, 1);
      // Still the gold rim under the motif.
      expect(
        cast.commands.some(([k, , c]) => k === "lineStyle" && c === 0xffbf3c),
        id,
      ).toBe(true);
    }
  });

  it("glints at the collar only where Hồn Việt has a medallion there", () => {
    const honViet = tailoredSkins().filter((s) => s.endsWith("-hon-viet"));
    expect(honViet).not.toEqual([]);
    for (const skin of honViet) {
      expect(collarGlints(skin), skin).toBe(0);
      previewUntailored(skin, true);
      expect(collarGlints(skin), `${skin}, as it was`).toBe(1);
      previewUntailored(skin, false);
    }
  });

  it("draws nothing for a defeated fighter", () => {
    for (const id of Object.keys(EPIC_SIGNATURES)) {
      const f = frame(500, true, Math.PI / 2, { defeated: true });
      drawSkinFx(f.ctx, { ...SKIN_ART[id], trail: undefined }, 1);
      expect(f.commands).toEqual([]);
      expect(f.emit).not.toHaveBeenCalled();
    }
  });
});
