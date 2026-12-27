import { describe, expect, it, vi } from "vitest";
import {
  CHARACTERS,
  ULT_SLOT,
  type CharacterId,
  type Zone,
} from "@arena/shared";
import { fighterDepth } from "../../apps/client/src/battle/scene-draw";
import { inBackOf, inFrontOf } from "../../apps/client/src/fx-bits/around";
import { fxFor } from "../../apps/client/src/fx-engine";
import { CHESTNUT_STORM } from "../../apps/client/src/ultimate-fx/chestnut-storm";
import { standHidingNoOne } from "../../apps/client/src/ultimate-fx/fighter-spots";
import { moonWindup } from "../../apps/client/src/ultimate-fx/full-moon";
import { mindMaze } from "../../apps/client/src/ultimate-fx/mind-maze";
import { SQ } from "../../apps/client/src/ultimate-fx/solids";
import { SUNFIRE_PILLAR } from "../../apps/client/src/ultimate-fx/sunfire-pillar";
import { THUNDERSTORM } from "../../apps/client/src/ultimate-fx/thunderstorm";
import { WRAITH_HUNT } from "../../apps/client/src/ultimate-fx/wraith-hunt";
import { fakeScene } from "./ultimate-scene";

/** A fighter's middle at every height within one step of the floor's layers. */
const HEIGHTS = Array.from({ length: 16 }, (_, i) => 300 + i);
const storm = CHARACTERS.pyranda.skills[ULT_SLOT];

/**
 * Every piece `draw` stands on the floor, or lays over everyone: its depth and
 * its shapes.
 */
function stoodPieces(draw: (scene: any) => void) {
  const { scene, lines, outlines, ellipses, circles } = fakeScene(),
    fx = fxFor(scene),
    pieces: { depth: number; from: number[] }[] = [],
    begins = (depth: number) =>
      void pieces.push({
        depth,
        from: [lines, outlines, ellipses, circles].map((all) => all.length),
      }),
    stand = fx.stand.bind(fx),
    over = fx.solid,
    picture = fx.picture.bind(fx);
  vi.spyOn(fx, "stand").mockImplementation((y) => {
    begins(fx.standDepth(y));
    return stand(y);
  });
  vi.spyOn(fx, "solid", "get").mockImplementation(() => {
    begins(Infinity);
    return over;
  });
  // A picture lies at a depth of its own; what comes next is not on it.
  vi.spyOn(fx, "picture").mockImplementation((place) => {
    const layer = pieces.at(-1)?.depth ?? 0;
    begins(place.depth);
    picture(place);
    begins(layer);
  });
  draw(scene);
  return pieces.map(({ depth, from }, i) => {
    const next = pieces[i + 1]?.from,
      own = <T>(all: T[], n: number) => all.slice(from[n], next?.[n]);
    return {
      depth,
      lines: own(lines, 0),
      outlines: own(outlines, 1),
      round: [...own(ellipses, 2), ...own(circles, 3)],
    };
  });
}
type Piece = ReturnType<typeof stoodPieces>[number];

/** Whether a filled shape of this piece runs over (x, y). */
function covers({ outlines, round }: Piece, x: number, y: number) {
  const inside = (path: { x: number; y: number }[]) => {
    let odd = false;
    path.forEach((p, i) => {
      const q = path[(i || path.length) - 1];
      if (
        p.y > y !== q.y > y &&
        x < ((q.x - p.x) * (y - p.y)) / (q.y - p.y) + p.x
      )
        odd = !odd;
    });
    return odd;
  };
  return (
    outlines.some(inside) ||
    round.some(
      ([cx, cy, w, h]) =>
        ((x - cx) / (w / 2)) ** 2 + ((y - cy) / (h / 2)) ** 2 < 1,
    )
  );
}

/** How high a shape is, top to bottom. */
const high = (outline: { y: number }[]) =>
  Math.max(...outline.map((p) => p.y)) - Math.min(...outline.map((p) => p.y));

