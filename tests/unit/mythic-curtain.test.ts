import { describe, expect, it } from "vitest";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import {
  CURTAIN_LIGHT,
  curtainEdge,
  curtainLight,
} from "../../apps/client/src/pets/mythic-curtain";
import {
  drawMythicSprites,
  rayLight,
} from "../../apps/client/src/pets/mythic-fx-canvas";
import {
  CURTAIN_RAYS,
  mythicSprites,
} from "../../apps/client/src/pets/mythic-fx";
import { entranceSprites } from "../../apps/client/src/pets/mythic-entrance";
import { hex, light, unlight } from "../../apps/client/src/pets/pet-colour";

// Aurora Bloom's curtain of light (docs/pets/mythic.md): a light tint of its
// accent, which alone fades into a light backdrop, over an edge in its accent.
const aurora = PET_SKIN_BY_ID["pet-sproutling-aurora"]!;

/** The lightest backdrops it meets: the Lobby's den wall, the Plaza by day. */
const LIGHT_BACKDROPS = { lobbyWall: "#b88e65", plazaFloor: "#e8dcc0" };

type Stroke = { path: string; color: string; alpha: number; width: number };
/** A canvas colour (#rrggbb or rgba(...)) as its hex and its alpha. */
function parseColor(c: string): [string, number] {
  const m = /^rgba\((\d+),(\d+),(\d+),([\d.]+)\)$/.exec(c);
  if (!m) return [c, 1];
  const hx = [m[1], m[2], m[3]]
    .map((v) => Number(v).toString(16).padStart(2, "0"))
    .join("");
  return [`#${hx}`, Number(m[4])];
}
/**
 * The strokes a canvas is given: where (its transform's origin and its
 * path), its colour and strongest alpha (a gradient's brightest stop), and
 * its width.
 */
function recordStrokes(draw: (g: CanvasRenderingContext2D) => void) {
  const strokes: Stroke[] = [];
  let path = "";
  let at = [0, 0];
  const saved: number[][] = [];
  const st: Record<string, unknown> = { globalAlpha: 1, lineWidth: 1 };
  const g = new Proxy(st, {
    get: (o, k) => {
      if (k === "beginPath") return () => (path = "");
      if (k === "moveTo" || k === "lineTo")
        return (x: number, y: number) =>
          (path += `${k}${x.toFixed(2)},${y.toFixed(2)};`);
      if (k === "save") return () => saved.push(at);
      if (k === "restore") return () => (at = saved.pop() ?? [0, 0]);
      if (k === "translate")
        return (x: number, y: number) => (at = [at[0]! + x, at[1]! + y]);
      if (k === "createLinearGradient")
        return () => {
          const stops: [number, string][] = [];
          return {
            stops,
            addColorStop: (u: number, c: string) => stops.push([u, c]),
          };
        };
      if (k === "stroke")
        return () => {
          const style = o.strokeStyle as string | { stops: [number, string][] };
          const [color, a] =
            typeof style === "string"
              ? parseColor(style)
              : style.stops
                  .map(([, c]) => parseColor(c))
                  .sort((x, y) => y[1] - x[1])[0]!;
          strokes.push({
            path: `${at[0]!.toFixed(2)},${at[1]!.toFixed(2)}|${path}`,
            color,
            alpha: Number(o.globalAlpha) * a,
            width: Number(o.lineWidth),
          });
        };
      return k in o ? o[k as string] : () => {};
    },
    set: (o, k, v) => ((o[k as string] = v), true),
  }) as unknown as CanvasRenderingContext2D;
  draw(g);
  return strokes;
}
/** `c` at `a` over `bg` (source-over), as [r, g, b]. */
const over = (bg: number[], c: string, a: number) =>
  hex(c).map((v, i) => bg[i]! + (v - bg[i]!) * a);

