/**
 * The creative assets' key art, v6 (owner, 8 Dec: "t thích kiểu header với
 * search m làm lúc ban đầu ... nâng cấp chất lượng lên, làm cử chỉ hành động
 * của mỗi tướng sinh động lên giống như một tranh vẽ các tướng tương tác với
 * nhau"). v1's idea, raised: Poster's sunburst, the meadow court with its
 * ring, and Voltkit as the hero in the middle; round it, every champion in
 * an action pose of its own, interacting with the others like an
 * illustration (sparring, dodging, a skill hitting a rival, a cheeky
 * reaction) instead of standing in a row casting at the middle.
 *
 * A scene is data (DIRECTIONS): who stands where, in what pose and mood,
 * and the effects between them, in stage units: x across from the safe
 * area's centre and y down from its top, both in units of its height S, so
 * one scene fits the header (21:9) and search (3:2) canvases. What must
 * read sits inside Apple's safe area (|x| <= 1.05, 0 <= y <= 1); the rest
 * is "auxiliary art" kept within |x| <= 1.8 so the search canvas shows it.
 *
 * Champions are the game's own art (creatureSvg through pose.ts, which keeps
 * the 0.8 line weight of art-outline.ts) with no extra ink rim; colours come
 * from the game's tokens, each element in its own colour.
 */
import type { CharacterId } from "../../packages/shared/src/index";
import { CHARACTERS } from "../../packages/shared/src/index";
import type { Mood } from "../../apps/client/src/creature-design";
import { token } from "../app-store/compose";
import type { Format } from "./creative-assets";
import { posedSvg, type Pose } from "./pose";
import { readFileSync } from "node:fs";

/** The game's own skill effects, captured by skill-fx.spec.ts. */
const FX_DIR = "scripts/store-art/fx";

const INK = token("ink");
const PAPER = token("paper");
const GOLD = token("gold");
const EL = (e: string) => token(`el-${e.toLowerCase()}`);
const el = (id: CharacterId) => EL(CHARACTERS[id].element);

/** One champion in the scene. */
export type Actor = {
  id: CharacterId;
  /** Feet (on the ground, even when lifted), in stage units. */
  x: number;
  y: number;
  /** Height, in stage units. */
  h: number;
  facing?: "down" | "left" | "up";
  /** Mirror: a "left" profile then looks right. */
  flip?: boolean;
  mood?: Mood;
  pose?: Pose;
  /** Lean, degrees clockwise (after the mirror). */
  rot?: number;
  /** Off the ground by this much (stage units): a jump, a dodge. */
  lift?: number;
  /** Its element ring on the ground (as in a match). */
  ring?: boolean;
};

/** An effect, in stage units; `front` draws it over the champions. */
export type Fx =
  | {
      kind: "shot";
      from: [number, number];
      to: [number, number];
      w: number;
      el: string;
      front?: boolean;
    }
  | {
      kind: "bolt";
      from: [number, number];
      to: [number, number];
      w: number;
      front?: boolean;
    }
  | {
      kind: "beam";
      from: [number, number];
      to: [number, number];
      w: number;
      el: string;
      front?: boolean;
    }
  | {
      kind: "wave";
      from: [number, number];
      to: [number, number];
      w: number;
      el: string;
      front?: boolean;
    }
  | {
      kind: "vine";
      from: [number, number];
      to: [number, number];
      w: number;
      front?: boolean;
    }
  | {
      kind: "hit";
      at: [number, number];
      r: number;
      fill?: string;
      front?: boolean;
    }
  | {
      kind: "shield";
      at: [number, number];
      r: number;
      el: string;
      front?: boolean;
    }
  | {
      kind: "flash";
      at: [number, number];
      r: number;
      el: string;
      front?: boolean;
    }
  | { kind: "dizzy"; at: [number, number]; r: number; front?: boolean }
  | { kind: "sweat"; at: [number, number]; r: number; front?: boolean }
  | {
      kind: "speed";
      at: [number, number];
      len: number;
      dir: 1 | -1;
      n?: number;
      front?: boolean;
    }
  | { kind: "dust"; at: [number, number]; r: number; front?: boolean }
  /**
   * A skill as the game draws it (skill-fx.spec.ts captured it into
   * scripts/store-art/fx/<file>.png): laid so that its caster's and target's
   * spots land on `from` and `to`, mirrored when the target is on the left.
   */
  | {
      kind: "game";
      file: string;
      from: [number, number];
      to: [number, number];
      /** Bigger or smaller than the from-to distance makes it. */
      size?: number;
      opacity?: number;
      front?: boolean;
    }
  | {
      kind: "splash";
      at: [number, number];
      r: number;
      el: string;
      front?: boolean;
    }
  | {
      kind: "burst";
      at: [number, number];
      r: number;
      fill: string;
      points?: number;
      front?: boolean;
    };