describe("what goes behind a fighter does so wherever they stand", () => {
  it("each side of a fighter is that side at every height", () => {
    const fx = fxFor(fakeScene().scene);
    for (const y of HEIGHTS) {
      expect(fx.standDepth(inBackOf(y))).toBeLessThan(fighterDepth(y));
      expect(fx.standDepth(inFrontOf(y))).toBeGreaterThan(fighterDepth(y));
    }
  });

  it.each(HEIGHTS)("Pyranda's burrs go up behind her head, at %i", (y) => {
    const pieces = stoodPieces((scene) =>
      CHESTNUT_STORM.cast(
        scene,
        storm,
        400,
        y,
        -Math.PI / 2,
        0xff8800,
        (_ms, draw) => [0.2, 0.4, 0.6].forEach(draw),
      ),
    );
    expect(pieces.length).toBeGreaterThan(0);
    for (const { depth } of pieces) expect(depth).toBeLessThan(fighterDepth(y));
  });

  it.each(HEIGHTS)("a burr falls behind whoever it falls on, at %i", (y) => {
    const z = {
      id: 4,
      owner: "me",
      ability: storm,
      color: 0xff8800,
      x: 400,
      y,
      radius: storm.explosion ?? 105,
      born: 0,
      until: 1,
    } as unknown as Zone;
    const pieces = stoodPieces((scene) =>
      CHESTNUT_STORM.zone({ scene } as any, z, 0.5, 500),
    );
    expect(pieces.length).toBeGreaterThan(0);
    for (const { depth } of pieces) expect(depth).toBeLessThan(fighterDepth(y));
  });
});

