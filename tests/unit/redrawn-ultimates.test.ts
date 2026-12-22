import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  kitAbility,
  RITES,
  ULT_SLOT,
  type Ability,
  type CharacterId,
  type Zone,
} from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import {
  drawWindup,
  drawZone,
  playImpact,
} from "../../apps/client/src/skill-effects";
import { SQ, type Pt } from "../../apps/client/src/ultimate-fx/solids";
import { solidAt } from "../../apps/client/src/ultimate-fx/sunlink";

/*
 * What an ultimate redrawn as a scene (ultimate-fx/) may never lose: the edge
 * of the floor it hits, at the server's own radius, whatever its size, the
 * graphics level or Reduce motion; and nothing white wide enough to hide who
 * stands in it.
 */
const AT: Pt = { x: 640, y: 360 };
const ALL_ROUND = Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2);
interface Drawn {
  /** The outlines stroked: how far out of (640, 360) on the floor, and where. */
  edges: { r: number; angle: number }[];
  /** Bright white rounds: how wide, and how solid. */
  white: { wide: number; alpha: number }[];
}
/** Anything callable, chainable and readable: a stand-in for Phaser objects. */
function deep(own: Record<string | symbol, unknown> = {}): any {
  return new Proxy(function () {}, {
    get: (_t, key) =>
      key in own ? own[key] : key === "then" ? undefined : deep(),
    apply: () => deep(),
  });
}
function fakeScene() {
  const drawn: Drawn = { edges: [], white: [] };
  const graphics = () => {
    let fill = { color: 0, alpha: 0 },
      line = 0;
    const g: any = new Proxy(
      {},
      {
        get: (_t, key) =>
          key === "scene"
            ? scene
            : (...a: number[]) => {
                if (key === "fillStyle") fill = { color: a[0], alpha: a[1] };
                if (key === "lineStyle") line = a[2];
                if (key === "strokeEllipse" && line >= 0.5)
                  for (const angle of ALL_ROUND)
                    drawn.edges.push({ r: a[2] / 2, angle });
                if (key === "strokePoints" && line >= 0.5)
                  for (const p of a[0] as unknown as Pt[]) {
                    const dx = p.x - AT.x,
                      dy = (p.y - AT.y) / SQ;
                    drawn.edges.push({
                      r: Math.hypot(dx, dy),
                      angle: Math.atan2(dy, dx),
                    });
                  }
                if (
                  (key === "fillEllipse" || key === "fillCircle") &&
                  fill.color === 0xffffff
                )
                  drawn.white.push({
                    wide: key === "fillCircle" ? a[2] * 2 : a[2],
                    alpha: fill.alpha,
                  });
                return g;
              },
      },
    );
    return g;
  };
  const scene: any = deep({
    events: {
      on: () => undefined,
      once: () => undefined,
      off: () => undefined,
    },
    add: deep({ graphics, image: () => deep() }),
    cameras: {
      main: deep({
        width: 1280,
        height: 720,
        zoom: 1,
        worldView: { x: 0, y: 0, width: 1280, height: 720, top: 0 },
      }),
    },
    tweens: { addCounter: () => undefined },
  });
  return { scene, graphics, drawn };
}

/** The shares of the way round with an edge drawn `r` out (within 1%). */
const shownAt = ({ edges }: Drawn, r: number) =>
  ALL_ROUND.filter((way) =>
    edges.some(
      (e) =>
        Math.abs(e.r - r) <= r * 0.01 &&
        Math.cos(e.angle - way) > Math.cos(Math.PI / 16 + 0.01),
    ),
  ).length / ALL_ROUND.length;

const LOOKS = {
  "every effect": {},
  "Low graphics": { density: 0.35 },
  "Reduce motion": { reduced: true },
};
const zoneOf = (ability: Ability, color: number): Zone =>
  ({
    id: 7,
    owner: "me",
    ability,
    ...AT,
    radius: ability.radius,
    color,
    created: 0,
    until: ability.duration,
  }) as unknown as Zone;

const REDRAWN: CharacterId[] = [
  "mystowl",
  "mossloth",
  "astrabun",
  "coilemur",
  "glacelle",
];
/** Each at its plain size and as every rite that widens it makes it. */
const SIZES = REDRAWN.flatMap((id) => {
  const plain = CHARACTERS[id].skills[ULT_SLOT],
    rites = RITES.filter((r) => r.skill === plain.id && r.mul?.radius);
  return [
    { name: plain.name, id, move: plain },
    ...rites.map((r) => ({
      name: `${plain.name}, ${r.name}`,
      id,
      move: kitAbility(id, [r.id], plain.id)!,
    })),
  ];
});

describe.each(Object.entries(LOOKS))("with %s", (_look, settings) => {
  it.each(SIZES)("$name shows the floor it hits", ({ id, move }) => {
    const { scene, graphics, drawn } = fakeScene(),
      { color } = CHARACTERS[id],
      shows = (when: string, draw: () => void) => {
        drawn.edges.length = 0;
        draw();
        expect(shownAt(drawn, move.radius), when).toBe(1);
      };
    const fx = fxFor(scene),
      { glow } = fx,
      began = fx.time;
    Object.assign(fx, settings, {
      glow(...a: Parameters<typeof glow>) {
        if (a[3] === 0xffffff)
          drawn.white.push({ wide: a[2] * 2, alpha: a[4] ?? 1 });
        return glow.apply(fx, a);
      },
    });
    if (move.cast > 0)
      for (const k of [0, 0.5, 1])
        shows(`winding up, ${k}`, () =>
          drawWindup(
            graphics(),
            move,
            400,
            AT.y,
            0,
            AT.x,
            AT.y,
            color,
            k,
            1000,
          ),
        );
    if (move.kind === "blink")
      shows("landing", () => playImpact(scene, move, AT.x, AT.y, color, false));
    else
      for (const k of [0, 0.07, 0.5, 0.9]) {
        // Mind Maze's walls stand on the edge once it has hit.
        if (id === "mystowl" && k * move.duration >= move.tickDelay!) break;
        // A second look as it comes: its edge may fade in, for a tenth.
        fx.time = began + Math.max(k * move.duration, k && 0.12) * 1000;
        const look = () =>
          drawZone(graphics(), zoneOf(move, color), k, fx.time, false);
        if (k) shows(`${k} of its time`, look);
        else look();
      }
    for (const spot of drawn.white)
      if (spot.alpha > 0.5) expect(spot.wide).toBeLessThanOrEqual(60);
  });
});

it("Sunlink's ribbon is half see-through all through its middle, so a fighter under it can be seen", () => {
  for (let t = 0.2; t <= 0.84; t += 0.02)
    expect(solidAt(t)).toBeLessThanOrEqual(0.56);
  // Solid where it is tied: to the yuzu and to the flower.
  expect(solidAt(0)).toBe(1);
  expect(solidAt(1)).toBe(1);
});