export type Direction = {
  title: string;
  /** The sky: left and right colours (token names). */
  sky: [string, string];
  /** The hero's starburst centre. */
  star: [number, number];
  starR: number;
  actors: Actor[];
  fx: Fx[];
};

const f1 = (v: number) => v.toFixed(1);

/** A seeded random sequence, so every run draws the same picture. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function artV6(f: Format, d: Direction, guides = false) {
  const W = f.width;
  const H = f.height;
  const s = f.safe;
  const S = s.h;
  const cx = s.x + s.w / 2;
  const X = (x: number) => cx + x * S;
  const Y = (y: number) => s.y + y * S;
  const r = rng(11);
  const parts: string[] = [];
  const u = S / 40; // a small unit for strokes

  // ---------- backdrop: sunburst, Poster dots and stripes ----------
  const [sx, sy] = [X(d.star[0]), Y(d.star[1])];
  const R = Math.hypot(W, H) * 1.2;
  const rays = Array.from({ length: 30 }, (_, i) => {
    const a0 = (i / 30) * 2 * Math.PI;
    const a1 = ((i + 0.5) / 30) * 2 * Math.PI;
    return `<polygon points="${f1(sx)},${f1(sy)} ${f1(sx + R * Math.cos(a0))},${f1(sy + R * Math.sin(a0))} ${f1(sx + R * Math.cos(a1))},${f1(sy + R * Math.sin(a1))}" fill="#fff" fill-opacity=".15"/>`;
  }).join("");
  const [l, rt] = d.sky.map(token);
  parts.push(`<div style="position:absolute;inset:0;z-index:0;background:
      radial-gradient(circle, ${INK}2e ${f1(S * 0.009)}px, transparent ${f1(S * 0.012)}px) 0 0 / ${f1(S * 0.045)}px ${f1(S * 0.045)}px,
      repeating-linear-gradient(118deg, #ffffff14 0 ${f1(S * 0.09)}px, transparent ${f1(S * 0.09)}px ${f1(S * 0.27)}px),
      linear-gradient(100deg, ${l} 0%, color-mix(in srgb, ${l} 65%, ${GOLD}) 36%, ${GOLD} 50%, color-mix(in srgb, ${rt} 70%, ${PAPER}) 64%, ${rt} 100%)"></div>
    <svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:0">${rays}</svg>`);

  // ---------- the court: the meadow's green in perspective ----------
  const top = Y(0.58);
  const lines = Array.from({ length: 10 }, (_, i) => {
    const t = (i + 1) / 10;
    const y = top + (H - top) * t * t;
    return `<path d="M0 ${f1(y)} Q${f1(cx)} ${f1(y - S * 0.12 * (1 - t))} ${W} ${f1(y)}" fill="none" stroke="#fff" stroke-opacity=".09" stroke-width="${f1(u * 0.5)}"/>`;
  }).join("");
  const spokes = Array.from({ length: 17 }, (_, i) => {
    const k = i - 8;
    return `<line x1="${f1(cx + k * S * 0.28)}" y1="${f1(top)}" x2="${f1(cx + k * S * 0.9)}" y2="${H}" stroke="#fff" stroke-opacity=".07" stroke-width="${f1(u * 0.5)}"/>`;
  }).join("");
  // Grass tufts scattered on the near court.
  const tufts = Array.from({ length: 70 }, () => {
    const x = r() * W;
    const t = r();
    const y = top + S * 0.08 + (H - top) * t;
    const k = 0.4 + t * 1.2;
    const g = `M${f1(x - u * k)} ${f1(y)} q${f1(u * 0.4 * k)} ${f1(-u * 1.6 * k)} ${f1(u * 0.6 * k)} ${f1(-u * 2.2 * k)} M${f1(x)} ${f1(y)} q${f1(u * 0.2 * k)} ${f1(-u * 2 * k)} ${f1(-u * 0.3 * k)} ${f1(-u * 2.8 * k)} M${f1(x + u * k)} ${f1(y)} q${f1(-u * 0.2 * k)} ${f1(-u * 1.4 * k)} ${f1(u * 0.5 * k)} ${f1(-u * 2 * k)}`;
    return `<path d="${g}" fill="none" stroke="color-mix(in srgb, ${EL("nature")} 55%, ${INK})" stroke-opacity=".55" stroke-width="${f1(u * 0.35 * k)}" stroke-linecap="round"/>`;
  }).join("");
  parts.push(`<svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:1">
    <defs>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="color-mix(in srgb, ${EL("nature")} 80%, ${PAPER})"/>
        <stop offset="1" stop-color="color-mix(in srgb, ${EL("nature")} 50%, ${INK})"/>
      </linearGradient>
      <radialGradient id="vig" cx="${f1((cx / W) * 100)}%" cy="${f1((Y(0.5) / H) * 100)}%" r="75%">
        <stop offset=".5" stop-color="${INK}" stop-opacity="0"/>
        <stop offset="1" stop-color="${INK}" stop-opacity=".5"/>
      </radialGradient>
    </defs>
    <path d="M0 ${f1(top + S * 0.1)} Q${f1(cx)} ${f1(top - S * 0.14)} ${W} ${f1(top + S * 0.1)} L${W} ${H} L0 ${H}Z" fill="url(#floor)" stroke="${INK}" stroke-width="${f1(u)}"/>
    ${lines}${spokes}${tufts}
    <ellipse cx="${f1(cx)}" cy="${f1(Y(0.95))}" rx="${f1(S * 1.25)}" ry="${f1(S * 0.24)}" fill="none" stroke="${PAPER}" stroke-opacity=".85" stroke-width="${f1(u * 0.9)}" stroke-dasharray="${f1(S * 0.07)} ${f1(S * 0.045)}"/>
    <rect width="${W}" height="${H}" fill="url(#vig)"/>
  </svg>`);

  // ---------- the hero's starburst ----------
  const star = (
    cxp: number,
    cyp: number,
    rad: number,
    fill: string,
    n: number,
    z: number,
  ) => {
    const pts = Array.from({ length: n * 2 }, (_, i) => {
      const a = (Math.PI * i) / n - Math.PI / 2;
      const rr = i % 2 ? rad * 0.6 : rad;
      return `${f1(cxp + rr * Math.cos(a))},${f1(cyp + rr * Math.sin(a))}`;
    }).join(" ");
    return `<svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:${z};overflow:visible"><polygon points="${pts}" fill="${fill}" stroke="${INK}" stroke-width="${f1(u * 0.9)}" stroke-linejoin="round"/></svg>`;
  };
  parts.push(
    star(sx, sy, d.starR * S, GOLD, 16, 3),
    star(sx, sy, d.starR * S * 0.56, PAPER, 12, 3),
  );

  // ---------- effects ----------
  const back: string[] = [];
  const front: string[] = [];
  const defs = `<defs>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${f1(S * 0.012)}"/></filter>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${f1(S * 0.004)}"/></filter>
  </defs>`;
  const gameBack: string[] = [];
  const gameFront: string[] = [];
  for (const e of d.fx) {
    const out = e.front ? front : back;
    switch (e.kind) {
      case "game": {
        const meta = JSON.parse(
          readFileSync(`${FX_DIR}/${e.file}.json`, "utf8"),
        ) as {
          w: number;
          h: number;
          from: { x: number; y: number };
          to: { x: number; y: number };
        };
        const png = readFileSync(`${FX_DIR}/${e.file}.png`).toString("base64");
        const vx = meta.to.x - meta.from.x,
          vy = meta.to.y - meta.from.y;
        const Vx = X(e.to[0]) - X(e.from[0]),
          Vy = Y(e.to[1]) - Y(e.from[1]);
        const mirror = Vx < 0 !== vx < 0;
        const scale = (Math.hypot(Vx, Vy) / Math.hypot(vx, vy)) * (e.size ?? 1);
        const rot =
          ((Math.atan2(Vy, mirror ? -Vx : Vx) - Math.atan2(vy, vx)) * 180) /
          Math.PI;
        (e.front ? gameFront : gameBack).push(
          `<img src="data:image/png;base64,${png}" style="position:absolute;display:block;left:${f1(X(e.from[0]) - meta.from.x)}px;top:${f1(Y(e.from[1]) - meta.from.y)}px;width:${meta.w}px;height:${meta.h}px;transform-origin:${meta.from.x}px ${meta.from.y}px;transform:scaleX(${mirror ? -1 : 1}) rotate(${f1(rot)}deg) scale(${scale.toFixed(4)});opacity:${e.opacity ?? 1};z-index:${e.front ? 81 : 5}">`,
        );
        break;
      }
      case "shot": {
        // A comet: glowing tapered trail to a ball with a cream core.
        const [x1, y1, x2, y2] = [
          X(e.from[0]),
          Y(e.from[1]),
          X(e.to[0]),
          Y(e.to[1]),
        ];
        const w = e.w * S;
        const dx = x2 - x1,
          dy = y2 - y1,
          len = Math.hypot(dx, dy);
        const nx = -dy / len,
          ny = dx / len;
        const p = (t: number, k: number) =>
          `${f1(x1 + dx * t + nx * k)},${f1(y1 + dy * t + ny * k)}`;
        const trail = `M${p(0, 0)} Q${p(0.6, w * 0.3)} ${p(1, w * 0.45)} L${p(1, -w * 0.45)} Q${p(0.6, -w * 0.3)} ${p(0, 0)}Z`;
        const c = EL(e.el);
        out.push(
          `<path d="${trail}" fill="${c}" opacity=".55" filter="url(#glow)"/>`,
          `<path d="${trail}" fill="${c}" opacity=".9"/>`,
          `<circle cx="${f1(x2)}" cy="${f1(y2)}" r="${f1(w * 0.75)}" fill="${c}" filter="url(#glow)"/>`,
          `<circle cx="${f1(x2)}" cy="${f1(y2)}" r="${f1(w * 0.55)}" fill="${c}" stroke="${INK}" stroke-width="${f1(u * 0.6)}"/>`,
          `<circle cx="${f1(x2 - (dx / len) * w * 0.12)}" cy="${f1(y2 - (dy / len) * w * 0.12)}" r="${f1(w * 0.3)}" fill="${PAPER}"/>`,
        );
        break;
      }
      case "beam": {
        const [x1, y1, x2, y2] = [
          X(e.from[0]),
          Y(e.from[1]),
          X(e.to[0]),
          Y(e.to[1]),
        ];
        const w = e.w * S;
        const c = EL(e.el);
        out.push(
          `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${f1(w * 1.8)}" stroke-linecap="round" opacity=".6" filter="url(#glow)"/>`,
          `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round"/>`,
          `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="#fff" stroke-width="${f1(w * 0.35)}" stroke-linecap="round"/>`,
        );
        break;
      }
      case "bolt": {
        const [x1, y1, x2, y2] = [
          X(e.from[0]),
          Y(e.from[1]),
          X(e.to[0]),
          Y(e.to[1]),
        ];
        const w = e.w * S;
        const n = 6;
        const dx = x2 - x1,
          dy = y2 - y1,
          len = Math.hypot(dx, dy);
        const pts: string[] = [];
        for (let i = 0; i <= n; i++) {
          const t = i / n;
          const off = i && i < n ? (i % 2 ? 1 : -1) * w * (2 + r() * 1.5) : 0;
          pts.push(
            `${f1(x1 + dx * t + (-dy / len) * off)},${f1(y1 + dy * t + (dx / len) * off)}`,
          );
        }
        const P = pts.join(" ");
        out.push(
          `<polyline points="${P}" fill="none" stroke="${EL("electric")}" stroke-width="${f1(w * 2.4)}" stroke-linejoin="miter" opacity=".7" filter="url(#glow)"/>`,
          `<polyline points="${P}" fill="none" stroke="${INK}" stroke-width="${f1(w * 1.5)}" stroke-linejoin="miter"/>`,
          `<polyline points="${P}" fill="none" stroke="${EL("electric")}" stroke-width="${f1(w)}" stroke-linejoin="miter"/>`,
          `<polyline points="${P}" fill="none" stroke="#fff" stroke-width="${f1(w * 0.35)}" stroke-linejoin="miter"/>`,
        );
        break;
      }
      case "wave": {
        // A curling wave from `from` that breaks over `to`.
        const [x1, y1, x2, y2] = [
          X(e.from[0]),
          Y(e.from[1]),
          X(e.to[0]),
          Y(e.to[1]),
        ];
        const w = e.w * S;
        const c = EL(e.el);
        const dir = x2 > x1 ? 1 : -1;
        const crest = Math.min(y1, y2) - w * 1.2;
        const body = `M${f1(x1)} ${f1(y1 + w * 0.3)} C${f1(x1 + dir * w * 0.2)} ${f1(crest)}, ${f1(x2 - dir * w * 0.2)} ${f1(crest - w * 0.3)}, ${f1(x2 + dir * w * 0.35)} ${f1(crest + w * 0.2)} q${f1(-dir * w * 0.45)} ${f1(-w * 0.05)} ${f1(-dir * w * 0.35)} ${f1(w * 0.5)} C${f1(x2 - dir * w * 0.2)} ${f1(y2)}, ${f1(x1 + dir * w * 0.6)} ${f1(y1 + w * 0.5)}, ${f1(x1)} ${f1(y1 + w * 0.3)}Z`;
        const foam = `M${f1(x1 + dir * w * 0.1)} ${f1(y1 - w * 0.2)} C${f1(x1 + dir * w * 0.25)} ${f1(crest + w * 0.05)}, ${f1(x2 - dir * w * 0.2)} ${f1(crest - w * 0.25)}, ${f1(x2 + dir * w * 0.3)} ${f1(crest + w * 0.22)}`;
        const drops = Array.from({ length: 14 }, () => {
          const x = x2 + dir * w * (0.2 + r() * 0.7);
          const y = crest + (r() - 0.3) * w * 0.9;
          const rr = w * (0.04 + r() * 0.06);
          return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rr)}" ry="${f1(rr * 1.3)}" fill="#fff" stroke="${c}" stroke-width="${f1(u * 0.3)}"/>`;
        }).join("");
        out.push(
          `<path d="${body}" fill="${c}" opacity=".6" filter="url(#glow)"/>`,
          `<path d="${body}" fill="${c}" stroke="${INK}" stroke-width="${f1(u * 0.7)}" stroke-linejoin="round"/>`,
          `<path d="${foam}" fill="none" stroke="#fff" stroke-width="${f1(w * 0.12)}" stroke-linecap="round"/>`,
          drops,
        );
        break;
      }
      case "vine": {
        const [x1, y1, x2, y2] = [
          X(e.from[0]),
          Y(e.from[1]),
          X(e.to[0]),
          Y(e.to[1]),
        ];
        const w = e.w * S;
        const mx = (x1 + x2) / 2,
          my = Math.min(y1, y2) - Math.abs(x2 - x1) * 0.35;
        const path = `M${f1(x1)} ${f1(y1)} Q${f1(mx)} ${f1(my)} ${f1(x2)} ${f1(y2)}`;
        const leaves = Array.from({ length: 6 }, (_, i) => {
          const t = (i + 1) / 7;
          const x = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t * t * x2;
          const y = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t * t * y2;
          const a = (i % 2 ? 1 : -1) * 40 + (x2 > x1 ? -20 : 200);
          return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(w * 1.6)}" ry="${f1(w * 0.7)}" transform="rotate(${a} ${f1(x)} ${f1(y)}) translate(${f1(w * 1.3)} 0)" fill="${EL("nature")}" stroke="${INK}" stroke-width="${f1(u * 0.5)}"/>`;
        }).join("");
        out.push(
          `<path d="${path}" fill="none" stroke="${INK}" stroke-width="${f1(w * 1.5)}" stroke-linecap="round"/>`,
          `<path d="${path}" fill="none" stroke="color-mix(in srgb, ${EL("nature")} 70%, ${INK})" stroke-width="${f1(w)}" stroke-linecap="round"/>`,
          leaves,
        );
        break;
      }
      case "hit":
      case "burst": {
        const [x, y] = [X(e.at[0]), Y(e.at[1])];
        const rad = e.r * S;
        const n = e.kind === "burst" ? (e.points ?? 12) : 10;
        const fill =
          e.kind === "burst" ? token(e.fill) : e.fill ? token(e.fill) : "#fff";
        const pts = Array.from({ length: n * 2 }, (_, i) => {
          const a = (Math.PI * i) / n + 0.2;
          const rr = i % 2 ? rad * 0.45 : rad * (0.85 + r() * 0.3);
          return `${f1(x + rr * Math.cos(a))},${f1(y + rr * Math.sin(a))}`;
        }).join(" ");
        out.push(
          `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rad * 1.1)}" fill="${fill}" opacity=".5" filter="url(#glow)"/>`,
          `<polygon points="${pts}" fill="${fill}" stroke="${INK}" stroke-width="${f1(u * 0.7)}" stroke-linejoin="round"/>`,
        );
        if (e.kind === "hit")
          out.push(
            ...Array.from({ length: 6 }, (_, i) => {
              const a = (i / 6) * 2 * Math.PI + 0.4;
              return `<line x1="${f1(x + Math.cos(a) * rad * 1.15)}" y1="${f1(y + Math.sin(a) * rad * 1.15)}" x2="${f1(x + Math.cos(a) * rad * 1.6)}" y2="${f1(y + Math.sin(a) * rad * 1.6)}" stroke="${INK}" stroke-width="${f1(u * 0.6)}" stroke-linecap="round"/>`;
            }),
          );
        break;
      }
      case "shield": {
        const [x, y] = [X(e.at[0]), Y(e.at[1])];
        const rad = e.r * S;
        const c = EL(e.el);
        out.push(
          `<path d="M${f1(x - rad * 0.3)} ${f1(y - rad)} A${f1(rad)} ${f1(rad)} 0 0 1 ${f1(x - rad * 0.3)} ${f1(y + rad)}" fill="none" stroke="${c}" stroke-width="${f1(rad * 0.22)}" opacity=".55" filter="url(#glow)"/>`,
          `<path d="M${f1(x - rad * 0.3)} ${f1(y - rad)} A${f1(rad)} ${f1(rad)} 0 0 1 ${f1(x - rad * 0.3)} ${f1(y + rad)}" fill="${c}" fill-opacity=".25" stroke="${c}" stroke-width="${f1(rad * 0.08)}"/>`,
          `<path d="M${f1(x)} ${f1(y - rad * 0.7)} A${f1(rad * 0.8)} ${f1(rad * 0.8)} 0 0 1 ${f1(x + rad * 0.2)} ${f1(y - rad * 0.2)}" fill="none" stroke="#fff" stroke-width="${f1(rad * 0.06)}" stroke-linecap="round"/>`,
        );
        break;
      }
      case "flash": {
        const [x, y] = [X(e.at[0]), Y(e.at[1])];
        const rad = e.r * S;
        const c = EL(e.el);
        out.push(
          `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rad)}" fill="${c}" opacity=".55" filter="url(#glow)"/>`,
          ...Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * 2 * Math.PI;
            const r1 = rad * 0.35,
              r2 = rad * (i % 2 ? 0.8 : 1.15);
            return `<line x1="${f1(x + Math.cos(a) * r1)}" y1="${f1(y + Math.sin(a) * r1)}" x2="${f1(x + Math.cos(a) * r2)}" y2="${f1(y + Math.sin(a) * r2)}" stroke="#fff" stroke-width="${f1(rad * 0.07)}" stroke-linecap="round"/>`;
          }),
          `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rad * 0.3)}" fill="#fff"/>`,
        );
        break;
      }
      case "dizzy": {
        // Little stars circling a dazed head.
        const [x, y] = [X(e.at[0]), Y(e.at[1])];
        const rad = e.r * S;
        out.push(
          `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rad)}" ry="${f1(rad * 0.32)}" fill="none" stroke="${INK}" stroke-width="${f1(u * 0.4)}" stroke-dasharray="${f1(u)} ${f1(u * 0.8)}" opacity=".7"/>`,
          ...[0, 1.9, 3.8].map((a) => {
            const px = x + Math.cos(a) * rad;
            const py = y + Math.sin(a) * rad * 0.32;
            const k = rad * 0.28;
            const pts = Array.from({ length: 10 }, (_, i) => {
              const b = (Math.PI * i) / 5 - Math.PI / 2;
              const rr = i % 2 ? k * 0.45 : k;
              return `${f1(px + rr * Math.cos(b))},${f1(py + rr * Math.sin(b))}`;
            }).join(" ");
            return `<polygon points="${pts}" fill="${GOLD}" stroke="${INK}" stroke-width="${f1(u * 0.45)}" stroke-linejoin="round"/>`;
          }),
        );
        break;
      }
      case "sweat": {
        const [x, y] = [X(e.at[0]), Y(e.at[1])];
        const k = e.r * S;
        out.push(
          `<path d="M${f1(x)} ${f1(y - k)} C${f1(x + k * 0.7)} ${f1(y - k * 0.1)}, ${f1(x + k * 0.6)} ${f1(y + k * 0.7)}, ${f1(x)} ${f1(y + k * 0.7)} C${f1(x - k * 0.6)} ${f1(y + k * 0.7)}, ${f1(x - k * 0.7)} ${f1(y - k * 0.1)}, ${f1(x)} ${f1(y - k)}Z" fill="${EL("water")}" stroke="${INK}" stroke-width="${f1(u * 0.45)}"/>`,
          `<ellipse cx="${f1(x - k * 0.2)}" cy="${f1(y + k * 0.1)}" rx="${f1(k * 0.15)}" ry="${f1(k * 0.25)}" fill="#fff"/>`,
        );
        break;
      }
      case "speed": {
        const [x, y] = [X(e.at[0]), Y(e.at[1])];
        const n = e.n ?? 5;
        out.push(
          ...Array.from({ length: n }, (_, i) => {
            const yy = y + (i - (n - 1) / 2) * S * 0.05;
            const L = e.len * S * (0.6 + r() * 0.5);
            const x0 = x - e.dir * r() * S * 0.05;
            return `<line x1="${f1(x0)}" y1="${f1(yy)}" x2="${f1(x0 - e.dir * L)}" y2="${f1(yy)}" stroke="#fff" stroke-opacity=".85" stroke-width="${f1(u * 0.55)}" stroke-linecap="round"/>`;
          }),
        );
        break;
      }
      case "splash": {
        // Drops flying out from a hit, in the element's colour.
        const [x, y] = [X(e.at[0]), Y(e.at[1])];
        const k = e.r * S;
        const c = EL(e.el);
        out.push(
          `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(k * 0.7)}" fill="${c}" opacity=".5" filter="url(#glow)"/>`,
          ...Array.from({ length: 11 }, (_, i) => {
            const a = -Math.PI * (0.05 + (i / 10) * 0.9) + (r() - 0.5) * 0.3;
            const d = k * (0.6 + r() * 0.7);
            const rr = k * (0.1 + r() * 0.1);
            const px = x + Math.cos(a) * d;
            const py = y + Math.sin(a) * d;
            const rot = (a * 180) / Math.PI + 90;
            return `<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="${f1(rr)}" ry="${f1(rr * 1.6)}" transform="rotate(${f1(rot)} ${f1(px)} ${f1(py)})" fill="${c}" stroke="${INK}" stroke-width="${f1(u * 0.4)}"/><ellipse cx="${f1(px - rr * 0.25)}" cy="${f1(py - rr * 0.3)}" rx="${f1(rr * 0.3)}" ry="${f1(rr * 0.45)}" fill="#fff"/>`;
          }),
        );
        break;
      }
      case "dust": {
        const [x, y] = [X(e.at[0]), Y(e.at[1])];
        const k = e.r * S;
        out.push(
          ...Array.from({ length: 5 }, (_, i) => {
            const ox = (i - 2) * k * 0.55;
            const rr = k * (0.35 + r() * 0.25);
            return `<circle cx="${f1(x + ox)}" cy="${f1(y - rr * 0.6 - Math.abs(i - 2) * k * 0.05)}" r="${f1(rr)}" fill="${PAPER}" fill-opacity=".85" stroke="${INK}" stroke-opacity=".5" stroke-width="${f1(u * 0.4)}"/>`;
          }),
        );
        break;
      }
    }
  }
  parts.push(
    `<svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:4;overflow:visible">${defs}${back.join("")}</svg>`,
    ...gameBack,
  );

  // ---------- champions ----------
  let scope = 0;
  for (const a of d.actors) {
    const h = a.h * S;
    const x = X(a.x);
    const y = Y(a.y);
    const lift = (a.lift ?? 0) * S;
    const z = 10 + Math.round(a.y * 20);
    const colour = el(a.id);
    // Ground: the element ring (as in a match) and a shadow that shrinks
    // when the champion is off the ground.
    const sh = h * 0.55 * (1 - Math.min(0.5, lift / h));
    parts.push(
      `<svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:${z - 1};overflow:visible">${
        a.ring === false || (a.ring === undefined && lift > h * 0.25)
          ? ""
          : `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(h * 0.42)}" ry="${f1(h * 0.12)}" fill="${colour}" fill-opacity=".3" stroke="${colour}" stroke-width="${f1(h * 0.018)}"/>`
      }<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(sh / 2)}" ry="${f1(sh * 0.14)}" fill="${INK}" fill-opacity=".35"/></svg>`,
    );
    const svg = posedSvg(
      a.id,
      a.facing ?? "left",
      a.mood ?? "focus",
      a.pose ?? {},
    )
      .replace(/id="/g, `id="k${++scope}-`)
      .replace(/url\(#/g, `url(#k${scope}-`)
      .replace(/href="#/g, `href="#k${scope}-`);
    // The art's box is 200 x 202, the feet near its bottom edge.
    parts.push(
      `<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}" style="position:absolute;display:block;left:${f1(x - h * 0.5)}px;top:${f1(y - lift - h * 0.97)}px;width:${f1(h * 0.99)}px;height:${f1(h)}px;transform:rotate(${a.rot ?? 0}deg)${a.flip ? " scaleX(-1)" : ""};transform-origin:50% 85%;filter:drop-shadow(${f1(h * 0.012)}px ${f1(h * 0.02)}px 0 ${INK}66);z-index:${z}">`,
    );
  }
  parts.push(
    `<svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:80;overflow:visible">${defs}${front.join("")}</svg>`,
    ...gameFront,
  );

  if (guides)
    parts.push(
      `<div style="position:absolute;left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px;outline:${f1(H * 0.004)}px dashed #ff00ff;z-index:99"></div>`,
    );

  return `<!doctype html><meta charset="utf-8"><style>
    html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: ${INK}; }
    body { position: relative; }
  </style>${parts.join("")}`;
}
