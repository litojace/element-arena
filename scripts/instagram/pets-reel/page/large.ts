/** What the page does for large.mjs: one picture at a time, as base64 PNG. */
import {
  PLAZA_FOUNTAIN,
  PLAZA_POND,
} from "../../../../packages/shared/src/plaza";
import { GFX, type Sprite } from "../../../../apps/client/src/hub-art/gfx";
import { repaintProp } from "../../../../apps/client/src/plaza/paint/props";
import {
  fountainBasin,
  fountainTiers,
} from "../../../../apps/client/src/plaza/plaza-fountain-art";
import { paintBg } from "../../../../apps/client/src/plaza/plaza-ground-paint";
import {
  lilyPad,
  pondWater,
} from "../../../../apps/client/src/plaza/plaza-pond-art";
import { flowerArch } from "../../../../apps/client/src/plaza/plaza-props-art";
import { GM } from "../../../../apps/client/src/plaza/plaza-scene-layout";
import { ledRig } from "../../../../apps/client/src/plaza/plaza-stage-art";
import { PAINT } from "../../../../apps/client/src/water/paint/pieces";
import type { SheetName } from "../../../../apps/client/src/water/sheets";
import { groundFile, grounds, spriteFile, type Ground } from "../large-views";

declare global {
  /** The part of the ground being painted (vite.config.ts, paintLarge). */
  var paintLargeView: Ground | undefined;
}

const png = async (c: HTMLCanvasElement) => {
  const blob = await new Promise<Blob>((ok, no) =>
    c.toBlob((b) => (b ? ok(b) : no(new Error("no PNG"))), "image/png"),
  );
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let text = "";
  for (let i = 0; i < bytes.length; i += 0x8000)
    text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text);
};

/** The game's whole ground, of which only this part lands on the canvas. */
function ground(v: Ground) {
  const c = document.createElement("canvas");
  c.width = Math.round((v.x1 - v.x0) * v.scale);
  c.height = Math.round((v.y1 - v.y0) * v.scale);
  const g = c.getContext("2d", { willReadFrequently: true })!,
    real = g.setTransform.bind(g) as (...n: number[]) => void,
    k = v.scale;
  g.setTransform = ((...n: number[]) => {
    const [a, b, d, e, x, y] = n;
    real(a * k, b * k, d * k, e * k, (x - v.x0 - GM) * k, (y - v.y0 - GM) * k);
  }) as typeof g.setTransform;
  // A sprite baked into the ground here would need painting too (build.ts).
  const lay = g.drawImage.bind(g) as (...n: unknown[]) => void;
  g.drawImage = ((im: HTMLCanvasElement, ...n: number[]) => {
    const [x, y, w, h] =
      n.length > 4
        ? n.slice(4)
        : [n[0], n[1], n[2] ?? im.width, n[3] ?? im.height];
    const m = g.getTransform(),
      l = m.a * x + m.e,
      t = m.d * y + m.f;
    if (
      im.width <= 736 * 4 &&
      l < c.width &&
      t < c.height &&
      l + m.a * w > 0 &&
      t + m.d * h > 0 &&
      m.a * w < c.width * 0.98
    )
      console.log(
        `large: ${v.name} has a sprite at ${[l, t, m.a * w, m.d * h].map(Math.round)}`,
      );
    lay(im, ...n);
  }) as typeof g.drawImage;
  globalThis.paintLargeView = v;
  paintBg(c);
  globalThis.paintLargeView = undefined;
  return c;
}

function sprites(): [string, Sprite][] {
  const { x, y } = { x: 0, y: 0 },
    scratch = document.createElement("canvas").getContext("2d")!;
  fountainBasin(PLAZA_FOUNTAIN);
  fountainTiers();
  flowerArch(80, 150, true);
  ledRig(1130, 150, 1570, 300, 340);
  pondWater(PLAZA_POND.rx, PLAZA_POND.ry);
  for (const [r, bloom] of [
    [22, true],
    [18, false],
    [16, true],
    [20, false],
    [13, true],
  ] as const)
    lilyPad(r, bloom);
  GFX.duck(scratch, 1, "swim", 0, x, y, 1, 1, true, false);
  GFX.duck(scratch, 0, "swim", 0, x, y, 1, 1, true, false);
  return GFX.cached().filter((e): e is [string, Sprite] =>
    /^(fountain-(basin|tiers)|flower-arch|led-rig|pond-water|lily|duck3)/.test(
      e[0],
    ),
  );
}

/** Every picture's name. */
export const names = () => [
  ...grounds().map(groundFile),
  "sprites",
  ...Object.keys(PAINT)
    .filter((n) => !/night|shore|band/.test(n))
    .map((n) => `water-${n}.png`),
];
export async function paint(name: string): Promise<Record<string, string>> {
  await document.fonts.ready;
  const on = grounds().find((v) => groundFile(v) === name);
  if (on) return { [name]: await png(ground(on)) };
  if (name === "sprites") {
    const out: Record<string, string> = {};
    for (const [key, s] of sprites())
      out[spriteFile(key)] = await png(repaintProp(s, GFX.R));
    return out;
  }
  const piece = name.replace(/^water-|\.png$/g, "") as SheetName;
  return { [name]: await png(PAINT[piece]()) };
}
