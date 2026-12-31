/**
 * The Elemental Plaza by its wishing fountain, at dusk (chapter 4's last
 * panel; chapters 5 and 7 and the finale come back to it). The painting
 * holds the square, the town and the fountain's basin; the fountain's
 * tiers, falls and jets and the bench are pictures of their own, so a panel
 * says what plays (backdrops/plaza-fountain.ts).
 */
import { GFX } from "../../../../hub-art/gfx";
import { repaintProp } from "../../../../plaza/paint/props";
import { FRAME } from "../vale-frame";
import {
  castShade,
  css,
  fbm,
  hex,
  mix,
  texture,
  type Ctx,
  type RGB,
} from "./brush";
import { DUSK } from "./heights-light";
import { dome, starField, streaks } from "./heights-sky";
import { basin, falls, tiers, TIERS_BOX } from "./plaza-fountain";
import { plazaGround } from "./plaza-ground";
import { jet, JET_BOX, jetGlints } from "./plaza-jets";
import { eveningLights, strings, town } from "./plaza-town";
import { HY, onSquare } from "./plaza-view";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;

/** The water's colours: a Keeper's roster colour each, or plain. */
const JETS = {
  amber: hex("#ffb13d"),
  teal: hex("#2fd3c0"),
  violet: hex("#8d63ff"),
  lilac: hex("#cf9dff"),
  yellow: hex("#ffe27a"),
  orange: hex("#ff8a4f"),
  spark: hex("#ffd65b"),
  green: hex("#7fcf6a"),
  plain: hex("#a9e4ff"),
} satisfies Record<string, RGB>;

function sky(c: Ctx) {
  dome(c, DUSK);
  starField(c, DUSK, { x: -900, y: 0, r: 1 });
  streaks(c, DUSK);
  // The country past the last houses: two rows of wooded hills, in haze.
  for (const [base, high, seed, col] of [
    [HY + 14, 74, 3, hex("#a2719f")],
    [HY + 30, 48, 8, hex("#6f5688")],
  ] as const) {
    texture(c, 0, base - high - 30, W, H - base + high + 30, 1.5, (x, y) => {
      const top =
        base -
        high * (0.35 + fbm(x / 420, 1, seed, 3) * 0.9) -
        8 * fbm(x / 17, 5, seed, 2);
      if (y < top) return [0, 0, 0, 0];
      const leaf = fbm(x / 12, y / 9, seed + 4, 2) - 0.5;
      return [
        ...mix(col, leaf > 0 ? DUSK.haze : [58, 42, 92], Math.abs(leaf) * 0.7),
        255,
      ] as [number, number, number, number];
    });
  }
}

/** Evening over what is painted so far: every colour kept, dimmer, cooler. */
function evening(c: Ctx) {
  c.save();
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = css([66, 48, 122], 0.36);
  c.fillRect(0, 0, W, H);
  // What is left of the sunset comes in low from the west.
  const g = c.createLinearGradient(0, 0, W * 0.7, 0);
  g.addColorStop(0, css([255, 160, 104], 0.24));
  g.addColorStop(1, css([255, 160, 104], 0));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.restore();
}

function square(c: Ctx) {
  plazaGround(c);
  town(c);
  const { x, y } = onSquare(0, 0);
  castShade(c, (s) => {
    s.beginPath();
    s.ellipse(x, y + 8, 402, 74, 0, 0, Math.PI * 2);
    s.fill();
  });
  basin(c);
  evening(c);
  eveningLights(c);
  strings(c);
}

/** One of the fountain's pieces, in the same evening. */
const dimmed = (paint: (c: Ctx) => void, a: number) => (c: Ctx) => {
  paint(c);
  c.save();
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = css([66, 48, 122], a);
  c.fillRect(0, 0, W, H);
  c.restore();
};

const BENCH_BOX = { w: 460, h: 280 } as const;
/** The Plaza's bench, close: where Skye will nap. */
function bench(c: Ctx) {
  const art = GFX.bench();
  const u = 5;
  castShade(c, (s) => {
    s.beginPath();
    s.ellipse(BENCH_BOX.w / 2, BENCH_BOX.h - 30, 210, 16, 0, 0, Math.PI * 2);
    s.fill();
  });
  c.drawImage(repaintProp(art, GFX.R), 0, 0, art.w * u, art.h * u);
}

export const PLAZA_SET = {
  id: "plaza",
  pictures: {
    "fountain-sky": { w: W, h: H, scale: DEN_SCALE, opaque: true, paint: sky },
    "fountain-square": { w: W, h: H, scale: DEN_SCALE, paint: square },
    "fountain-tiers": {
      ...TIERS_BOX,
      scale: 1.4,
      paint: dimmed(tiers, 0.24),
    },
    "fountain-falls-a": { ...TIERS_BOX, scale: 1, paint: (c) => falls(c, 0) },
    "fountain-falls-b": { ...TIERS_BOX, scale: 1, paint: (c) => falls(c, 1) },
    "fountain-jet-amber": { ...JET_BOX, paint: (c) => jet(c, JETS.amber) },
    "fountain-jet-teal": { ...JET_BOX, paint: (c) => jet(c, JETS.teal) },
    "fountain-jet-violet": { ...JET_BOX, paint: (c) => jet(c, JETS.violet) },
    "fountain-jet-lilac": { ...JET_BOX, paint: (c) => jet(c, JETS.lilac) },
    "fountain-jet-yellow": { ...JET_BOX, paint: (c) => jet(c, JETS.yellow) },
    "fountain-jet-orange": { ...JET_BOX, paint: (c) => jet(c, JETS.orange) },
    "fountain-jet-spark": { ...JET_BOX, paint: (c) => jet(c, JETS.spark) },
    "fountain-jet-green": { ...JET_BOX, paint: (c) => jet(c, JETS.green) },
    "fountain-jet-plain": { ...JET_BOX, paint: (c) => jet(c, JETS.plain) },
    "fountain-jet-glints": { ...JET_BOX, paint: jetGlints },
    "fountain-bench": { ...BENCH_BOX, scale: 1, paint: dimmed(bench, 0.3) },
  },
} satisfies ScenerySet;
