import { afterEach, describe, expect, it } from "vitest";
import { CHARACTERS, type Ability, type Zone } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { mergeKits, type Shot } from "../../apps/client/src/fx-kits";
import { lit } from "../../apps/client/src/skill-light/lit";
import {
  MOVE_LIGHTS,
  type Flash,
} from "../../apps/client/src/skill-light/move-lights";
import { drawLetGo } from "../../apps/client/src/ultimate-fx/held";
import { setLightStrength } from "../../apps/client/src/skill-light/strength";
import { lightTones } from "../../apps/client/src/skill-light/tones";
import { fakeScene } from "./ultimate-scene";

const MOVES = new Map<string, { ability: Ability; color: number }>(
  Object.values(CHARACTERS).flatMap(({ basic, skills, color }) =>
    [basic, ...skills].map((ability) => [ability.id, { ability, color }]),
  ),
);
afterEach(() => setLightStrength(null));

const FRAME = 1000 / 60;
/**
 * `id`'s moves drawn by nothing but their light, and how strong the strongest
 * light of a frame is: `frame` draws one.
 */
function lightOf(id: string) {
  const { scene, graphics } = fakeScene(),
    fx = fxFor(scene),
    none = () => undefined;
  let strongest = 0;
  fx.glow = (_x, _y, _r, _color, alpha = 1) => {
    strongest = Math.max(strongest, alpha);
  };
  fx.soft = fx.glow as typeof fx.soft;
  return {
    ...MOVES.get(id)!,
    scene,
    fx,
    g: graphics(),
    kit: lit(
      mergeKits([
        {
          cast: { [id]: none },
          impact: { [id]: none },
          zone: { [id]: none },
        },
      ]),
    ),
    frame(draw: () => void) {
      strongest = 0;
      draw();
      return strongest;
    },
  };
}
/** Each frame's strongest light as `id`'s cast or impact plays. */
function flashLight(id: string, moment: "cast" | "impact") {
  const { kit, scene, ability, color, frame } = lightOf(id),
    frames: number[] = [],
    shot: Shot = (ms, draw) => {
      for (let t = 0; t < ms + FRAME; t += FRAME)
        frames.push(frame(() => draw(Math.min(1, t / ms))));
    };
  if (moment === "cast") kit.cast[id](scene, ability, 100, 100, 0, color, shot);
  else kit.impact[id](scene, ability, 100, 100, color, shot);
  return frames;
}
/** The same for a zone kept for `share` of its life, then let go. */
function zoneLight(id: string, share: number) {
  const { kit, scene, fx, g, ability, color, frame } = lightOf(id),
    { duration } = ability,
    born = fx.time / 1000,
    until = born + duration,
    z = { id: 7, owner: "me", x: 100, y: 100, radius: ability.radius || 60 },
    zone: Zone = { ...z, until, born, nextTick: 0, ability, color },
    frames: number[] = [];
  for (let t = 0; t < duration + 1.2; t += FRAME / 1000) {
    fx.time = (born + t) * 1000;
    frames.push(
      frame(() => {
        if (t < duration * share) kit.zone[id](g, zone, t / duration, born + t);
        drawLetGo(scene);
      }),
    );
  }
  return frames;
}
/** Every light there is, frame by frame. */
const everyLight = () =>
  Object.entries(MOVE_LIGHTS).flatMap(([id, l]) => {
    const zones =
      l.zone ||
      l.strike ||
      (l.glints && MOVES.get(id)!.ability.kind === "zone");
    return [
      ...(l.cast ? [[`${id} cast`, flashLight(id, "cast")] as const] : []),
      ...(l.impact
        ? [[`${id} impact`, flashLight(id, "impact")] as const]
        : []),
      ...(zones
        ? [
            [`${id} zone`, zoneLight(id, 1)] as const,
            [`${id} zone cut short`, zoneLight(id, 0.6)] as const,
          ]
        : []),
    ];
  });

describe("the light of moves", () => {
  it("names only moves the game has", () => {
    expect(Object.keys(MOVE_LIGHTS).filter((id) => !MOVES.has(id))).toEqual([]);
  });

  it("is off unless asked for", () => {
    expect(flashLight("spark-dart", "impact")).toEqual([]);
    setLightStrength("calm");
    expect(Math.max(...flashLight("spark-dart", "impact"))).toBeGreaterThan(0);
  });

  it("is stronger when rich than when calm", () => {
    const peak = (strength: string) => {
      setLightStrength(strength);
      return Math.max(...flashLight("static-lance", "impact"));
    };
    expect(peak("rich")).toBeGreaterThan(peak("calm"));
  });

  it("comes and goes over a few frames, never a blink", () => {
    setLightStrength("rich");
    const lights = everyLight();
    expect(lights.length).toBeGreaterThan(20);
    for (const [name, frames] of lights) {
      const peak = Math.max(...frames),
        most = Math.max(
          ...frames.slice(1).map((now, i) => Math.abs(now - frames[i])),
        );
      // Ended before it strikes, a zone may never have given any.
      if (!peak && name.endsWith("cut short")) continue;
      expect(peak, `${name}: seen`).toBeGreaterThan(0.05);
      expect(frames[0], `${name}: first frame`).toBeLessThan(0.05);
      expect(frames.at(-1), `${name}: last frame`).toBeLessThan(0.05);
      expect(most / peak, `${name}: one frame's change`).toBeLessThan(0.4);
    }
  });

  it("flashes for long enough to be a light, not a flicker", () => {
    const flashes = Object.entries(MOVE_LIGHTS).flatMap(([id, l]) =>
      [l.cast, l.impact, l.strike]
        .filter((f): f is Flash => !!f)
        .map((f) => ({ id, ms: f.ms })),
    );
    expect(flashes.filter(({ ms }) => ms < 150)).toEqual([]);
  });

  it("never lays red or violet on the floor, which reads as a warning", () => {
    for (const [id, { source }] of Object.entries(MOVE_LIGHTS)) {
      const { light, tint } = lightTones(source, MOVES.get(id)!.color);
      for (const color of [light, tint]) {
        const [r, g, b] = [16, 8, 0].map((shift) => (color >> shift) & 0xff);
        const warm = r > b,
          name = `${id}: #${color.toString(16).padStart(6, "0")}`;
        // Amber to gold keeps well over half its red in green; ice, more
        // green than red.
        if (warm) expect(g / r, name).toBeGreaterThan(0.55);
        else expect(g, name).toBeGreaterThan(r);
      }
    }
  });
});
