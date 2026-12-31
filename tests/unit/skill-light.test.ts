import { afterEach, describe, expect, it } from "vitest";
import { CHARACTERS, type Ability } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { mergeKits } from "../../apps/client/src/fx-kits";
import { lit } from "../../apps/client/src/skill-light/lit";
import {
  MOVE_LIGHTS,
  type Flash,
} from "../../apps/client/src/skill-light/move-lights";
import { setLightStrength } from "../../apps/client/src/skill-light/strength";
import { lightTones } from "../../apps/client/src/skill-light/tones";
import { fakeScene } from "./ultimate-scene";

const MOVES = new Map<string, { ability: Ability; color: number }>(
  Object.values(CHARACTERS).flatMap(({ basic, skills, color }) =>
    [basic, ...skills].map((ability) => [ability.id, { ability, color }]),
  ),
);
afterEach(() => setLightStrength(null));

/** The strongest light each frame gives, as `id`'s impact plays at 60 fps. */
function impactLight(id: string) {
  const { scene } = fakeScene(),
    fx = fxFor(scene),
    { ability, color } = MOVES.get(id)!,
    // The light alone: its drawing draws nothing.
    kit = lit(mergeKits([{ impact: { [id]: () => undefined } }]));
  let strongest = 0;
  fx.glow = (_x, _y, _r, _color, alpha = 1) => {
    strongest = Math.max(strongest, alpha);
  };
  fx.soft = fx.glow as typeof fx.soft;
  const frames: number[] = [];
  kit.impact[id](scene, ability, 100, 100, color, (ms, draw) => {
    for (let t = 0; t <= ms; t += 1000 / 60) {
      strongest = 0;
      draw(t / ms);
      frames.push(strongest);
    }
    strongest = 0;
    draw(1);
    frames.push(strongest);
  });
  return frames;
}

describe("the light of moves", () => {
  it("names only moves the game has", () => {
    expect(Object.keys(MOVE_LIGHTS).filter((id) => !MOVES.has(id))).toEqual([]);
  });

  it("is off unless asked for", () => {
    expect(impactLight("spark-dart")).toEqual([]);
    setLightStrength("calm");
    expect(Math.max(...impactLight("spark-dart"))).toBeGreaterThan(0);
  });

  it("is stronger when rich than when calm", () => {
    const peak = (strength: string) => {
      setLightStrength(strength);
      return Math.max(...impactLight("static-lance"));
    };
    expect(peak("rich")).toBeGreaterThan(peak("calm"));
  });

  it("comes and goes over a few frames, never a blink", () => {
    setLightStrength("rich");
    for (const [id, light] of Object.entries(MOVE_LIGHTS)) {
      if (!light.impact) continue;
      const frames = impactLight(id),
        peak = Math.max(...frames);
      expect(frames[0], `${id}: first frame`).toBeLessThan(0.05);
      expect(frames.at(-1), `${id}: last frame`).toBeLessThan(0.05);
      const most = Math.max(
        ...frames.slice(1).map((now, i) => Math.abs(now - frames[i])),
      );
      expect(most, `${id}: one frame's change`).toBeLessThan(peak * 0.75);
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
