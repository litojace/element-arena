import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CHARACTERS, type Ability } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { shotOn } from "../../apps/client/src/fx-kits";
import {
  drawLasting,
  moveHits,
  REDRAWN,
  skillFxKit as kit,
} from "../../apps/client/src/skill-fx";
import { fakeScene } from "./ultimate-scene";

/** Every colour a move is painted with, all its moments played in `color`. */
function paintsOf(a: Ability, color: number) {
  const { scene, graphics, paints } = fakeScene();
  const fx = fxFor(scene);
  fx.setFighters(new Map([["me", { x: 300, y: 300 }]]));
  const g = graphics(),
    at = fx.follow("me"),
    shot = shotOn(scene),
    owned = { id: 1, owner: "me", ability: a, color };
  for (const k of [0.2, 0.6, 1]) {
    kit.windup[a.id]?.(g, a, 300, 300, 0, 500, 300, color, k, 900 * k, at);
    kit.channel[a.id]?.(g, a, 300, 300, 0, color, 900 * k, at);
    kit.projectile[a.id]?.(
      g,
      {
        ...{ ...owned, x: 400, y: 300, vx: a.speed, vy: 0 },
        remaining: a.range * (1 - k),
      } as never,
      900 * k,
    );
    kit.zone[a.id]?.(
      g,
      {
        ...{ ...owned, x: 500, y: 300, radius: a.radius },
        ...{ remaining: a.duration * (1 - k), born: 0, until: a.duration },
      } as never,
      k,
      900 * k,
    );
  }
  kit.cast[a.id]?.(scene, a, 300, 300, 0, color, shot, at);
  kit.impact[a.id]?.(scene, a, 500, 300, color, shot);
  kit.beam[a.id]?.(scene, a, 300, 300, 600, 300, color, shot);
  moveHits[a.id]?.(scene, 500, 300, color, shot);
  drawLasting(scene, a, {
    ...{ id: "me", x: 300, y: 300, color, at },
    other: { x: 500, y: 300 },
  });
  return new Set(paints);
}
const channels = (c: number) => [c >> 16, (c >> 8) & 255, c & 255];

describe("a redrawn move takes the colour its fighter's skin gives it", () => {
  const moves = Object.values(CHARACTERS)
    .flatMap((c) => [c.basic, ...c.skills] as Ability[])
    .filter((a) => REDRAWN.has(a.id));

  // Epic and Mythical skins recolour their wearer's moves. Glacelle's four
  // were drawn in fixed blues, so her pink skins had blue ice (22 Dec).
  it.each(moves.map((a) => [a.id, a] as const))("%s", (_id, a) => {
    const red = paintsOf(a, 0xff2020),
      blue = [...paintsOf(a, 0x2020ff)].filter((c) => !red.has(c));
    // How blue it gets that it wasn't in red: a tint too faint doesn't count.
    const bluest = Math.max(
      0,
      ...blue.map((c) => channels(c)[2] - channels(c)[0]),
    );
    expect(bluest).toBeGreaterThan(40);
  });
});

describe("a match hands every moment of a move its fighter's own colour", () => {
  const scene = readFileSync(
    new URL("../../apps/client/src/battle/arena-scene.ts", import.meta.url),
    "utf8",
  );
  /** What the scene passes to one of the kits, up to the call's end. */
  const call = (name: string) =>
    scene.slice(scene.indexOf(`kit.${name}(`)).split(");")[0];

  // Frost Breath and the ring of Frost Bloom stayed blue on Glacelle's pink
  // skins: a wind-up and a held breath took the champion's colour (22 Dec).
  it.each([
    "drawChannel",
    "drawWindup",
    "drawLasting",
    "holdKindled",
    "holdRodLine",
  ])("%s", (name) => {
    expect(call(name)).toContain("moveColorOf(serverPlayer)");
  });
  it("the lines a caster holds (tethers.ts)", () => {
    const tethers = readFileSync(
      new URL("../../apps/client/src/battle/tethers.ts", import.meta.url),
      "utf8",
    );
    const colours = tethers.match(/color: [^\n]+/g) ?? [];
    expect(colours).toHaveLength(2);
    for (const own of colours) expect(own).toBe("color: moveColorOf(caster),");
  });
  it("holdPin: the quill standing by whoever it pins is its thrower's", () => {
    expect(call("holdPin")).toContain("moveColorOf(by)");
  });
});
