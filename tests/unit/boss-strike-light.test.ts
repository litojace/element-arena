// The light a boss's strike throws on the floor: only once it has struck, and
// never where another warning lies (boss-skills/strike-light.ts).
import { afterEach, describe, expect, it, vi } from "vitest";
import type { RaidWarning } from "../../packages/shared/src/raid";
import type { RaidBossId } from "../../packages/shared/src/raid-roster";
import { followOf } from "../../apps/client/src/boss-skills/kit/follow";
import {
  clearOfWarnings,
  lightStrikes,
  seamLight,
} from "../../apps/client/src/boss-skills/strike-light";
import { fxFor } from "../../apps/client/src/fx-engine";
import { setLightsOn } from "../../apps/client/src/skill-light/asked";
import { BOSS_LIGHTS } from "../../apps/client/src/skill-light/boss-lights";
import { lightTones } from "../../apps/client/src/skill-light/tones";
import { fakeScene } from "./ultimate-scene";

afterEach(() => {
  setLightsOn(undefined);
  vi.unstubAllGlobals();
});
/** Plays on Low or High, as picked in Settings. */
const playOn = (level: "low" | "high") =>
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => (key === "ea-graphics" ? level : null),
    setItem: () => {},
    removeItem: () => {},
  });

const FRAME = 1 / 60,
  STRUCK_AT = 10;
const warning = (over: Partial<RaidWarning> = {}): RaidWarning => ({
  id: 1,
  kind: "slam",
  x: 100,
  y: 100,
  tx: 100,
  ty: 100,
  radius: 200,
  at: STRUCK_AT,
  startedAt: STRUCK_AT - 1,
  ...over,
});
const EVERY = Object.entries(BOSS_LIGHTS).flatMap(([boss, attacks]) =>
  Object.entries(attacks).map(([kind, light]) => ({
    boss: boss as RaidBossId,
    kind: kind as RaidWarning["kind"],
    light,
  })),
);

/** The strongest light of each frame, from half a second before an attack
 * lands to a second after, `next` warning on the floor too. */
function lightOf(
  boss: RaidBossId,
  kind: RaidWarning["kind"],
  next?: RaidWarning,
  body = 0,
  over: Partial<RaidWarning> = {},
) {
  const { scene } = fakeScene(),
    fx = fxFor(scene),
    bodies = ["one", "two"].map((id) => ({ id, raidBoss: true })),
    colors = new Set<number>(),
    frames: number[] = [];
  Object.assign(scene.cameras, {
    main: { width: 844, height: 390, zoom: 1, midPoint: { x: 100, y: 100 } },
  });
  let strongest = 0,
    widest = 0;
  const seen = (color: number, alpha = 1) => {
    colors.add(color);
    strongest = Math.max(strongest, alpha);
  };
  fx.broadGlow = (_x, _y, r, color, alpha) => {
    widest = Math.max(widest, r);
    seen(color, alpha);
  };
  const own = warning({ kind, ...over });
  for (let i = -30; i < 60; i++) {
    const age = i * FRAME,
      time = STRUCK_AT + age,
      warnings = [own, next].filter(
        (w) => w && w.at > time && (w.startedAt ?? 0) <= time,
      ),
      state = {
        time,
        phase: "playing",
        players: bodies,
        raid: { boss, seed: 1, warnings },
      } as never,
      cast = { ...own, age: 0, angle: 0 };
    followOf(fx, bodies[body].id).landings.follow(
      state,
      i < 0 ? [] : [cast],
      time,
      () => 1.5,
    );
    strongest = 0;
    fx.time = time * 1000;
    lightStrikes(scene, state, bodies[body] as never);
    for (const hit of followOf(fx, bodies[body].id).landings.now()) {
      const seams = seamLight(hit, state);
      if (seams) seen(seams.color, seams.strength);
    }
    frames.push(strongest);
  }
  return {
    before: frames.slice(0, 30),
    after: frames.slice(30),
    colors,
    widest,
  };
}

