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
  playBeam,
  playImpact,
} from "../../apps/client/src/skill-effects";
import type { Pt } from "../../apps/client/src/ultimate-fx/solids";
import { drawLetGo } from "../../apps/client/src/ultimate-fx/held";
import { solidAt } from "../../apps/client/src/ultimate-fx/sunlink";
import { SNOW } from "../../apps/client/src/ultimate-fx/storm-shapes";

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
  /** How high each wall's face stands (solids.ts `wallPiece`). */
  walls: number[];
  /** Straight lines drawn: a lane's edges. */
  lines: { from: Pt; to: Pt }[];
  /** Whiteout's snow lying or blown over the floor, each piece's outline. */
  snow: Pt[][];
}
/** Anything callable, chainable and readable: a stand-in for Phaser objects. */
function deep(own: Record<string | symbol, unknown> = {}): any {
  return new Proxy(function () {}, {
    get: (_t, key) =>
      key in own ? own[key] : key === "then" ? undefined : deep(),
    apply: () => deep(),
  });
}
/** What plays over a time, as the scene's tweens are asked for it. */
interface Tween {
  duration: number;
  onUpdate: (tween: { getValue(): number }) => void;
}
/** A point of an edge, by how far off the area's middle it is. */
const from = (dx: number, dy: number) => ({
  r: Math.hypot(dx, dy),
  angle: Math.atan2(dy, dx),
});
function fakeScene() {
  const tweens: Tween[] = [];
  const drawn: Drawn = { edges: [], white: [], walls: [], lines: [], snow: [] };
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
                if (key === "lineBetween" && line >= 0.5)
                  drawn.lines.push({
                    from: { x: a[0], y: a[1] },
                    to: { x: a[2], y: a[3] },
                  });
                if (key === "strokeEllipse" && line >= 0.5)
                  for (const angle of ALL_ROUND)
                    drawn.edges.push(
                      from(
                        (Math.cos(angle) * a[2]) / 2,
                        (Math.sin(angle) * a[3]) / 2,
                      ),
                    );
                if (key === "fillPoints") {
                  const outline = a[0] as unknown as Pt[],
                    [, b, top] = outline;
                  if (fill.color === SNOW) drawn.snow.push(outline);
                  if (b.x === top.x) drawn.walls.push(b.y - top.y);
                }
                if (key === "strokePoints" && line >= 0.5)
                  for (const p of a[0] as unknown as Pt[])
                    drawn.edges.push(from(p.x - AT.x, p.y - AT.y));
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
        midPoint: { x: 640, y: 360 },
      }),
    },
    tweens: { addCounter: (tween: Tween) => void tweens.push(tween) },
  });
  /** Draws what plays as it is `ms` after it began, not only its start. */
  const drawAt = (ms: number) => {
    for (const { duration, onUpdate } of tweens)
      onUpdate({ getValue: () => Math.min(1, ms / duration) });
  };
  return { scene, graphics, drawn, drawAt };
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

  it("Skyline Lance shows both edges of its lane, all its length", () => {
    const { scene, graphics, drawn } = fakeScene(),
      move = CHARACTERS.halcyra.skills[ULT_SLOT],
      { color } = CHARACTERS.halcyra,
      /** How far off its middle a line runs the whole way to `long`. */
      lanes = (long: number) =>
        drawn.lines
          .filter(({ from, to }) => to.x - from.x === long && from.y === to.y)
          .map(({ from }) => from.y);
    Object.assign(fxFor(scene), settings);
    for (const k of [0.2, 1]) {
      drawn.lines.length = 0;
      drawWindup(graphics(), move, 100, AT.y, 0, 900, AT.y, color, k, 1000);
      const seen = lanes(move.range);
      expect(Math.max(...seen) - Math.min(...seen), `at ${k}`).toBe(
        move.radius * 2,
      );
    }
    drawn.lines.length = 0;
    playBeam(scene, move, 100, AT.y, 900, AT.y, color, false);
    // Stopped short, the whole lane it warned of still fades as one.
    const seen = lanes(move.range);
    expect(Math.max(...seen) - Math.min(...seen)).toBe(move.radius * 2);
  });

  it.each([undefined, "Avalanche"])(
    "Landslide shows its whole blast (%s)",
    (name) => {
      const plain = CHARACTERS.wombolder.skills[ULT_SLOT],
        rite = RITES.find((r) => r.name === name),
        move = rite ? kitAbility("wombolder", [rite.id], plain.id)! : plain,
        { scene, drawn, drawAt } = fakeScene();
      Object.assign(fxFor(scene), settings);
      if (rite) expect(move.explosion).toBeGreaterThan(plain.explosion!);
      playImpact(scene, move, AT.x, AT.y, CHARACTERS.wombolder.color, false);
      // Its edge may fade in, for a tenth.
      drawAt(120);
      expect(shownAt(drawn, move.explosion!)).toBe(1);
    },
  );
});

