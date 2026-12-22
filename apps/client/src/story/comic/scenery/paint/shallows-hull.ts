/**
 * The Wreck (docs/story/chapter-2.md, "The region"): a small ship half
 * buried in the Flats, its bow up out of the sand, ribs bare where the
 * planks have gone, a stump of mast with its crow's nest and a rag of
 * sail; the anchor lying in front of it, its chain trailing off; and the
 * old mooring posts that once led ships in.
 */
import {
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  rng,
  texture,
  tone,
  trace,
  type Ctx,
} from "./brush";
import { SHALLOWS } from "./shallows-palette";
import { contact, weedClump } from "./shallows-flats";
import { hangingWeed } from "./shallows-village";
import { barnacle, boards, post, slackRope, type Pt } from "./shallows-wood";

/**
 * The hull from the side, its foot in the sand at (x, y), `s` long, bow to
 * the right and up. In its own frame first, then leaned over by `lean`.
 */
export function wreck(c: Ctx, x: number, y: number, s: number, lean = -0.13) {
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + s * 0.12, y + 6, s * 0.6, s * 0.05, 0, 0, Math.PI * 2);
      g.fill();
    },
    12,
  );
  c.save();
  // What lies under the sand isn't drawn.
  c.beginPath();
  c.rect(x - s, y - s * 2, s * 2.4, s * 2);
  c.clip();
  c.translate(x, y);
  c.rotate(lean);
  // u runs stern 0 to bow 1.
  const deck = (u: number) =>
    -s * (0.25 + 0.17 * Math.max(0, u - 0.45) ** 1.6 * 3 + 0.05 * (1 - u) ** 2);
  const X = (u: number) => (u - 0.5) * s;
  const bow: Pt = [X(1.06), deck(1) - s * 0.04];
  const hull = () => {
    c.beginPath();
    c.moveTo(X(0), deck(0));
    for (let i = 1; i <= 20; i++) c.lineTo(X(i / 20), deck(i / 20));
    c.lineTo(bow[0], bow[1]);
    // The stem curves down and under into the sand.
    c.bezierCurveTo(X(1.0), -s * 0.24, X(0.93), -s * 0.04, X(0.8), s * 0.16);
    c.lineTo(X(0.02), s * 0.16);
    c.bezierCurveTo(X(-0.02), 0, X(-0.03), -s * 0.12, X(0), deck(0));
    c.closePath();
  };
  // Mast first, behind the bulwark: broken off, its nest still on it.
  const mx = X(0.44);
  post(c, mx, -s * 0.78, deck(0.44) + 20, s * 0.042, { seed: 150, cap: false });
  // Its splintered top.
  trace(c, [
    [mx - s * 0.021, -s * 0.775],
    [mx - s * 0.012, -s * 0.82],
    [mx - s * 0.003, -s * 0.785],
    [mx + s * 0.008, -s * 0.835],
    [mx + s * 0.021, -s * 0.775],
  ]);
  c.fillStyle = css(SHALLOWS.woodLit);
  c.fill();
  ink(c, 2, 0.8);
  // The yard, hanging by one end, and the rag of sail plumb off it.
  const yl: Pt = [mx - s * 0.23, -s * 0.555],
    yr: Pt = [mx + s * 0.2, -s * 0.625];
  c.save();
  // Cloth hangs straight down whatever the hull does.
  c.beginPath();
  const cloth: Pt[] = [];
  const rag = 14;
  for (let i = 0; i <= rag; i++) {
    const t = 0.05 + (i / rag) * 0.62;
    cloth.push([yl[0] + (yr[0] - yl[0]) * t, yl[1] + (yr[1] - yl[1]) * t]);
  }
  const hang = (i: number) =>
    s * (0.15 + 0.05 * hash01(i, 151) + 0.05 * Math.sin(i * 0.55));
  const plumb: Pt = [Math.sin(lean), Math.cos(lean)];
  cloth.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
  for (let i = rag; i >= 0; i--) {
    const [px, py] = cloth[i],
      len = hang(i);
    c.lineTo(px + plumb[0] * len, py + plumb[1] * len);
  }
  c.closePath();
  const sail = c.createLinearGradient(yl[0], 0, yr[0], 0);
  for (let i = 0; i <= 6; i++)
    sail.addColorStop(
      i / 6,
      css(tone(SHALLOWS.paintCream, i % 2 ? -0.16 : 0.12)),
    );
  c.fillStyle = sail;
  c.fill();
  ink(c, 2, 0.7);
  c.restore();
  const yard = (k: number): Pt[] => [
    [yl[0], yl[1] - k],
    [yr[0], yr[1] - k],
    [yr[0], yr[1] + k],
    [yl[0], yl[1] + k],
  ];
  boards(c, yard(s * 0.011), { seed: 152, width: 9, line: 2 });
  // The crow's nest: a small railed tub round the mast.
  const ny = -s * 0.69;
  boards(
    c,
    [
      [mx - s * 0.068, ny - s * 0.05],
      [mx + s * 0.068, ny - s * 0.05],
      [mx + s * 0.05, ny + s * 0.04],
      [mx - s * 0.05, ny + s * 0.04],
    ],
    { seed: 153, width: s * 0.02, upright: true, line: 2.2 },
  );
  // The shrouds, slack.
  slackRope(c, [mx, -s * 0.72], [X(0.86), deck(0.86)], s * 0.035, 3.4);
  slackRope(c, [mx, -s * 0.72], [X(0.06), deck(0.06)], s * 0.05, 3.4);
  // The stump of a bowsprit: its heel inside the bow, behind the planking,
  // a stay from it down to the stem.
  slackRope(
    c,
    [bow[0] + s * 0.1, bow[1] - s * 0.045],
    [X(0.962), -s * 0.2],
    s * 0.012,
    3.2,
  );
  boards(
    c,
    [
      [bow[0] - s * 0.16, bow[1] + s * 0.05],
      [bow[0] + s * 0.125, bow[1] - s * 0.071],
      [bow[0] + s * 0.112, bow[1] - s * 0.058],
      [bow[0] + s * 0.13, bow[1] - s * 0.049],
      [bow[0] - s * 0.15, bow[1] + s * 0.086],
    ],
    { seed: 159, width: 10, line: 2.2 },
  );
  // Inside the hull, dark, seen where its planks are gone.
  hull();
  c.fillStyle = css(tone(SHALLOWS.woodDeep, -0.15));
  c.fill();
  c.save();
  hull();
  c.clip();
  // Ribs across the gap, lit on their left faces.
  for (let i = 0; i < 12; i++) {
    const u = 0.05 + i * 0.075;
    const rx = X(u);
    trace(c, [
      [rx - s * 0.012, deck(u) - 4],
      [rx + s * 0.012, deck(u) - 4],
      [rx + s * 0.004, s * 0.16],
      [rx - s * 0.02, s * 0.16],
    ]);
    const g = c.createLinearGradient(rx - s * 0.014, 0, rx + s * 0.012, 0);
    g.addColorStop(0, css(SHALLOWS.woodLit));
    g.addColorStop(1, css(SHALLOWS.woodShade));
    c.fillStyle = g;
    c.fill();
    ink(c, 1.8, 0.8);
  }
  // Planking in strakes that follow the sheer; two holes torn through it.
  const holes: readonly [number, number, number, number][] = [
    [0.27, 0.42, 0.115, 0.3],
    [0.68, 0.62, 0.06, 0.2],
  ];
  const strakes = 9;
  const line = (u: number, v: number) => deck(u) + (s * 0.17 - deck(u)) * v;
  for (let k = 0; k < strakes; k++) {
    const v0 = k / strakes,
      v1 = (k + 0.97) / strakes;
    // A strake is broken into lengths by the holes.
    const runs: [number, number][] = [[-0.05, 1.08]];
    for (const [hu, hv, ru, rv] of holes) {
      const dv = ((v0 + v1) / 2 - hv) / rv;
      if (Math.abs(dv) >= 1) continue;
      const half = ru * Math.sqrt(1 - dv * dv);
      const [a, b] = runs.pop()!;
      const j0 = (hash01(k, Math.round(hu * 90)) - 0.5) * 0.035,
        j1 = (hash01(k, Math.round(hu * 90) + 1) - 0.5) * 0.035;
      runs.push([a, hu - half + j0], [hu + half + j1, b]);
    }
    for (const [u0, u1] of runs) {
      const path = () => {
        c.beginPath();
        const n = 22;
        for (let i = 0; i <= n; i++) {
          const u = u0 + ((u1 - u0) * i) / n;
          if (i) c.lineTo(X(u), line(u, v0));
          else c.moveTo(X(u), line(u, v0));
        }
        // Splintered ends.
        c.lineTo(X(u1 + 0.008), line(u1, v0 + (v1 - v0) * 0.35));
        c.lineTo(X(u1 - 0.006), line(u1, v0 + (v1 - v0) * 0.65));
        for (let i = n; i >= 0; i--) {
          const u = u0 + ((u1 - u0) * i) / n;
          c.lineTo(X(u), line(u, v1));
        }
        c.lineTo(X(u0 + 0.008), line(u0, v0 + (v1 - v0) * 0.6));
        c.closePath();
      };
      path();
      c.fillStyle = css(SHALLOWS.wood);
      c.fill();
      path();
      grain(
        c,
        { x: X(u0) - 6, y: -s * 0.62, w: X(u1) - X(u0) + 12, h: s * 0.8 },
        1.25,
        (tx, ty) => {
          const u = tx / s + 0.5;
          const v = (ty - deck(u)) / (s * 0.17 - deck(u));
          const into = v * strakes - k;
          let col = tone(
            k < 2 ? mix(SHALLOWS.paintSea, SHALLOWS.wood, 0.42) : SHALLOWS.wood,
            0.14 -
              into * 0.24 -
              v * 0.24 +
              (hash01(k, 154) - 0.5) * 0.16 +
              (fbm(tx / 60, into * 5, 155 + k, 3) - 0.5) * 0.5,
          );
          // The name board's band stays blank; salt and weed lower down.
          const weed = fbm(tx / 46, ty / 30, 156, 3);
          if (v > 0.5 && weed > 0.54)
            col = mix(col, SHALLOWS.weed, clamp01((weed - 0.54) * 6) * 0.6);
          if (v > 0.72) col = mix(col, SHALLOWS.woodDeep, (v - 0.72) * 1.5);
          return [...col, 255] as [number, number, number, number];
        },
      );
      path();
      ink(c, 1.7, 0.72);
      // Treenails at the ribs.
      for (let i = 0; i < 12; i++) {
        const u = 0.05 + i * 0.075;
        if (u < u0 + 0.01 || u > u1 - 0.01) continue;
        c.beginPath();
        c.arc(X(u) - s * 0.004, line(u, (v0 + v1) / 2), 1.7, 0, Math.PI * 2);
        c.fillStyle = css(SHALLOWS.woodDeep, 0.7);
        c.fill();
      }
    }
  }
  const r = rng(157);
  for (let i = 0; i < 90; i++) {
    const u = r(),
      v = 0.45 + r() * 0.4;
    if (
      holes.some(
        ([hu, hv, ru, rv]) =>
          ((u - hu) / ru) ** 2 + ((v - hv) / rv) ** 2 < 1.15,
      )
    )
      continue;
    if (fbm(u * 9, v * 6, 158, 2) < 0.5) continue;
    barnacle(c, X(u), line(u, v), 1.8 + r() * 3);
  }
  c.restore();
  hull();
  ink(c, 2.8, 0.85);
  // The rail along the sheer, and the stump of a bowsprit.
  c.beginPath();
  for (let i = 0; i <= 20; i++) {
    const u = i / 20;
    if (i) c.lineTo(X(u), deck(u) - 3);
    else c.moveTo(X(u) - 4, deck(u) - 3);
  }
  c.lineTo(bow[0], bow[1] - 3);
  ink(c, 8, 0.85);
  // The bowsprit lashed down where it crosses the stem.
  for (const k of [0, 1, 2]) {
    const lx = bow[0] - s * (0.012 + k * 0.012);
    slackRope(
      c,
      [lx - s * 0.004, bow[1] - s * (0.014 - k * 0.005)],
      [lx + s * 0.002, bow[1] + s * (0.034 + k * 0.004)],
      0,
      4.4,
    );
  }
  hangingWeed(c, X(0.5), deck(0.5) - 2, s * 0.09, 160);
  c.restore();
  // Sand banked over its foot, and weed caught against it.
  const bank = () => {
    c.beginPath();
    c.moveTo(x - s * 0.72, y + s * 0.035);
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const px = x - s * 0.7 + t * s * 1.36;
      const lift =
        Math.sin(t * Math.PI) ** 0.6 *
        s *
        (0.035 + 0.05 * fbm(t * 6, 0.5, 161, 2));
      c.lineTo(px, y + s * 0.02 - lift);
    }
    c.lineTo(x + s * 0.68, y + s * 0.035);
    c.quadraticCurveTo(x, y + s * 0.085, x - s * 0.72, y + s * 0.035);
    c.closePath();
  };
  bank();
  c.fillStyle = css(SHALLOWS.sand);
  c.fill();
  bank();
  grain(
    c,
    { x: x - s * 0.75, y: y - s * 0.1, w: s * 1.5, h: s * 0.2 },
    1.25,
    (tx, ty) => {
      const up = clamp01((y + s * 0.05 - ty) / (s * 0.1));
      const rip = Math.sin(
        ty / 3.4 + (fbm(tx / 40, ty / 12, 162, 3) - 0.5) * 9,
      );
      const col = tone(
        mix(SHALLOWS.sandWet, SHALLOWS.sandDry, clamp01(up * 1.1)),
        rip * 0.07 + (fbm(tx / 5, ty / 3, 163, 2) - 0.5) * 0.16,
      );
      // Its foot fades into the wet flat.
      const edge = clamp01((y + s * 0.055 - ty) / 10);
      return [...col, 255 * Math.min(1, 0.25 + edge)] as [
        number,
        number,
        number,
        number,
      ];
    },
  );
  for (let i = 0; i < 5; i++)
    weedClump(c, x - s * (0.5 - i * 0.24), y + s * 0.02, 30, 164 + i);
}

