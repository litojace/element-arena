/**
 * What comes down on Plan A (chapter 1: Wombolder's tunnel under the
 * square), as things a panel places: `rubble-heap`, the pile three heads
 * come up out of; `rubble-stone`, the one left on Wombolder's head;
 * `rubble-fall`, stones in the air; `rubble-crack`, the crack that runs
 * along the roof first. And what comes off the arena's own walls: stones of
 * its sandstone, by day and in its evening light (`-day`, `-late`), and off
 * the Crystal Hollow's roof, where the crack runs: its violet slate (`-slate`).
 */
import {
  bloom,
  castShade,
  clamp01,
  css,
  fbm,
  hex,
  ink,
  rng,
  tone,
  trace,
  type Ctx,
  type RGB,
  pen,
} from "./brush";
import { LATE_WASH, washThing } from "./light-wash";
import { VALE } from "./palette";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { pebble } from "./vale-props";

/** A stone's colours, from the light to its far side, and its turned facet. */
interface Rock {
  lit: RGB;
  mid: RGB;
  deep: RGB;
  shade: RGB;
  /** How wide its outline is, where the wall behind it is nearly its tone. */
  rim?: number;
}
const RED_ROCK: Rock = {
  lit: VALE.rockLit,
  mid: VALE.rockMid,
  deep: VALE.rockDeep,
  shade: VALE.rockShade,
};
const SANDSTONE: Rock = {
  lit: VALE.stone,
  mid: tone(VALE.stone, -0.14),
  deep: VALE.stoneShade,
  shade: VALE.stoneShade,
};

/** The Crystal Hollow's roof: its court's stone (court-blender/crystal_hollow/
 * palette.py), deeper and more violet, so it shows against the lit wall. */
const SLATE: Rock = {
  lit: hex("#8f78c8"),
  mid: hex("#604c98"),
  deep: hex("#40326e"),
  shade: hex("#2e2454"),
  rim: 3.4,
};

const HEAP = { w: 1500, h: 460 } as const;

/** A heap: earth under it all, its highest stones behind, each row nearer. */
function heap(c: Ctx) {
  const { w, h } = HEAP;
  const foot = h - 50;
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(w * 0.52, foot, w * 0.42, 24, 0, 0, Math.PI * 2);
      g.fill();
    },
    12,
  );
  const r = rng(24);
  const top = (x: number) => {
    const u = clamp01(Math.abs(x / w - 0.5) / 0.43);
    return (h * 0.6 + (fbm(x / 130, 3, 9, 3) - 0.5) * 90) * (1 - u ** 1.8);
  };
  // The earth between the stones, in their shade.
  const earth: [number, number][] = [];
  for (let x = w * 0.07; x <= w * 0.93; x += 24)
    earth.push([x, foot + 14 - top(x) * 0.94]);
  trace(c, [...earth, [w * 0.93, foot + 16], [w * 0.07, foot + 16]]);
  c.fillStyle = css(tone(VALE.rockDeep, -0.28));
  c.fill();
  for (let row = 0; row < 8; row++) {
    const k = row / 7;
    for (let x = w * 0.09 + r() * 40; x < w * 0.92;) {
      const s = 30 + r() * 22 + k * 16;
      const up = top(x) * (1 - k);
      if (row === 0 || up > 2 || k === 1)
        lump(c, x, foot - up - s * 0.3 + r() * 10, s, 300 + row * 90 + (x | 0));
      x += s * (1.25 + r() * 0.4);
    }
  }
  for (let i = 0; i < 40; i++)
    pebble(
      c,
      w * (0.06 + r() * 0.88),
      foot + 14 + r() * 22,
      4 + r() * 7,
      800 + i,
    );
}

const STONE = { w: 300, h: 190 } as const;
const stone = (c: Ctx) => lump(c, STONE.w / 2, STONE.h / 2, 100, 74);

const FALL = { w: 1500, h: 760 } as const;

/** Stones on their way down, small behind, big in front, none cut off. */
function fall(c: Ctx, rock = RED_ROCK) {
  const r = rng(31);
  for (let i = 0; i < 26; i++) {
    const k = i / 25;
    const s = 12 + k * 46 + r() * 14;
    const x = 80 + r() * (FALL.w - 160),
      y = 80 + r() * (FALL.h - 160);
    lump(c, x, y, s, 60 + i, rock);
  }
}