it("Sunlink's ribbon is half see-through all through its middle, so a fighter under it can be seen", () => {
  for (let t = 0.2; t <= 0.84; t += 0.02)
    expect(solidAt(t)).toBeLessThanOrEqual(0.56);
  // Solid where it is tied: to the yuzu and to the flower.
  expect(solidAt(0)).toBe(1);
  expect(solidAt(1)).toBe(1);
});

// Its stone slide starts on the first snapshot without the zone and thuds
// 0.32 s later (skill-sounds): the walls go with the zone, not a clock.
it("Mind Maze's walls stand as long as its zone, and are flush 0.32 s after it, however soon it ends", () => {
  const move = CHARACTERS.mystowl.skills[ULT_SLOT],
    { color } = CHARACTERS.mystowl;
  for (const ends of [move.duration, move.tickDelay! + 0.25]) {
    const { scene, graphics, drawn } = fakeScene(),
      fx = fxFor(scene),
      began = fx.time,
      /** The tallest wall drawn `s` seconds into the zone. */
      tallest = (s: number) => {
        drawn.walls.length = 0;
        fx.time = began + s * 1000;
        if (s < ends)
          drawZone(
            graphics(),
            zoneOf(move, color),
            s / move.duration,
            fx.time,
            false,
          );
        drawLetGo(scene);
        return Math.max(0, ...drawn.walls);
      };
    const frames = Array.from({ length: 90 }, (_, i) => {
      const s = i / 60;
      return { s, high: tallest(s) };
    });
    const at = (s: number) => frames.find((f) => f.s >= s)!.high;
    expect(at(ends - 0.03)).toBeGreaterThan(20);
    expect(at(ends + 0.05)).toBeGreaterThan(15);
    expect(at(ends + 0.2)).toBeGreaterThan(3);
    expect(at(ends + 0.35)).toBeLessThan(1);
    expect(at(ends + 0.65)).toBe(0);
  }
});

it.each(Object.entries(LOOKS))(
  "Whiteout's gusts thin to a thread over a fighter, with %s",
  (_look, settings) => {
    const move = CHARACTERS.glacelle.skills[ULT_SLOT],
      { color } = CHARACTERS.glacelle;
    /** How thick the snow is, at its thickest, within `reach` of AT. */
    const thickest = (reach: number, fighters: Pt[]) => {
      const { scene, graphics, drawn } = fakeScene(),
        fx = fxFor(scene),
        began = fx.time;
      Object.assign(fx, { reduced: false, density: 1 }, settings);
      fx.setFighters(new Map(fighters.map((at, i) => [String(i), at])));
      for (let s = 0; s < move.duration; s += 0.05) {
        fx.time = began + s * 1000;
        drawZone(
          graphics(),
          zoneOf(move, color),
          s / move.duration,
          fx.time,
          !!fx.reduced,
        );
        drawLetGo(scene);
      }
      // An outline runs along one side and back along the other.
      return Math.max(
        0,
        ...drawn.snow.flatMap((o) =>
          o
            .slice(0, o.length / 2)
            .map((p, i) => ({ p, q: o[o.length - 1 - i] }))
            .filter(({ p }) => Math.hypot(p.x - AT.x, p.y - AT.y) < reach)
            .map(({ p, q }) => Math.hypot(p.x - q.x, p.y - q.y)),
        ),
      );
    };
    expect(thickest(30, [AT])).toBeLessThan(2);
    expect(thickest(120, [])).toBeGreaterThan(4);
  },
);
