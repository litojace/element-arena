import type Phaser from "phaser";
import { fxFor } from "../../apps/client/src/fx-engine";
import {
  COMMAND,
  numbersAfter,
} from "../../apps/client/src/graphics-list/commands";
import { fakeImage, type Placed } from "./fake-image";
import { fakeStrip } from "./fake-strip";

/** A stand-in for the battle's scene, for tests of what an ultimate draws. */

/** Anything callable, chainable and readable: a stand-in for Phaser objects. */
export function deep(overrides: Record<string | symbol, unknown> = {}): any {
  return new Proxy(function () {}, {
    get: (_t, key) =>
      key in overrides ? overrides[key] : key === "then" ? undefined : deep(),
    apply: () => deep(),
  });
}
export interface Counter {
  duration: number;
  onUpdate: (t: { getValue(): number }) => void;
  onComplete: () => void;
}
/** The moments of a tween that are drawn: its start, middle and end. */
const THROUGH = [0, 0.5, 1];
/**
 * Runs a tween through at once. Each moment is a frame of its own, so what
 * was drawn before it began is missed from there on (drawn-memory.ts).
 */
export function runThrough(
  scene: Phaser.Scene,
  cfg: Counter,
  moments = THROUGH,
) {
  const fx = fxFor(scene);
  for (const v of moments) {
    fx.time += 16;
    cfg.onUpdate({ getValue: () => v });
  }
  cfg.onComplete();
}
/**
 * A scene that notes how wide each ellipse is stroked, how far each arc
 * reaches, each line's ends, each filled ellipse, outline and triangle. Its
 * tweens run through at once, at three moments, or never where they are
 * `held`: only what a frame draws is noted, until `runHeld` runs them through.
 * `moments` picks others: [0] is what the first frame shows. With `webgl` its
 * layers keep a command list as Phaser's do, so still drawings are cut once
 * and placed; `written` says how many shapes and points went into the lists
 * since it was last asked. A painted flame is noted in `pictures`, and as an
 * outline (its box) painted in the colours of its fire.
 */
export function fakeScene({
  held = false,
  moments = THROUGH,
  webgl = false,
} = {}) {
  const widths: number[] = [],
    arcs: number[] = [],
    lines: number[][] = [],
    ellipses: number[][] = [],
    /** Each filled circle, noted as an ellipse is, and how strong. */
    circles: number[][] = [],
    outlines: { x: number; y: number }[][] = [],
    /** Each filled triangle's corners: x and y in turn. */
    triangles: number[][] = [],
    /** Each ellipse stroked: how wide, and how strong its line. */
    rings: { wide: number; alpha: number }[] = [],
    /** Each round drawn, stroked or filled: how wide and how high. */
    rounds: { wide: number; high: number }[] = [],
    /** Every colour filled or stroked with, in order. */
    paints: number[] = [],
    /** How strong each of those is, 0 to 1. */
    strengths: number[] = [],
    /** Each painted picture placed. */
    pictures: Placed[] = [],
    /** How much wider and higher each still drawing is put than it was drawn. */
    scales: number[][] = [],
    waiting: Counter[] = [],
    lists: number[][] = [];
  const graphics = () => {
    let line = 1,
      depth = 0;
    const list: number[] = [];
    lists.push(list);
    const g: any = new Proxy(
      {},
      {
        get: (_t, key) =>
          key === "scene"
            ? scene
            : key === "commandBuffer"
              ? list
              : key === "depth"
                ? depth
                : (...a: any[]) => {
                    if (key === "setDepth") depth = a[0];
                    if (
                      webgl &&
                      /^(fill|stroke|line)(?!Style)/.test(String(key))
                    )
                      // One small square for each shape or point it draws.
                      for (let n = a[0]?.length ?? 1; n > 0; n--)
                        list.push(COMMAND.FILL_RECT, 0, 0, 1, 1);
                    if (key === "lineStyle") line = a[2] ?? 1;
                    if (key === "lineStyle") paints.push(a[1]);
                    if (key === "fillStyle") paints.push(a[0]);
                    if (key === "lineStyle") strengths.push(a[2] ?? 1);
                    if (key === "fillStyle") strengths.push(a[1] ?? 1);
                    if (key === "strokeEllipse") {
                      widths.push(a[2]);
                      rings.push({ wide: a[2], alpha: line });
                    }
                    if (key === "fillEllipse") ellipses.push(a);
                    if (key === "strokeEllipse" || key === "fillEllipse")
                      rounds.push({ wide: a[2], high: a[3] });
                    if (key === "strokeCircle" || key === "fillCircle")
                      rounds.push({ wide: a[2] * 2, high: a[2] * 2 });
                    if (key === "fillCircle")
                      circles.push([
                        ...[a[0], a[1], a[2] * 2, a[2] * 2],
                        strengths.at(-1) ?? 1,
                      ]);
                    // A copy: a shape may write its next points over these.
                    if (key === "fillPoints")
                      outlines.push(
                        a[0].map((p: { x: number; y: number }) => ({ ...p })),
                      );
                    if (key === "scaleCanvas") scales.push(a);
                    if (key === "arc") arcs.push(a[2]);
                    if (key === "lineBetween") lines.push(a);
                    if (key === "fillTriangle") triangles.push(a);
                    return g;
                  },
      },
    );
    return g;
  };
  const note = (placed: Placed) => {
    pictures.push(placed);
    outlines.push(placed.corners);
    for (const color of placed.colors) {
      paints.push(color);
      strengths.push(placed.alpha);
    }
  };
  const image = () => fakeImage(note),
    rope = () => fakeStrip(note);
  const scene: any = deep({
    sys: { game: { renderer: { type: webgl ? 2 : 1 } } },
    events: {
      on: () => undefined,
      once: () => undefined,
      off: () => undefined,
    },
    add: deep({ graphics, image, rope }),
    cameras: {
      main: {
        width: 1280,
        height: 720,
        zoom: 1,
        midPoint: { x: 640, y: 360 },
        shake: () => undefined,
      },
    },
    tweens: {
      addCounter: (cfg: Counter) => {
        if (held) waiting.push(cfg);
        else runThrough(scene, cfg, moments);
      },
    },
  });
  /** Runs what is held, and what that starts. */
  const runHeld = () => {
    for (let next = waiting.shift(); next; next = waiting.shift())
      runThrough(scene, next);
  };
  /** The next frame, `ms` on: everything held is drawn once, or is over. */
  const spent = new Map<Counter, number>();
  const runFrame = (ms: number) => {
    for (const cfg of waiting.splice(0)) {
      const k = Math.min(1, (spent.get(cfg) ?? 0) + ms / cfg.duration);
      spent.set(cfg, k);
      cfg.onUpdate({ getValue: () => k });
      if (k < 1) waiting.push(cfg);
      else cfg.onComplete();
    }
  };
  const written = () =>
    lists.reduce((sum, list) => {
      let shapes = 0;
      for (let i = 0; i < list.length; i += 1 + numbersAfter(list, i)) shapes++;
      list.length = 0;
      return sum + shapes;
    }, 0);
  return {
    written,
    ...{
      scene,
      graphics,
      widths,
      arcs,
      lines,
      ellipses,
      circles,
      outlines,
      triangles,
      rings,
      pictures,
      rounds,
    },
    paints,
    strengths,
    scales,
    runHeld,
    runFrame,
  };
}