describe("Aurora Bloom's curtain of light", () => {
  it("undoes a light tint back to its colour", () => {
    for (const c of ["#3fe08f", "#ff9bf2", "#4ad7d1", "#141026"])
      for (const t of [0.25, CURTAIN_LIGHT, 0.6]) {
        const back = hex(unlight(light(c, t), t));
        hex(c).forEach((v, i) =>
          expect(Math.abs(back[i]! - v)).toBeLessThanOrEqual(2),
        );
      }
  });

  it("shows on the light backdrops beside its brightest ray, not only in its thin middle", () => {
    const sprites = mythicSprites(
      aurora,
      1.3,
      { view: "front", moving: false },
      [],
    ).filter((s) => s.kind === "ray");
    const strokes = recordStrokes((g) =>
      drawMythicSprites(g, sprites, "back", 1.3),
    );
    // Its brightest step (the most light on one stretch of one ray).
    const byPath = new Map<string, Stroke[]>();
    for (const s of strokes)
      byPath.set(s.path, [...(byPath.get(s.path) ?? []), s]);
    const step = [...byPath.values()].sort(
      (a, b) =>
        Math.max(...b.map((s) => s.alpha)) - Math.max(...a.map((s) => s.alpha)),
    )[0]!;
    // Its rim: past its narrowest (middle) stroke, inside the wider ones.
    const rim = Math.min(...step.map((s) => s.width)) / 2 + 0.3;
    for (const [name, bg] of Object.entries(LIGHT_BACKDROPS)) {
      let px = hex(bg) as number[];
      for (const s of step)
        if (s.width / 2 > rim) px = over(px, s.color, s.alpha);
      const away = Math.hypot(...px.map((v, i) => v - hex(bg)[i]!));
      expect(away, `rim on ${name}`).toBeGreaterThan(60);
    }
  });

  it("edges each ray in its own colour, deepened, not a grey line", () => {
    const [r, g, b] = hex(curtainEdge(curtainLight(aurora)));
    expect(g).toBeGreaterThan(r! + 40);
    expect(g).toBeGreaterThan(b! + 20);
  });

  it("draws the edge under each ray's light on the canvases", () => {
    const sprites = mythicSprites(
      aurora,
      1.3,
      { view: "front", moving: false },
      [],
    ).filter((s) => s.kind === "ray");
    const colors = recordStrokes((g) =>
      drawMythicSprites(g, sprites, "back", 1.3),
    ).map((s) => s.color);
    const lit = curtainLight(aurora);
    expect(colors).toContain(curtainEdge(lit));
    expect(colors.indexOf(curtainEdge(lit))).toBeLessThan(colors.indexOf(lit));
  });

  it("draws each ray as one smooth stroke per pen, never stacked steps", () => {
    const sprites = mythicSprites(
      aurora,
      1.3,
      { view: "front", moving: false },
      [],
    ).filter((s) => s.kind === "ray");
    const strokes = recordStrokes((g) =>
      drawMythicSprites(g, sprites, "back", 1.3),
    );
    // Three pens (edge, halo, core), one stroke each, per ray.
    expect(strokes).toHaveLength(3 * CURTAIN_RAYS);
    // Its light eases in at its foot and out at its tip, with no jumps.
    expect(rayLight(0)).toBe(0);
    expect(rayLight(1)).toBe(0);
    for (let u = 0; u < 1; u += 0.01)
      expect(Math.abs(rayLight(u + 0.01) - rayLight(u))).toBeLessThan(0.03);
  });

  it("is one curtain: its aura and its entrance draw it in the same light", () => {
    const aura = mythicSprites(
      aurora,
      1,
      { view: "front", moving: false },
      [],
    ).find((s) => s.kind === "ray");
    const rise: { kind: string; color: string }[] = [];
    entranceSprites(
      aurora,
      aurora.mythic!.entrance,
      0.4,
      [50, 30],
      (kind, _l, _x, _y, _r, _a, _al, color) => rise.push({ kind, color }),
    );
    const entranceRay = rise.find((s) => s.kind === "ray");
    expect(aura?.color).toBe(curtainLight(aurora));
    expect(entranceRay?.color).toBe(curtainLight(aurora));
  });
});