/** A stone in the air: a rock with no ground under it, turned any way. */
function lump(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  rock = RED_ROCK,
) {
  const r = rng(seed);
  const turn = r() * Math.PI * 2;
  const pts: [number, number][] = Array.from({ length: 9 }, (_, k) => {
    const a = turn + ((k + (r() - 0.5) * 0.5) / 9) * Math.PI * 2;
    const far = s * (0.78 + r() * 0.34);
    return [x + Math.cos(a) * far, y + Math.sin(a) * far * 0.82];
  });
  trace(c, pts);
  const g = c.createLinearGradient(x - s, y - s, x + s * 0.7, y + s);
  g.addColorStop(0, css(tone(rock.lit, 0.2)));
  g.addColorStop(0.55, css(rock.mid));
  g.addColorStop(1, css(rock.deep));
  c.fillStyle = g;
  c.fill();
  // One facet turned from the light.
  c.save();
  c.clip();
  trace(c, [
    [x - s * 0.1, y - s * 0.2],
    [x + s * 1.2, y - s * 0.6],
    [x + s, y + s],
    [x - s * 0.4, y + s],
  ]);
  c.fillStyle = css(rock.shade, 0.45);
  c.fill();
  c.restore();
  trace(c, pts);
  ink(c, rock.rim ?? 2, rock.rim ? 1 : 0.8);
}

/** The court's stone where the crystals light it, along the crack. */
const LIP = hex("#857da6");
const CRACK = { w: 1700, h: 260 } as const;

/** The crack: it runs from the east, forks, thins to nothing at its ends. */
function crack(c: Ctx) {
  const run = (
    x0: number,
    y0: number,
    dir: number,
    len: number,
    t0: number,
  ) => {
    const r = rng(Math.round(x0 + y0 * 3 + len));
    const mid: [number, number][] = [[x0, y0]];
    for (let d = 0; d < len;) {
      const step = 26 + r() * 46;
      d += step;
      const [px, py] = mid[mid.length - 1];
      mid.push([px + dir * step, py + (r() - 0.5) * 52]);
    }
    const half = (i: number) =>
      t0 * Math.sin(Math.PI * clamp01(0.08 + (0.92 * i) / (mid.length - 1)));
    trace(c, [
      ...mid.map(([x, y], i): [number, number] => [x, y - half(i)]),
      ...mid.map(([x, y], i): [number, number] => [x, y + half(i)]).reverse(),
    ]);
    c.fillStyle = css([16, 12, 24], 0.95);
    c.fill();
    ink(c, 1.8, 0.8);
    // Its lower lip catches the crystals' light.
    c.beginPath();
    mid.forEach(([x, y], i) =>
      i ? c.lineTo(x, y + half(i) + 3) : c.moveTo(x, y + half(i) + 3),
    );
    c.lineWidth = pen(2.7);
    c.strokeStyle = css(LIP, 0.6);
    c.stroke();
    return mid;
  };
  bloom(c, CRACK.w / 2, CRACK.h / 2, CRACK.w * 0.4, 90, [20, 15, 32], 0.4);
  const main = run(CRACK.w - 90, CRACK.h * 0.42, -1, CRACK.w - 260, 13);
  const at = (k: number) => main[Math.floor(main.length * k)];
  run(at(0.3)[0], at(0.3)[1] + 8, -1, 240, 6);
  run(at(0.62)[0], at(0.62)[1] - 6, 1, 190, 5);
}

export const RUBBLE_SET = {
  id: "rubble",
  pictures: {
    "rubble-heap": { ...HEAP, scale: DEN_SCALE, paint: heap },
    "rubble-stone": { ...STONE, paint: stone },
    "rubble-fall": { ...FALL, scale: DEN_SCALE, paint: (c: Ctx) => fall(c) },
    "rubble-fall-day": {
      ...FALL,
      scale: DEN_SCALE,
      paint: (c: Ctx) => fall(c, SANDSTONE),
    },
    "rubble-fall-late": {
      ...FALL,
      scale: DEN_SCALE,
      paint: (c: Ctx) => {
        fall(c, SANDSTONE);
        washThing(c, LATE_WASH, 0.4);
      },
    },
    "rubble-fall-slate": {
      ...FALL,
      scale: DEN_SCALE,
      paint: (c: Ctx) => fall(c, SLATE),
    },
    "rubble-crack": { ...CRACK, scale: DEN_SCALE, paint: crack },
  },
} satisfies ScenerySet;