describe("the light of a boss's strikes", () => {
  it.each(EVERY)(
    "comes once $kind has struck, swells and goes",
    ({ boss, kind }) => {
      setLightsOn(true);
      const { before, after } = lightOf(boss, kind),
        peak = Math.max(...after),
        steps = after.slice(1).map((now, i) => Math.abs(now - after[i]));
      expect(Math.max(...before), "while it winds up").toBe(0);
      expect(after[0], "first frame").toBeLessThan(0.05);
      expect(peak, "seen").toBeGreaterThan(0.1);
      expect(after.at(-1), "gone").toBe(0);
      expect(Math.max(...steps) / peak, "one frame's change").toBeLessThan(0.4);
      // Up once and down once: a single light, not a flicker.
      const top = after.indexOf(peak);
      expect(after.slice(0, top + 1)).toEqual(
        after.slice(0, top + 1).sort((a, b) => a - b),
      );
      expect(after.slice(top)).toEqual(after.slice(top).sort((a, b) => b - a));
    },
  );

  it("gives none where the next warning lies already", () => {
    setLightsOn(true);
    const next = warning({ id: 2, at: 12, startedAt: 9, x: 350, tx: 350 });
    expect(Math.max(...lightOf("grumblecrag", "slam", next).after)).toBe(0);
  });

  it("makes way for a warning that comes, and doesn't come back", () => {
    setLightsOn(true);
    const at = STRUCK_AT + 0.3,
      { after } = lightOf(
        "grumblecrag",
        "slam",
        warning({ id: 2, startedAt: STRUCK_AT + 0.1, at }),
      ),
      frame = (s: number) => Math.round(s / FRAME);
    expect(Math.max(...after.slice(0, frame(0.1)))).toBeGreaterThan(0.05);
    expect(Math.max(...after.slice(frame(0.1 + 0.15) + 1))).toBe(0);
  });

  it("is left alone by a warning that doesn't reach into it", () => {
    const at = { x: 100, y: 100, radius: 50 },
      lane = { x: 400, y: 0, tx: 400, ty: 400, radius: 60, at: 12 };
    expect(clearOfWarnings(at, [warning({ ...lane, startedAt: 9 })], 10)).toBe(
      1,
    );
    // The lane's ends are far off, its middle is not.
    expect(
      clearOfWarnings(
        { ...at, x: 320 },
        [warning({ ...lane, startedAt: 9 })],
        10,
      ),
    ).toBe(0);
  });

  it("waits for a dive to come down, and lies where it does", () => {
    setLightsOn(true);
    const { lands } = BOSS_LIGHTS.emberwing!["dive-bomb"]!,
      far = { tx: 820 },
      { after } = lightOf("emberwing", "dive-bomb", undefined, 0, far),
      down = lands!({ ...warning(far), age: 0, angle: 0 } as never);
    expect(down).toMatchObject({ x: 820, after: 0.3 });
    expect(Math.max(...after.slice(0, Math.floor(0.3 / FRAME)))).toBe(0);
    expect(Math.max(...after)).toBeGreaterThan(0.1);
  });

  it("is out fast where it lights the cracks: dark ones are safe again", () => {
    setLightsOn(true);
    const { after } = lightOf("grumblecrag", "slam"),
      at = (s: number) => after[Math.round(s / FRAME)];
    expect(at(0.3) / Math.max(...after)).toBeLessThan(0.5);
    expect(at(0.5)).toBe(0);
  });

  it("is smaller on Low where the attack leaves less room for it", () => {
    setLightsOn(true);
    const smaller = EVERY.filter(({ light }) => light.onLow);
    expect(smaller).not.toHaveLength(0);
    for (const { boss, kind, light } of smaller) {
      const [low, high] = (["low", "high"] as const).map((level) => {
        playOn(level);
        return lightOf(boss, kind).widest;
      });
      expect(low / high, kind).toBeCloseTo(light.onLow!, 2);
    }
  });

  it("is each twin's own color", () => {
    setLightsOn(true);
    const [fizz, crackle] = [0, 1].map(
      (body) => lightOf("storm-twins", "thunderclap", undefined, body).colors,
    );
    expect([...fizz].some((color) => crackle.has(color))).toBe(false);
  });

  it("can be left out to compare", () => {
    setLightsOn(false);
    expect(Math.max(...lightOf("grumblecrag", "slam").after)).toBe(0);
  });

  it("is never red or violet, which reads as a warning", () => {
    for (const { kind, light } of EVERY)
      for (const color of light.colors) {
        const tones = lightTones(light.source, color);
        for (const tone of [tones.light, tones.tint]) {
          const [r, g, b] = [16, 8, 0].map((shift) => (tone >> shift) & 0xff),
            name = `${kind}: #${tone.toString(16).padStart(6, "0")}`;
          if (r > b) expect(g / r, name).toBeGreaterThan(0.55);
          else expect(g, name).toBeGreaterThan(r);
        }
      }
  });
});
