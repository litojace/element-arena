import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CHARACTERS,
  type Ability,
  type Projectile,
  type Zone,
} from "@arena/shared";
import { CHAMPION_FX } from "../../apps/client/src/skill-fx";
import { elementKit } from "../../apps/client/src/skill-effects";
import { fxFor } from "../../apps/client/src/fx-engine";
import { mergeKits, type Shot } from "../../apps/client/src/fx-kits";
import { lit, litLasting } from "../../apps/client/src/skill-light/lit";
import { MOVE_LIGHTS } from "../../apps/client/src/skill-light/move-lights";
import type { Flash } from "../../apps/client/src/skill-light/move-light";
import { drawLetGo } from "../../apps/client/src/ultimate-fx/held";
import { lightsOn, setLightsOn } from "../../apps/client/src/skill-light/asked";
import { pool, withLamp } from "../../apps/client/src/skill-light/lamp";
import { lightTones } from "../../apps/client/src/skill-light/tones";
import { fakeScene } from "./ultimate-scene";

const MOVES = new Map<string, { ability: Ability; color: number }>(
  Object.values(CHARACTERS).flatMap(({ basic, skills, color }) =>
    [basic, ...skills].map((ability) => [ability.id, { ability, color }]),
  ),
);
afterEach(() => {
  vi.unstubAllGlobals();
  setLightsOn(undefined);
});

const FRAME = 1000 / 60;
const PHONE = {
  width: 844,
  height: 390,
  zoom: 1,
  midPoint: { x: 100, y: 100 },
};
/**
 * `id`'s moves drawn by nothing but their light, and how strong the strongest
 * light of a frame is: `frame` draws one.
 */
