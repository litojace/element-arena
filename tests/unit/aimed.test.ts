import { describe, expect, it, vi } from "vitest";
import { CHARACTERS, type Ability, type CharacterId } from "@arena/shared";
import { fighterDepth } from "../../apps/client/src/battle/scene-draw";
import { aimedLayer, shotLayer } from "../../apps/client/src/fx-bits/aimed";
import {
  proportioned,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { inBackOf } from "../../apps/client/src/fx-bits/around";
import { fxFor, type Fx } from "../../apps/client/src/fx-engine";
import type { G } from "../../apps/client/src/fx-kits";
import { drawLasting, skillFxKit } from "../../apps/client/src/skill-fx";
import { fakeScene } from "./ultimate-scene";

type Pt = { x: number; y: number };
const ME = { x: 200, y: 300 },
  UP = -Math.PI / 2;

/** A layer that notes every point drawn on it. */
function noting(scene: unknown) {
  const drawn: Pt[] = [];
  const g: G = new Proxy({} as G, {
    get: (_t, key) =>
      key === "scene"
        ? scene
        : (...a: unknown[]) => {
            // Copied: leaf() writes over one list for every leaf.
            if (Array.isArray(a[0]))
              drawn.push(...(a[0] as Pt[]).map((p) => ({ ...p })));
            else if (/^(fill|stroke)(Circle|Ellipse)$/.test(String(key)))
              drawn.push({ x: a[0] as number, y: a[1] as number });
            return g;
          },
  });
  return { g, drawn };
}

/** A battle whose layer over the fighters is noted. */
function battle() {
  const { scene } = fakeScene(),
    fx = fxFor(scene),
    over = noting(scene);
  Object.defineProperty(fx, "solid", { value: over.g });
  // Her paws, blade and gills are close about her middle.
  const at = Object.assign(() => ME, {
    id: "me",
    // As the rig puts it: grown or drawn in with its part of the body.
    part: (part: CreaturePart, ax: number, ay: number) => {
      const [x, y] = proportioned(part, ax, ay);
      return { x: ME.x + (x - 100) * 0.35, y: ME.y + (y - 118) * 0.35 };
    },
  });
  return { scene, fx, drawn: over.drawn, at };
}
/** What of it lies on their head, not beside or past it. */
const onHead = (drawn: Pt[]) =>
  drawn.filter((p) => Math.hypot(p.x - ME.x, p.y - (ME.y - 12)) < 13);

const shot = (ability: Ability, flown: number, way: number) => ({
  id: 3,
  owner: "me",
  ability,
  color: 0x88aaff,
  x: ME.x + Math.cos(way) * flown,
  y: ME.y + Math.sin(way) * flown,
  vx: Math.cos(way) * 600,
  vy: Math.sin(way) * 600,
  remaining: ability.range - flown,
});

const OURS: CharacterId[] = [
  "voltkit",
  "coilemur",
  "cindrake",
  "pyranda",
  "lumoth",
  "sunbara",
  "tidefin",
  "glacelle",
  "auralynx",
  "halcyra",
  "mystowl",
  "astrabun",
];
const moves = OURS.flatMap((id) => {
  const { basic, skills } = CHARACTERS[id];
  return [basic, ...skills].map((a) => [a.id, a] as const);
});

/** What leaves the crown of the head or the tail: nearest from behind. */
const FROM_NEAR_SIDE = [
  ...["kindle", "yuzu-toss", "warm-spring"],
  ...["ember-lob", "chestnut-mortar", "hot-coals"],
];
const fromFarSide = moves.filter(([id]) => !FROM_NEAR_SIDE.includes(id));

describe("a move aimed away from the camera", () => {
  const over = (fx: Fx, layer: G) => layer === fx.solid;

  it("goes behind its caster, and over them any other way", () => {
    const { fx } = battle();
    for (const way of [UP, UP - 0.8, UP + 0.8])
      expect(over(fx, aimedLayer(fx, ME, way))).toBe(false);
    for (const way of [0, Math.PI, Math.PI / 2])
      expect(over(fx, aimedLayer(fx, ME, way))).toBe(true);
    expect(fx.standDepth(inBackOf(ME.y))).toBeLessThan(fighterDepth(ME.y));
  });

  it("comes over the rest once it has flown clear of them", () => {
    const { fx } = battle(),
      quill = CHARACTERS.halcyra.basic;
    expect(over(fx, shotLayer(fx, shot(quill, 40, UP)))).toBe(false);
    expect(over(fx, shotLayer(fx, shot(quill, 200, UP)))).toBe(true);
    expect(over(fx, shotLayer(fx, shot(quill, 40, 0)))).toBe(true);
  });

  it.each(moves)("%s leaves the back of their head clear", (id, ability) => {
    const { scene, fx, drawn, at } = battle();
    skillFxKit.cast[id]?.(
      scene,
      ability,
      ME.x,
      ME.y,
      UP,
      0x88aaff,
      (_ms, draw) => [0, 0.1, 0.25, 0.5, 0.8].forEach(draw),
      at,
    );
    for (const flown of [0, 12, 30, 60, 90])
      skillFxKit.projectile[id]?.(fx.solid, shot(ability, flown, UP), 5000);
    expect(onHead(drawn)).toEqual([]);
  });

  it.each(fromFarSide)(
    "%s lights nothing over it as it leaves",
    (id, ability) => {
      const { scene, fx, at } = battle(),
        glow = vi.spyOn(fx, "glow"),
        // What stands behind them is under them, light and all.
        behind = new Set<unknown[]>(),
        among = fx.lightsStandingAt.bind(fx);
      vi.spyOn(fx, "lightsStandingAt").mockImplementation((y, draw) => {
        const before = glow.mock.calls.length;
        among(y, draw);
        if (y < ME.y)
          glow.mock.calls.slice(before).forEach((c) => behind.add(c));
      });
      skillFxKit.cast[id]?.(
        scene,
        ability,
        ME.x,
        ME.y,
        UP,
        0x88aaff,
        (_ms, draw) => [0.1, 0.25, 0.5].forEach(draw),
        at,
      );
      // On the floor a glow lies under every fighter.
      const lit = glow.mock.calls
        .filter((call) => !call[5] && !behind.has(call))
        .map(([x, y, radius]) => ({ x, y, radius }))
        .filter((l) => Math.hypot(l.x - ME.x, l.y - (ME.y - 12)) < l.radius);
      expect(lit).toEqual([]);
    },
  );
});

describe("Gill Siphon toward the camera", () => {
  const siphon = CHARACTERS.tidefin.skills[0];
  it.each([-70, 0, 70])("keeps off his face, the foe %i px across", (dx) => {
    const { scene, fx, drawn, at } = battle();
    fx.time = 2000;
    const other = { x: ME.x + dx, y: ME.y + 110 };
    expect(
      drawLasting(scene, siphon, { id: "me", ...ME, other, color: 1, at }),
    ).toBe(true);
    expect(onHead(drawn)).toEqual([]);
  });
});
