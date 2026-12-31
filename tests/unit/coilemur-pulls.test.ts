import { describe, expect, it } from "vitest";
import { CHARACTERS, type Projectile, type Vec } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { noteFlight } from "../../apps/client/src/fx-bits/flight";
import type { Shot } from "../../apps/client/src/fx-kits";
import { holdLiveWire } from "../../apps/client/src/skill-fx/coilemur/live-wire";
import { magnetLash } from "../../apps/client/src/skill-fx/coilemur/magnet-lash";
import { drawLetGo } from "../../apps/client/src/ultimate-fx/held";
import { fakeScene } from "./ultimate-scene";

/*
 * Whom Coilemur pulls slides in over several frames. What pulls them stays on
 * them all the way: it isn't home, or gone, while they are still out there.
 */
const HOME = { x: 500, y: 300 },
  FRAME = 1000 / 60,
  lash = CHARACTERS.coilemur.skills.find((a) => a.id === "magnet-lash")!;

/** Coilemur at `HOME` with its foe at `foe`, both shown; the shots it plays. */
function court(foe: Vec) {
  const it = fakeScene({ held: true }),
    fx = fxFor(it.scene),
    // As every part of Coilemur: its tail, over its feet.
    part = (id: string) =>
      id === "me" ? { x: HOME.x - 12, y: HOME.y - 16 } : undefined,
    shots: { ms: number; since: number; draw: (k: number) => void }[] = [],
    shot = ((ms: number, draw: (k: number) => void) => {
      shots.push({ ms, since: fx.time, draw });
    }) as Shot;
  fx.setFighters(
    new Map([
      ["me", HOME],
      ["foe", foe],
    ]) as never,
    part as never,
  );
  fx.time = 1000;
  return { ...it, fx, shot, shots };
}

/** Where the magnet is drawn on each frame of `ms`: over its shade. */
function magnetOver(
  c: ReturnType<typeof court>,
  ms: number,
  step: (at: number) => void = () => {},
) {
  const seen: (number | undefined)[] = [];
  for (let at = 0; at <= ms; at += FRAME) {
    step(at);
    c.ellipses.length = 0;
    for (const s of c.shots) {
      const k = (c.fx.time - s.since) / s.ms;
      if (k <= 1) s.draw(k);
    }
    const shade = c.ellipses[0];
    seen.push(shade && shade[0]! - 24 * 0.06);
    c.fx.time += FRAME;
  }
  return seen;
}
/** The magnet lands at `x`, thrown to the right. */
function lands(c: ReturnType<typeof court>, x: number) {
  noteFlight(c.scene, {
    id: 1,
    owner: "me",
    ability: lash,
    x,
    y: HOME.y,
    vx: 1000,
    vy: 0,
  } as Projectile);
  magnetLash.impact!(c.scene, lash, x, HOME.y, 0xffffff, c.shot);
}
const hits = (c: ReturnType<typeof court>, foe: Vec) =>
  magnetLash.hit!(c.scene, foe.x, foe.y, 0xffffff, c.shot, c.fx.follow("foe"));

describe("Magnet Lash is reeled in with whoever it bit", () => {
  it("on their body all the way", () => {
    const foe = { x: 800, y: HOME.y },
      c = court(foe),
      from = foe.x;
    lands(c, foe.x - 36);
    hits(c, foe);
    const magnet = magnetOver(c, 200, (at) => {
      foe.x = from - 240 * Math.min(1, at / 180);
    });
    const them = magnet.map(
      (_, i) => from - 240 * Math.min(1, (i * FRAME) / 180),
    );
    magnet.forEach((x, i) => {
      expect(them[i]! - x!).toBeGreaterThan(10);
      expect(them[i]! - x!).toBeLessThan(40);
    });
  });

  it("holds on where it landed until the server says it caught them", () => {
    const foe = { x: 800, y: HOME.y },
      c = court(foe);
    lands(c, foe.x - 36);
    for (const x of magnetOver(c, 120)) expect(x).toBeCloseTo(foe.x - 36);
    hits(c, foe);
    foe.x = 700;
    const x = magnetOver(c, 0)[0]!;
    expect(foe.x - x).toBeCloseTo(36);
  });

  it("alone, at once, when it hit nobody", () => {
    const c = court({ x: 800, y: 600 });
    lands(c, 760);
    const magnet = magnetOver(c, 80);
    expect(magnet[0]).toBeCloseTo(760);
    expect(magnet.at(-1)!).toBeLessThan(570);
  });
});

describe("Live Wire", () => {
  it("is round whom it yanks from the first frame, however soon", () => {
    const foe = { x: 800, y: HOME.y },
      c = court(foe),
      /** The furthest right a line ends: its hairs, past the foe's far side. */
      reach = () => Math.max(...c.lines.map((l) => Math.max(l[0]!, l[2]!)));
    holdLiveWire(c.scene, {
      owner: "me",
      ...HOME,
      target: "foe",
      tx: foe.x,
      ty: foe.y,
      color: 0xffffff,
      strain: 1,
    });
    c.lines.length = 0;
    c.fx.time += FRAME;
    drawLetGo(c.scene);
    expect(reach()).toBeGreaterThan(foe.x + 10);
  });
});