function lightOf(id: string) {
  const { scene, graphics } = fakeScene(),
    fx = fxFor(scene);
  Object.assign(scene.cameras, { main: PHONE });
  const none = () => undefined;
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
          projectile: { [id]: none },
          channel: { [id]: none },
          beam: { [id]: none },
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
/** Each frame's strongest light as `id`'s cast, impact or beam plays. */
function flashLight(id: string, moment: "cast" | "impact" | "beam") {
  const { kit, scene, ability, color, frame } = lightOf(id),
    frames: number[] = [],
    shot: Shot = (ms, draw) => {
      for (let t = 0; t < ms + FRAME; t += FRAME)
        frames.push(frame(() => draw(Math.min(1, t / ms))));
    };
  if (moment === "cast") kit.cast[id](scene, ability, 100, 100, 0, color, shot);
  else if (moment === "impact")
    kit.impact[id](scene, ability, 100, 100, color, shot);
  else kit.beam[id](scene, ability, 100, 100, 500, 100, color, shot);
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
/** What the server keeps for a second and then lets go: a shot, a channel, a
 * move that lasts. */
function keptLight(id: string, moment: "projectile" | "channel" | "lasting") {
  const { kit, scene, fx, g, ability, color, frame } = lightOf(id),
    at = Object.assign(() => ({ x: 100, y: 100 }), { id: "me" }),
    last = litLasting({ [id]: () => undefined })[id],
    began = fx.time,
    draw = (t: number) => {
      if (moment === "channel")
        kit.channel[id](g, ability, 100, 100, 0, color, t, at);
      else if (moment === "lasting")
        last(scene, {
          ...{ id: "me", x: 100, y: 100, other: { x: 300, y: 100 } },
          ...{ color, at },
        });
      else
        kit.projectile[id](
          g,
          {
            ...{ id: 7, x: 100 + t * 500, y: 100, ability, color },
            remaining: ability.range - t * 500,
          } as Projectile,
          t,
        );
    },
    frames: number[] = [];
  for (let t = 0; t < 1.6; t += FRAME / 1000) {
    fx.time = began + t * 1000;
    frames.push(
      frame(() => {
        if (t < 1) draw(t);
        drawLetGo(scene);
      }),
    );
  }
  return frames;
}
/** How much of the floor a move lights at its brightest: area by strength. */
function onFloor({ id, radius }: Ability) {
  const { cast, flight, impact, beam, channel, lasting, zone, strike } =
    MOVE_LIGHTS[id];
  return Math.max(
    ...[cast, flight, impact, beam, channel, lasting, zone, strike].map(
      (l) =>
        ((l?.r ?? radius * ((l as Flash)?.share ?? 1)) ** 2 || 0) *
        (l?.power ?? 0),
    ),
  );
}
/** Every light there is, frame by frame. */
const everyLight = () =>
  Object.entries(MOVE_LIGHTS).flatMap(([id, l]): [string, number[]][] => [
    ...(["cast", "impact", "beam"] as const)
      .filter((moment) => l[moment])
      .map((moment): [string, number[]] => [
        `${id} ${moment}`,
        flashLight(id, moment),
      ]),
    ...(l.flight
      ? [[`${id} flight`, keptLight(id, "projectile")] as [string, number[]]]
      : []),
    ...(["channel", "lasting"] as const)
      .filter((moment) => l[moment])
      .map((moment): [string, number[]] => [
        `${id} ${moment}`,
        keptLight(id, moment),
      ]),
    ...(l.zone || l.strike || l.glints
      ? [1, 0.6].map((share): [string, number[]] => [
          `${id} zone${share < 1 ? " cut short" : ""}`,
          zoneLight(id, share),
        ])
      : []),
  ]);

describe("the light of moves", () => {
  it("is on every move of every champion, and on nothing else", () => {
    expect(Object.keys(MOVE_LIGHTS).sort()).toEqual([...MOVES.keys()].sort());
  });

  it("is least on a basic attack, a small and brief touch", () => {
    for (const [champion, { basic, skills }] of Object.entries(CHARACTERS)) {
      const { cast, flight, impact } = MOVE_LIGHTS[basic.id],
        // Some skills only catch a glint: there is no less than that.
        others = skills.map(onFloor).filter((light) => light > 0);
      expect(onFloor(basic), champion).toBeLessThanOrEqual(
        Math.min(Infinity, ...others),
      );
      for (const l of [cast, flight, impact]) {
        expect(l?.r ?? 0, champion).toBeLessThanOrEqual(58);
        expect(l?.power ?? 0, champion).toBeLessThanOrEqual(0.35);
      }
      for (const l of [cast, impact])
        expect(l?.ms ?? 0, champion).toBeLessThanOrEqual(340);
    }
  });

  it("stays under Voltkit's cloud, which has light of its own", () => {
    setLightsOn(true);
    const { kit, scene, fx, ability, color } = lightOf("thunderstorm"),
      // How low its base ever hangs over a mark (thunderstorm.ts, LOW).
      cloud = 100 - 165;
    let top = Infinity;
    fx.glow = (_x, y, r, _color, _alpha, onFloor, stretchY = 1) => {
      if (!onFloor) top = Math.min(top, y - r * stretchY);
    };
    const shot: Shot = (_ms, draw) => {
      for (let k = 0; k <= 1; k += 0.05) draw(k);
    };
    kit.cast.thunderstorm(scene, ability, 100, 100, 0, color, shot);
    const born = fx.time / 1000,
      zone: Zone = {
        ...{ id: 7, owner: "me", x: 100, y: 100, radius: 90, born },
        ...{ until: born + ability.duration, nextTick: 0, ability, color },
      };
    for (let t = 0; t < ability.duration; t += FRAME / 1000) {
      fx.time = (born + t) * 1000;
      kit.zone.thunderstorm(
        { scene } as never,
        zone,
        t / ability.duration,
        born + t,
      );
      drawLetGo(scene);
    }
    expect(top).toBeLessThan(100);
    expect(top).toBeGreaterThan(cloud);
  });

  it("shines only at moments its move is drawn at", () => {
    const own = Object.assign({}, ...Object.values(CHAMPION_FX)),
      drawn = (id: string, moment: string) =>
        !!own[id]?.[moment] || !!(elementKit as any)[moment]?.[id];
    const never = Object.entries(MOVE_LIGHTS).flatMap(([id, l]) =>
      [
        ...(["cast", "impact", "beam", "channel", "lasting"] as const).filter(
          (moment) => l[moment] && !drawn(id, moment),
        ),
        ...(l.flight && !drawn(id, "projectile") ? ["flight"] : []),
        ...((l.zone || l.strike || l.glints) && !drawn(id, "zone")
          ? ["zone"]
          : []),
      ].map((moment) => `${id} ${moment}`),
    );
    expect(never).toEqual([]);
  });

  it("is on for every player, and can be left out to compare", () => {
    const page = (search: string, saved: string | null = null) => {
      vi.stubGlobal("location", { search });
      vi.stubGlobal("localStorage", { getItem: () => saved });
      setLightsOn(undefined);
      return lightsOn();
    };
    expect(page("")).toBe(true);
    expect(page("?light=0")).toBe(false);
    expect(page("", "off")).toBe(false);
    expect(page("?light=1", "off")).toBe(true);
    // Saved by those who tried it before it was on for all.
    expect(page("", "on")).toBe(true);
  });

  it("is on where storage is blocked", () => {
    vi.stubGlobal("location", { search: "" });
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
    });
    setLightsOn(undefined);
    expect(lightsOn()).toBe(true);
  });

  it("draws nothing of its own when left out", () => {
    setLightsOn(false);
    expect(flashLight("spark-dart", "impact")).toEqual([]);
    setLightsOn(true);
    expect(Math.max(...flashLight("spark-dart", "impact"))).toBeGreaterThan(0);
  });

  it("comes and goes over a few frames, never a blink", () => {
    setLightsOn(true);
    for (const [name, frames] of everyLight()) {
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

  it("stays on Low and with Reduce motion, for fewer pixels", () => {
    setLightsOn(true);
    const layers = (lavish: boolean) => {
      const { scene, fx, color } = lightOf("spark-dart");
      Object.defineProperty(fx, "lavish", { value: lavish });
      let glows = 0,
        tints = 0;
      fx.glow = () => void glows++;
      fx.soft = () => void tints++;
      withLamp(scene, "lightning", color, (lamp) =>
        pool(lamp, { x: 100, y: 100 }, 60, 1),
      );
      return { glows, tints };
    };
    expect(layers(true)).toEqual({ glows: 1, tints: 1 });
    expect(layers(false)).toEqual({ glows: 0, tints: 1 });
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
