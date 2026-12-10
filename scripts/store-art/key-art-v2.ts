/**
 * Version 2 of the creative assets' key art (creative-assets.ts): fewer,
 * bigger fighters mid-attack on a real court. Lily Marsh (the tide-pools
 * court), painted by the game's own court art and laid back in
 * perspective; Cindrake's fire and Tidefin's water wave crash in the
 * middle, each acting out its move with its own limbs; two more champions fight
 * further back, out of focus.
 */
import type { ArenaId, CharacterId } from "../../packages/shared/src/index";
import { ARENAS, CHARACTERS } from "../../packages/shared/src/index";
import { creatureSvg, type Mood } from "../../apps/client/src/creature-design";
import { token } from "../app-store/compose";
import { posedSvg, type Pose } from "./pose";
import type { Format } from "./creative-assets";

/**
 * One option for the key art: the court (an ArenaId), the duel in front
 * (left casts a stream, right throws a wave, each in its element's colour)
 * and the two fighting further back. v2 is the first; v3 to v5 are more
 * options for the owner to compare (header and search only).
 */
export type Scene = {
  court: ArenaId;
  left: CharacterId;
  right: CharacterId;
  back: [CharacterId, CharacterId];
  /** Changes to the shared lunge for a champion with a prop (a hammer). */
  leftPose?: Pose;
  rightPose?: Pose;
  /** World y of the heroes' line, when the default lands on a block. */
  line?: number;
};
export const SCENES: Record<string, Scene> = {
  v2: {
    court: "tide-pools",
    left: "cindrake",
    right: "tidefin",
    back: ["pangrove", "duskveil"],
  },
  v3: {
    court: "neon-rooftop",
    left: "voltkit",
    right: "shadopus",
    back: ["coilemur", "astrabun"],
  },
  // Astrabun winds its hammer up behind its head as it casts.
  v4: {
    court: "classic",
    left: "astrabun",
    right: "pangrove",
    back: ["halcyra", "glacelle"],
    leftPose: { armR: 20 },
    // Pangrove thrusts both arms forward to cast; the lunge's raised arm
    // (made for Tidefin's fin-blade) would lie across its face.
    rightPose: { armR: 75, armL: 60 },
    line: 560,
  },
  v5: {
    court: "sandstorm-canyon",
    left: "terradon",
    right: "auralynx",
    back: ["pyranda", "mossloth"],
  },
};
export let COURT: ArenaId = "tide-pools";
let FIRE: CharacterId = "cindrake";
let WATER: CharacterId = "tidefin";
let BACK: [CharacterId, CharacterId] = ["pangrove", "duskveil"];
let LEFT_EXTRA: Pose = {};
let LINE: number | undefined;
let RIGHT_EXTRA: Pose = {};
/** Pick the option the next artV2 / courtView call draws. */
export function useScene(name: string) {
  const s = SCENES[name];
  if (!s) throw new Error(`no scene ${name}`);
  COURT = s.court;
  FIRE = s.left;
  WATER = s.right;
  BACK = s.back;
  LEFT_EXTRA = s.leftPose ?? {};
  RIGHT_EXTRA = s.rightPose ?? {};
  LINE = s.line;
  return s;
}

const INK = token("ink");
const PAPER = token("paper");
const GOLD = token("gold");
const EL = (e: string) => token(`el-${e.toLowerCase()}`);
const el = (id: CharacterId) => EL(CHARACTERS[id].element);

/**
 * The moves, acted out with the rig's own joints (pose.ts): Cindrake lunges
 * in breathing fire, claws thrust forward, tail up; Tidefin swings its
 * fin-blade arm forward to throw the wave, stepping into it.
 */