/** The anchor, fluke in the sand at (x, y), leaning, `s` tall, its chain away. */
export function shipAnchor(c: Ctx, x: number, y: number, s: number) {
  contact(c, x + s * 0.1, y, s * 0.6, s * 0.09);
  anchorChain(c, x, y, s);
  c.save();
  c.translate(x, y);
  c.rotate(0.3);
  const iron = (pts: readonly Pt[]) => {
    trace(c, pts);
    c.fillStyle = css(SHALLOWS.iron);
    c.fill();
    trace(c, pts);
    grain(c, { x: -s, y: -s * 1.2, w: s * 2, h: s * 1.6 }, 1, (tx, ty) => {
      const rust = fbm(tx / 14, ty / 12, 171, 3);
      let col = mix(SHALLOWS.iron, SHALLOWS.rust, clamp01((rust - 0.42) * 4));
      col = tone(
        col,
        (fbm(tx / 3, ty / 3, 172, 2) - 0.5) * 0.4 - (tx / s) * 0.25,
      );
      return [...col, 255] as [number, number, number, number];
    });
    trace(c, pts);
    ink(c, 2.4, 0.85);
  };
  // Shank, stock, then the curved arms with their flukes.
  iron([
    [-s * 0.045, -s * 0.92],
    [s * 0.045, -s * 0.92],
    [s * 0.065, 0],
    [-s * 0.065, 0],
  ]);
  const arm = (side: 1 | -1): Pt[] => {
    const pts: Pt[] = [];
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * 1.15;
      pts.push([
        side * Math.sin(a) * s * 0.5,
        s * 0.06 - (1 - Math.cos(a)) * s * 0.5,
      ]);
    }
    for (let i = 10; i >= 0; i--) {
      const a = (i / 10) * 1.15;
      pts.push([
        side * Math.sin(a) * s * 0.4,
        -s * 0.07 - (1 - Math.cos(a)) * s * 0.42,
      ]);
    }
    return pts;
  };
  iron(arm(-1));
  iron(arm(1));
  for (const side of [-1, 1] as const)
    iron([
      [side * s * 0.33, -s * 0.18],
      [side * s * 0.47, -s * 0.44],
      [side * s * 0.6, -s * 0.16],
    ]);
  boards(
    c,
    [
      [-s * 0.36, -s * 0.8],
      [s * 0.36, -s * 0.8],
      [s * 0.33, -s * 0.71],
      [-s * 0.33, -s * 0.71],
    ],
    { seed: 173, width: s * 0.05, line: 2.2 },
  );
  c.beginPath();
  c.arc(0, -s * 1.0, s * 0.085, 0, Math.PI * 2);
  ink(c, 9, 0.9);
  c.beginPath();
  c.arc(0, -s * 1.0, s * 0.085, 0, Math.PI * 2);
  c.lineWidth = pen(5);
  c.strokeStyle = css(tone(SHALLOWS.iron, 0.12));
  c.stroke();
  c.restore();
  // Sand scoured up over the fluke that dug in.
  sandHeap(c, x + s * 0.08, y + s * 0.13, s * 1.4, s * 0.17, 176);
  weedClump(c, x - s * 0.2, y + s * 0.07, s * 0.24, 174);
}