describe("nothing tall hides whoever stands behind it", () => {
  const X = 400,
    zoneOf = (id: CharacterId, y: number) => {
      const ability = CHARACTERS[id].skills[ULT_SLOT];
      return {
        id: 4,
        owner: "me",
        ability,
        color: 0xff8800,
        x: X,
        y,
        radius: ability.radius || ability.explosion || 105,
        born: 0,
        until: ability.duration || 1,
        nextTick: 0.5,
      } as unknown as Zone;
    },
    // Each at the moment its tall part is over a fighter that far behind it.
    tall: [string, number, (scene: any, y: number) => void][] = [
      [
        "Cindrake's pillar",
        190,
        (scene, y) =>
          SUNFIRE_PILLAR.zone(
            { scene } as any,
            zoneOf("cindrake", y),
            0.5,
            1500,
          ),
      ],
      [
        "Pyranda's falling burr",
        190,
        (scene, y) =>
          CHESTNUT_STORM.zone(
            { scene } as any,
            zoneOf("pyranda", y),
            0.72,
            500,
          ),
      ],
      [
        "Duskveil's wraith",
        60,
        (scene, y) =>
          WRAITH_HUNT.zone({ scene } as any, zoneOf("duskveil", y), 0.5, 1500),
      ],
      [
        "Mystowl's great eye",
        190,
        (scene, y) => mindMaze({ scene } as any, zoneOf("mystowl", y), 0.5),
      ],
      [
        "Astrabun's falling moon",
        260,
        (scene, y) =>
          moonWindup(
            { scene } as any,
            CHARACTERS.astrabun.skills[ULT_SLOT],
            X,
            y - 200,
            Math.PI / 2,
            X,
            y,
            0xffaaff,
            0.86,
          ),
      ],
    ];

  it.each(tall)("%s", (_name, behind, draw) => {
    for (const y of HEIGHTS) {
      const foot = y + behind,
        face = [X, y - 20] as const,
        over = (known: boolean) =>
          stoodPieces((scene) => {
            if (known) fxFor(scene).setFighters(new Map([["me", { x: X, y }]]));
            draw(scene, foot);
          }).filter(
            (piece) => covers(piece, ...face) && piece.depth > fighterDepth(y),
          );
      // It does run over them: only knowing they are there keeps it off.
      expect(over(false).length).toBeGreaterThan(0);
      expect(over(true)).toEqual([]);
    }
  });

  it("Cindrake's pillar stands in the middle of its lava", () => {
    for (const progress of [0.3, 0.5, 0.7]) {
      const zone = zoneOf("cindrake", 400),
        { scene, pictures } = fakeScene();
      SUNFIRE_PILLAR.zone({ scene } as any, zone, progress, 1500);
      const feet = pictures.filter((p) => p.frame.startsWith("footing"));
      expect(feet).toHaveLength(1);
      const [foot] = feet,
        xs = foot.corners.map((p) => p.x);
      expect(foot.x).toBe(X);
      // Its base is round, about a quarter of the radius from back to front.
      const lowest = Math.max(...foot.corners.map((p) => p.y));
      expect(Math.abs(lowest - zone.radius * 0.25 - 400)).toBeLessThan(8);
      expect(Math.min(...xs)).toBeGreaterThan(X - zone.radius);
      expect(Math.max(...xs)).toBeLessThan(X + zone.radius);
    }
  });

  it("Cindrake's pillar changes places with a fighter it does not touch", () => {
    const zone = zoneOf("cindrake", 400),
      inFront: number[][] = [];
    for (let dx = -120; dx <= 120; dx += 12)
      for (let dy = -130; dy <= 90; dy += 10) {
        const at = { x: X + dx, y: zone.y + dy },
          body = [-20, 0, 20].flatMap((x) =>
            [-44, -22, 0, 18].map((y) => [at.x + x, at.y + y] as const),
          );
        for (const piece of stoodPieces((scene) => {
          fxFor(scene).setFighters(new Map([["foe", at]]));
          SUNFIRE_PILLAR.zone({ scene } as any, zone, 0.25, 1500);
        }))
          if (
            piece.depth > fighterDepth(at.y) &&
            piece.outlines.some((o) => high(o) > 300) &&
            body.some((p) => covers(piece, ...p))
          )
            inFront.push([dx, dy]);
      }
    expect(inFront).toEqual([]);
  });

  it("gives way only to those it would cover, and goes behind them all", () => {
    const over = { left: 380, right: 420, top: 100, bottom: 500 },
      stands = (...at: [number, number][]) =>
        standHidingNoOne(
          at.map(([x, y]) => ({ x, y })),
          500,
          over,
        );
    expect(stands()).toBe(500);
    expect(stands([300, 300], [400, 40], [400, 600])).toBe(500);
    expect(stands([400, 300], [410, 200])).toBe(inBackOf(200));
  });
});

describe("a caster's face stays clear while the ultimate is called", () => {
  const at = { x: 400, y: 300 },
    windup = (kit: typeof THUNDERSTORM, scene: any, k: number, now: number) =>
      kit.windup(
        { scene } as any,
        CHARACTERS.voltkit.skills[ULT_SLOT],
        at.x,
        at.y,
        -Math.PI / 2,
        at.x,
        at.y - 200,
        0xffdd55,
        k,
        now,
      );

  it("Voltkit's static runs up behind it", () => {
    const pieces = stoodPieces((scene) => {
      for (let now = 0; now < 4000; now += 130)
        windup(THUNDERSTORM, scene, 1, now);
    }).filter(({ lines }) => lines.length);
    expect(pieces.length).toBeGreaterThan(20);
    for (const { depth } of pieces)
      expect(depth).toBeLessThan(fighterDepth(at.y));
  });

  it("the light of Duskveil's tear lies on the floor", () => {
    const { scene } = fakeScene(),
      glow = vi.spyOn(fxFor(scene), "glow");
    windup(WRAITH_HUNT, scene, 1, 500);
    WRAITH_HUNT.cast(
      scene,
      CHARACTERS.duskveil.skills[ULT_SLOT],
      at.x,
      at.y,
      0,
      0x8866ff,
      (_ms, draw) => [0, 0.5].forEach(draw),
    );
    expect(glow).toHaveBeenCalled();
    for (const [, , , , , onFloor] of glow.mock.calls)
      expect(onFloor).toBe(true);
  });
});