const FIRE_POSE: Pose = {
  armL: 115,
  armR: 45,
  legL: { r: 30, dx: -9 },
  legR: { r: -34, dx: 9 },
  tail: -35,
  wings: -12,
  head: { r: -5, dx: -3 },
};
const WATER_POSE: Pose = {
  armR: 135,
  armL: 35,
  legL: { r: 30, dx: -9 },
  legR: { r: -34, dx: 9 },
  tail: -30,
  head: { r: -5, dx: -3 },
};
/** The two further back, casting at each other. */
const BACK_POSE: Pose = { armL: 70, armR: 60, legL: 20, legR: -20, tail: -20 };

const n = (v: number) => v.toFixed(1);
let scope = 0;

/** A champion's picture as an <img>: feet at (x, y), h tall, in px. */
function fighter(
  id: CharacterId,
  x: number,
  y: number,
  h: number,
  o: {
    facing?: "down" | "left" | "up";
    flip?: boolean;
    mood?: Mood;
    pose?: Pose;
    rot?: number;
    blur?: number;
    opacity?: number;
    z: number;
    outline?: number;
  },
) {
  const svg = posedSvg(id, o.facing ?? "down", o.mood ?? "focus", o.pose ?? {})
    .replace(/id="/g, `id="v${++scope}-`)
    .replace(/url\(#/g, `url(#v${scope}-`)
    .replace(/href="#/g, `href="#v${scope}-`);
  const e = o.outline ?? h * 0.006;
  const edge = `drop-shadow(${n(e)}px 0 0 ${INK}) drop-shadow(${n(-e)}px 0 0 ${INK}) drop-shadow(0 ${n(e)}px 0 ${INK}) drop-shadow(0 ${n(-e)}px 0 ${INK})`;
  const filter = `${edge}${o.blur ? ` blur(${n(o.blur)}px)` : ""}`;
  // The art's box is 200 x 202 with the feet near its bottom edge.
  return `<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}" style="position:absolute;left:${n(x - h * 0.5)}px;top:${n(y - h * 0.97)}px;width:${n(h * 0.99)}px;height:${n(h)}px;transform:rotate(${o.rot ?? 0}deg)${o.flip ? " scaleX(-1)" : ""};transform-origin:50% 90%;filter:${filter};opacity:${o.opacity ?? 1};z-index:${o.z}">`;
}

/** A soft shadow on the court under someone's feet. */
const shadow = (x: number, y: number, w: number, z: number, a = 0.45) =>
  `<div style="position:absolute;left:${n(x - w / 2)}px;top:${n(y - w * 0.13)}px;width:${n(w)}px;height:${n(w * 0.26)}px;border-radius:50%;background:radial-gradient(closest-side, rgba(10,12,6,${a}), transparent);z-index:${z}"></div>`;

/** A ring on the floor in an element's colour, as round a fighter in a match. */
const ring = (x: number, y: number, w: number, colour: string, z: number) =>
  `<div style="position:absolute;left:${n(x - w / 2)}px;top:${n(y - w * 0.16)}px;width:${n(w)}px;height:${n(w * 0.32)}px;border-radius:50%;border:${n(w * 0.018)}px solid ${colour};background:radial-gradient(closest-side, ${colour}55, ${colour}18 70%, transparent);box-shadow:0 0 ${n(w * 0.06)}px ${colour};z-index:${z}"></div>`;

/** Seeded random numbers, so every run draws the same picture. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * How the court is seen in each picture (court-entry.ts's View): the
 * heroes' line is world y 800, just in front of the near frog statue (so it
 * stands behind the flash), with the court's middle under the clash.
 */
export function courtView(f: Format) {
  const s = f.safe;
  const S = s.h;
  const narrow = s.w / S < 1.8;
  const env = (k: string, d: number) =>
    process.env[k] ? Number(process.env[k]) : d;
  return {
    width: f.width,
    height: f.height,
    horizon: s.y + S * env("CV_H", -0.05),
    cx: s.x + s.w / 2,
    u: env("CV_U", narrow ? 640 : 800),
    y: s.y + S,
    v: env("CV_V", LINE ?? (narrow ? 560 : 770)),
    scale: (env("CV_S", 3.2) * s.w) / 1600,
    fore: env("CV_F", 1.1),
  };
}

export function artV2(f: Format, court: string, guides = false) {
  const W = f.width;
  const H = f.height;
  const s = f.safe;
  const S = s.h;
  const cx = s.x + s.w / 2;
  // A narrow safe area (the universal one) packs the fight tighter.
  const narrow = s.w / S < 1.8;
  const parts: string[] = [];
  const r = rng(7);

  // Where things stand, from the safe area.
  const big = S * (narrow ? 0.92 : 0.98);
  const fire = { x: cx - s.w * (narrow ? 0.4 : 0.31), y: s.y + S * 1.04 };
  const water = { x: cx + s.w * (narrow ? 0.4 : 0.31), y: s.y + S * 1.0 };
  const clash = { x: cx + S * 0.01, y: s.y + S * 0.6 };
  const horizon = courtView(f).horizon; // the court's far edge

  // The sky over the marsh at golden hour: Fire's orange to Water's blue,
  // with Poster's rays out of the clash and its halftone.
  const R = Math.hypot(W, H);
  const rays = Array.from({ length: 30 }, (_, i) => {
    const a0 = (i / 30) * 2 * Math.PI;
    const a1 = ((i + 0.5) / 30) * 2 * Math.PI;
    return `<polygon points="${n(clash.x)},${n(clash.y)} ${n(clash.x + R * Math.cos(a0))},${n(clash.y + R * Math.sin(a0))} ${n(clash.x + R * Math.cos(a1))},${n(clash.y + R * Math.sin(a1))}" fill="#fff" fill-opacity=".14"/>`;
  }).join("");
  parts.push(`<div style="position:absolute;inset:0;z-index:0;background:
      radial-gradient(circle, ${INK}26 ${n(S * 0.009)}px, transparent ${n(S * 0.012)}px) 0 0 / ${n(S * 0.045)}px ${n(S * 0.045)}px,
      linear-gradient(100deg, ${el(FIRE)} 0%, color-mix(in srgb, ${el(FIRE)} 60%, ${GOLD}) 36%, ${GOLD} 50%, color-mix(in srgb, ${el(WATER)} 70%, ${PAPER}) 64%, ${el(WATER)} 100%)"></div>
    <svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:0">${rays}</svg>`);

  // The court: Lily Marsh from the game, already laid back in perspective
  // by court-entry.ts (courtView below), fading into the haze at the
  // horizon.
  parts.push(`<img src="${court}" style="position:absolute;inset:0;width:${W}px;height:${H}px;z-index:1;
      -webkit-mask-image:linear-gradient(180deg, transparent ${n(horizon - S * 0.02)}px, #000 ${n(horizon + S * 0.16)}px)">
  <div style="position:absolute;inset:0;z-index:1;background:
      linear-gradient(180deg, ${GOLD}55 ${n(horizon)}px, transparent ${n(horizon + S * 0.45)}px),
      radial-gradient(ellipse 70% 60% at ${n((cx / W) * 100)}% ${n(((s.y + S * 0.6) / H) * 100)}%, transparent 45%, ${INK}88 100%)"></div>`);

  // Further back: two more champions at it, small and out of focus.
  const backH = S * 0.34;
  const backY = s.y + S * 0.42;
  const bx = [cx - s.w * 0.52 - S * 0.25, cx + s.w * 0.52 + S * 0.25];
  BACK.forEach((id, i) => {
    const x = bx[i];
    const toward = i ? -1 : 1;
    parts.push(
      ring(x, backY, backH * 0.8, el(id), 2),
      fighter(id, x, backY, backH, {
        facing: "left",
        flip: !i,
        pose: BACK_POSE,
        rot: toward * 6,
        blur: S * 0.006,
        opacity: 0.92,
        z: 2,
      }),
    );
    // Their shots at each other, across the back of the court.
    parts.push(`<svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:2;filter:blur(${n(S * 0.004)}px)">
      <defs><radialGradient id="bk${i}"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="${el(id)}"/><stop offset="1" stop-color="${el(id)}" stop-opacity="0"/></radialGradient></defs>
      <path d="M${n(x + toward * backH * 0.35)} ${n(backY - backH * 0.45)} L${n(x + toward * backH * 1.6)} ${n(backY - backH * 0.52)}" stroke="${el(id)}" stroke-width="${n(backH * 0.08)}" stroke-linecap="round" opacity=".7"/>
      <circle cx="${n(x + toward * backH * 1.6)}" cy="${n(backY - backH * 0.52)}" r="${n(backH * 0.16)}" fill="url(#bk${i})"/>
    </svg>`);
  });

  // The heroes' rings and shadows.
  parts.push(
    ring(fire.x, fire.y, big * 0.78, el(FIRE), 3),
    ring(water.x, water.y, big * 0.78, el(WATER), 3),
    shadow(fire.x, fire.y, big * 0.62, 3),
    shadow(water.x, water.y, big * 0.62, 3),
  );

  // The casts (z 5, behind the heroes), in the game's glow: Cindrake's fire
  // burst, Tidefin's wave, and the
  // flash where they meet.
  const fx: string[] = [];
  const defs: string[] = [
    `<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${n(S * 0.018)}"/></filter>`,
    `<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${n(S * 0.006)}"/></filter>`,
    `<radialGradient id="flame"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${PAPER}"/><stop offset=".5" stop-color="${GOLD}"/><stop offset=".8" stop-color="${el(FIRE)}"/><stop offset="1" stop-color="${el(FIRE)}" stop-opacity="0"/></radialGradient>`,
    `<linearGradient id="wave" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="color-mix(in srgb, ${el(WATER)} 45%, #fff)"/><stop offset=".7" stop-color="${el(WATER)}"/><stop offset="1" stop-color="color-mix(in srgb, ${el(WATER)} 60%, ${INK})"/></linearGradient>`,
    `<radialGradient id="flash"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#fff" stop-opacity=".95"/><stop offset=".6" stop-color="${GOLD}" stop-opacity=".7"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient>`,
  ];

  /**
   * A stream along a curve from a to b (bending by `bend`), w0 wide at a
   * and w1 at b, its edges wobbling (`wob`, flames) or smooth (water).
   */
  const stream = (
    a: { x: number; y: number },
    b: { x: number; y: number },
    bend: number,
    w0: number,
    w1: number,
    wob: number,
    seed: number,
  ) => {
    const rr = rng(seed);
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2 + bend;
    const at = (t: number) => ({
      x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * mx + t * t * b.x,
      y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * my + t * t * b.y,
    });
    const N = 40;
    const left: string[] = [];
    const right: string[] = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const p = at(t);
      const q = at(Math.min(1, t + 0.01));
      const p0 = at(Math.max(0, t - 0.01));
      const dx = q.x - p0.x;
      const dy = q.y - p0.y;
      const l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l;
      const ny = dx / l;
      const w = (w0 + (w1 - w0) * Math.sqrt(t)) / 2;
      const jl = 1 + wob * Math.sin(t * 26 + seed) * (0.6 + rr() * 0.4);
      const jr = 1 + wob * Math.sin(t * 23 + seed * 2) * (0.6 + rr() * 0.4);
      left.push(`${n(p.x + nx * w * jl)},${n(p.y + ny * w * jl)}`);
      right.unshift(`${n(p.x - nx * w * jr)},${n(p.y - ny * w * jr)}`);
    }
    // A round end at b.
    return `M${left.join(" L")} A${n(w1 / 2)} ${n(w1 / 2)} 0 0 1 ${right.join(" L")}Z`;
  };

  // Fire: a roaring stream from Cindrake's mouth, gold inside, with embers.
  const mouthF = { x: fire.x + big * 0.24, y: fire.y - big * 0.5 };
  const hitF = { x: clash.x - S * 0.07, y: clash.y };
  const flameOuter = stream(
    mouthF,
    hitF,
    -S * 0.12,
    S * 0.07,
    S * 0.3,
    0.28,
    3,
  );
  const flameMid = stream(mouthF, hitF, -S * 0.12, S * 0.04, S * 0.2, 0.22, 5);
  const flameCore = stream(
    mouthF,
    hitF,
    -S * 0.12,
    S * 0.015,
    S * 0.1,
    0.15,
    9,
  );
  const embers = Array.from({ length: 30 }, () => {
    const t = r();
    const x = mouthF.x + (hitF.x - mouthF.x) * t + (r() - 0.5) * S * 0.12;
    const y =
      mouthF.y +
      (hitF.y - mouthF.y) * t -
      S * 0.1 * Math.sin(Math.PI * t) +
      (r() - 0.6) * S * 0.28 * t;
    return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(S * (0.005 + r() * 0.01))}" fill="${r() < 0.5 ? GOLD : PAPER}"/>`;
  }).join("");
  fx.push(
    `<path d="${flameOuter}" fill="${el(FIRE)}" filter="url(#glow)"/>`,
    `<path d="${flameOuter}" fill="${el(FIRE)}"/>`,
    `<path d="${flameMid}" fill="${GOLD}"/>`,
    `<path d="${flameCore}" fill="${PAPER}" filter="url(#soft)"/>`,
    embers,
  );

  // Water: a wave from Tidefin, rising into a curling crest over the clash.
  const mouthW = { x: water.x - big * 0.24, y: water.y - big * 0.5 };
  const hitW = { x: clash.x + S * 0.07, y: clash.y };
  const waveOuter = stream(
    mouthW,
    hitW,
    -S * 0.22,
    S * 0.08,
    S * 0.32,
    0.06,
    4,
  );
  const waveMid = stream(mouthW, hitW, -S * 0.22, S * 0.05, S * 0.22, 0.05, 6);
  const crest = `M${n(mouthW.x + S * 0.02)} ${n(mouthW.y - S * 0.06)} Q${n((mouthW.x + hitW.x) / 2)} ${n((mouthW.y + hitW.y) / 2 - S * 0.36)} ${n(hitW.x + S * 0.04)} ${n(hitW.y - S * 0.15)}`;
  const curl = `M${n(hitW.x + S * 0.04)} ${n(hitW.y - S * 0.15)} q${n(-S * 0.1)} ${n(-S * 0.02)} ${n(-S * 0.08)} ${n(S * 0.09)} q${n(S * 0.03)} ${n(S * 0.05)} ${n(S * 0.08)} ${n(S * 0.01)}`;
  const drops = Array.from({ length: 26 }, () => {
    const t = 0.3 + r() * 0.7;
    const x = mouthW.x + (hitW.x - mouthW.x) * t + (r() - 0.5) * S * 0.1;
    const y =
      mouthW.y +
      (hitW.y - mouthW.y) * t -
      S * 0.2 * Math.sin(Math.PI * t) -
      r() * S * 0.18;
    const rr = S * (0.006 + r() * 0.011);
    return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rr)}" ry="${n(rr * 1.35)}" fill="#fff"/>`;
  }).join("");
  fx.push(
    `<path d="${waveOuter}" fill="${el(WATER)}" filter="url(#glow)" opacity=".8"/>`,
    `<path d="${waveOuter}" fill="url(#wave)"/>`,
    `<path d="${waveMid}" fill="color-mix(in srgb, ${el(WATER)} 40%, #fff)" opacity=".55"/>`,
    `<path d="${crest}" fill="none" stroke="#fff" stroke-width="${n(S * 0.02)}" stroke-linecap="round"/>`,
    `<path d="${curl}" fill="none" stroke="#fff" stroke-width="${n(S * 0.016)}" stroke-linecap="round"/>`,
    drops,
  );

  // The flash where fire and water meet: steam, a white star and sparks.
  const star = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * 2 * Math.PI;
    const rr = (i % 2 ? 0.06 : 0.16 + r() * 0.08) * S;
    return `${n(clash.x + Math.cos(a) * rr)},${n(clash.y + Math.sin(a) * rr)}`;
  }).join(" ");
  const steam = Array.from({ length: 9 }, () => {
    const a = -Math.PI * (0.15 + r() * 0.7);
    const d = S * (0.08 + r() * 0.1);
    return `<circle cx="${n(clash.x + Math.cos(a) * d)}" cy="${n(clash.y + Math.sin(a) * d)}" r="${n(S * (0.04 + r() * 0.04))}" fill="#fff" opacity=".5"/>`;
  }).join("");
  const sparks = Array.from({ length: 16 }, () => {
    const a = r() * 2 * Math.PI;
    const d0 = S * 0.12;
    const d1 = S * (0.22 + r() * 0.14);
    return `<line x1="${n(clash.x + Math.cos(a) * d0)}" y1="${n(clash.y + Math.sin(a) * d0)}" x2="${n(clash.x + Math.cos(a) * d1)}" y2="${n(clash.y + Math.sin(a) * d1)}" stroke="${r() < 0.5 ? GOLD : "#fff"}" stroke-width="${n(S * 0.008)}" stroke-linecap="round"/>`;
  }).join("");
  fx.push(
    `<circle cx="${n(clash.x)}" cy="${n(clash.y)}" r="${n(S * 0.24)}" fill="url(#flash)"/>`,
    `<g filter="url(#soft)">${steam}</g>`,
    `<polygon points="${star}" fill="#fff" stroke="${GOLD}" stroke-width="${n(S * 0.006)}"/>`,
    sparks,
  );
  parts.push(
    `<svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:5;overflow:visible"><defs>${defs.join("")}</defs>${fx.join("")}</svg>`,
  );

  // Speed lines and a smear behind the two heroes: they lunge in.
  const lines = (x: number, y: number, dir: number, h: number) =>
    Array.from({ length: 5 }, (_, i) => {
      const yy = y - h * (0.2 + i * 0.12);
      const x0 = x - dir * h * (0.35 + r() * 0.1);
      const L = h * (0.18 + r() * 0.2);
      return `<line x1="${n(x0)}" y1="${n(yy)}" x2="${n(x0 - dir * L)}" y2="${n(yy)}" stroke="#fff" stroke-opacity=".55" stroke-width="${n(h * 0.01)}" stroke-linecap="round"/>`;
    }).join("");
  parts.push(
    `<svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:4">${lines(fire.x, fire.y, 1, big)}${lines(water.x, water.y, -1, big)}</svg>`,
    fighter(FIRE, fire.x - big * 0.12, fire.y, big, {
      facing: "left",
      flip: true,
      pose: { ...FIRE_POSE, ...LEFT_EXTRA },
      rot: 10,
      blur: S * 0.012,
      opacity: 0.35,
      z: 4,
      outline: 0,
    }),
    fighter(WATER, water.x + big * 0.12, water.y, big, {
      facing: "left",
      pose: { ...WATER_POSE, ...RIGHT_EXTRA },
      rot: -10,
      blur: S * 0.012,
      opacity: 0.35,
      z: 4,
      outline: 0,
    }),
  );

  // The heroes.
  parts.push(
    fighter(FIRE, fire.x, fire.y, big, {
      facing: "left",
      flip: true,
      mood: "focus",
      pose: { ...FIRE_POSE, ...LEFT_EXTRA },
      rot: 10,
      z: 6,
    }),
    fighter(WATER, water.x, water.y, big, {
      facing: "left",
      mood: "focus",
      pose: { ...WATER_POSE, ...RIGHT_EXTRA },
      rot: -10,
      z: 6,
    }),
  );

  if (guides)
    parts.push(
      `<div style="position:absolute;left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px;outline:${n(H * 0.004)}px dashed #ff00ff;z-index:99"></div>`,
    );

  return `<!doctype html><meta charset="utf-8"><style>
    html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: ${INK}; }
    body { position: relative; }
    img { display: block; }
  </style>${parts.join("")}`;
}