/** A low heap of sand, its foot at (x, y) lost in the sand round it. */
function sandHeap(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
) {
  const top = (tx: number) => {
    const t = clamp01((tx - x) / w + 0.5);
    return (
      y -
      h * Math.sin(t * Math.PI) ** 1.3 * (0.72 + 0.5 * fbm(t * 4, 0, seed, 2))
    );
  };
  texture(c, x - w / 2, y - h * 1.3, w, h * 1.3, 1, (tx, ty) => {
    const under = ty - top(tx);
    if (under < 0) return [0, 0, 0, 0];
    const col = tone(
      mix(SHALLOWS.sandDry, SHALLOWS.sand, clamp01(under / h)),
      (fbm(tx / 5, ty / 3, seed + 1, 2) - 0.5) * 0.16,
    );
    return [
      ...col,
      255 * clamp01(under / 1.5) * clamp01((y - ty) / (h * 0.45)),
    ] as [number, number, number, number];
  });
}

/**
 * The anchor's chain, link by link: plumb from the ring in its shank's head
 * to the sand, then off along it to the left, where it goes under.
 */
function anchorChain(c: Ctx, x: number, y: number, s: number) {
  const LINK = s * 0.085;
  const ring: Pt = [x + s * 0.3, y - s * 0.88];
  const links: { at: Pt; turn: number }[] = [];
  for (let h = ring[1]; h < y - s * 0.1; h += LINK)
    links.push({ at: [ring[0], h], turn: Math.PI / 2 });
  // It lands in a loose bend and runs away over the sand.
  const lie = (d: number): Pt => [
    ring[0] - d,
    y - s * 0.08 + Math.sin(d / (s * 0.155)) * s * 0.035,
  ];
  for (let d = 0; d < s * 1.95; d += LINK) {
    const a = lie(d),
      b = lie(d + LINK);
    links.push({ at: a, turn: Math.atan2(b[1] - a[1], b[0] - a[0]) });
  }
  links.forEach(({ at: [cx, cy], turn }, i) => {
    const path = (grow: number) => {
      c.beginPath();
      c.ellipse(
        cx,
        cy,
        s * 0.055 + grow,
        s * (i % 2 ? 0.014 : 0.032) + grow,
        turn,
        0,
        Math.PI * 2,
      );
    };
    path(0.8);
    ink(c, 5, 0.85);
    path(0);
    c.lineWidth = pen(2.4);
    c.strokeStyle = css(i % 3 ? SHALLOWS.iron : SHALLOWS.rust);
    c.stroke();
  });
  const [ex, ey] = lie(s * 1.95);
  sandHeap(c, ex, ey + s * 0.1, s * 0.5, s * 0.17, 178);
}

/**
 * Old mooring posts going off across the Flats, nearest first: [x, foot,
 * height, lean], none the same, a rag of rope between two.
 */
export function oldPosts(
  c: Ctx,
  at: readonly (readonly [number, number, number, number])[],
) {
  [...at].reverse().forEach(([x, foot, h, lean], i) => {
    const w = h * 0.17;
    contact(c, x + w * 0.4, foot, w * 1.7, w * 0.4);
    c.save();
    c.translate(x, foot);
    c.rotate(lean);
    post(c, 0, -h, 6, w, { seed: 178 + i, wet: h * 0.34, cap: i % 3 !== 1 });
    c.restore();
    weedClump(c, x - w * 0.6, foot + 2, w * 1.5, 182 + i);
  });
}
