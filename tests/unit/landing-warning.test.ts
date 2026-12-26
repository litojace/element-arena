import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  RULES,
  ULT_SLOT,
  blinkLanding,
  blocked,
  type CharacterId,
} from "@arena/shared";
import { drawWindup } from "../../apps/client/src/skill-effects";
import { landingOf } from "../../apps/client/src/ultimate-fx/landing";

/*
 * A warning stands where the move will land. The server stops these three
 * short of a wall (Arena.cast, `blinkLanding`); the rest go over it.
 */
const STOPPED: readonly CharacterId[] = ["astrabun", "lumoth", "mossloth"];
const OVER: readonly CharacterId[] = ["mystowl", "glacelle"];
const ultimate = (id: CharacterId) => CHARACTERS[id].skills[ULT_SLOT];

/** Anything callable, chainable and readable: a stand-in for Phaser objects. */
const anything = (known: Record<PropertyKey, unknown> = {}): any =>
  new Proxy(function () {}, {
    get: (_t, key) =>
      key in known ? known[key] : key === "then" ? undefined : anything(),
    apply: () => anything(),
  });
/** A pen, and each filled ellipse drawn with it or on its scene's layers. */
function pen() {
  const ellipses: number[][] = [];
  const graphics = (): any => {
    const g: any = new Proxy(
      {},
      {
        get: (_t, key) =>
          key === "scene"
            ? scene
            : (...a: number[]) => {
                if (key === "fillEllipse") ellipses.push(a);
                return g;
              },
      },
    );
    return g;
  };
  const scene = anything({
    add: anything({ graphics }),
    cameras: { main: { width: 1280, height: 720, zoom: 1 } },
    tweens: { addCounter: () => undefined },
  });
  return { g: graphics(), ellipses };
}

/** Somebody with a wall between them and where they aim, 300 to the right. */
const AIM = 300;
function behindWall() {
  for (let y = 100; y < RULES.height; y += 10)
    for (let x = 100; x < RULES.width - AIM; x += 10)
      if (!blocked(x, y) && !blocked(x + AIM, y)) {
        const lands = blinkLanding({ x, y }, 0, AIM);
        if (lands.x < x + AIM - 100) return { x, y, lands };
      }
  throw new Error("no wall to aim over on the default court");
}

/** Somebody by the court's right edge, who aims past it. */
function byTheEdge() {
  const x = RULES.width - AIM / 2;
  for (let y = 100; y < RULES.height; y += 10)
    if (!blocked(x, y) && blinkLanding({ x, y }, 0, AIM).x > x + AIM / 4)
      return { x, y, lands: blinkLanding({ x, y }, 0, AIM) };
  throw new Error("no clear way to the default court's right edge");
}

describe("where a wind-up warns", () => {
  const stone = behindWall(),
    edge = byTheEdge(),
    /** The same, a step on: the wind-up is drawn anew from there. */
    moved = { ...stone, x: stone.x + 5 };
  moved.lands = blinkLanding(moved, 0, stone.x + AIM - moved.x);
  const cases = STOPPED.flatMap((id) => [
    { id, at: "a stone", from: stone, aim: stone.x + AIM },
    { id, at: "a stone, a step on", from: moved, aim: stone.x + AIM },
    { id, at: "the court's edge", from: edge, aim: edge.x + AIM },
  ]);
  it.each(cases)("$id's ultimate stops short of $at", ({ id, from, aim }) => {
    const { g, ellipses } = pen(),
      { color } = CHARACTERS[id];
    drawWindup(
      ...([g, ultimate(id), from.x, from.y, 0, aim, from.y] as const),
      ...([color, 0.9, 0] as const),
    );
    const wide = ellipses.filter(([, , w]) => w > 150).map(([x]) => x);
    expect(wide.some((x) => Math.abs(x - from.lands.x) < 1)).toBe(true);
    expect(wide.some((x) => Math.abs(x - aim) < 1)).toBe(false);
  });
  it.each(OVER)("%s's ultimate still goes over a stone", (id) => {
    const { x, y } = stone;
    expect(landingOf(ultimate(id), x, y, 0, x + AIM, y)).toEqual({
      x: x + AIM,
      y,
    });
  });
});
