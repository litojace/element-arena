/**
 * The App Store's creative assets for the product page header and search
 * results (iOS / iPadOS 27; docs/store/creative-assets.md): key art drawn
 * from the game's own art (champions from creatureSvg, Poster's tokens), in
 * vectors, so it is sharp at 5K.
 *
 *   npx tsx scripts/store-art/creative-assets.ts            # v8: header and search
 *   npx tsx scripts/store-art/creative-assets.ts header     # one
 *   npx tsx scripts/store-art/creative-assets.ts play-feature   # Google Play
 *   GUIDES=1 ...  draws Apple's art safe area over each, to check
 *
 * Sizes and art safe areas are Apple's (developer.apple.com, "Creative
 * assets specifications", read 8 Dec 2026). The PNGs are written as 8-bit
 * RGB with no alpha channel, which App Store Connect requires.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { build } from "esbuild";
import { chromium, type Browser } from "playwright";
import { artV2, COURT, courtView, useScene } from "./key-art-v2";
import { doc } from "./v7/kit";
import { keyArtV7 } from "./v7/key-art";
import { isV8, keyArtV8 } from "./v8/index";
import type { CharacterId } from "../../packages/shared/src/index";
import { CHARACTERS } from "../../packages/shared/src/index";
import { burst, champ, token, type Ctx } from "../app-store/compose";
import { decodePng } from "../../tests/visual/png";

export const OUT = "docs/store/creative-assets";

type Rect = { x: number; y: number; w: number; h: number };
export type Format = {
  name: string;
  width: number;
  height: number;
  /** Where the key characters go, in pixels: Apple's art safe area; for other stores, one we chose. */
  safe: Rect;
  /** Drawn only when named on the command line, not with Apple's set. */
  onRequest?: boolean;
};

export const FORMATS: Format[] = [
  {
    // Header and search results in one (tick "Use header asset in search
    // results"). The safe area sits above the middle, as Apple gives it.
    name: "universal",
    width: 5244,
    height: 2950,
    safe: { x: 1921, y: 660, w: 1402, h: 962 },
  },
  {
    name: "header",
    width: 3840,
    height: 1646,
    safe: { x: 1097, y: 493, w: 1646, h: 661 },
  },
  {
    // The largest search size Apple takes (min 1920 x 1280).
    name: "search",
    width: 3840,
    height: 2560,
    safe: { x: 836, y: 765, w: 2168, h: 1030 },
  },
  {
    // Google Play's feature graphic (docs/store/google-play.md). It is shown
    // small, so the singers fill more of it than of Apple's header.
    name: "play-feature",
    width: 1024,
    height: 500,
    safe: { x: 192, y: 153, w: 640, h: 235 },
    onRequest: true,
  },
];

const INK = token("ink");
const PAPER = token("paper");
const GOLD = token("gold");
const EL = (e: string) => token(`el-${e.toLowerCase()}`);
const el = (id: CharacterId) => EL(CHARACTERS[id].element);

/** The three in the safe area: Fire and Water clash, Electric leaps in. */
const HEROES = {
  left: "cindrake",
  mid: "voltkit",
  right: "tidefin",
} as const satisfies Record<string, CharacterId>;
/** Round them, out in the art area: one each of other elements. */
const CROWD: CharacterId[] = [
  "terradon",
  "lumoth",
  "pangrove",
  "duskveil",
  "mystowl",
  "auralynx",
];

const px = (v: number) => `${Math.round(v)}px`;

/** A shot in an element's colour: a tapered trail from (x1,y1) to a ball at (x2,y2), w across. */
function streak(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  w: number,
  fill: string,
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const p = (t: number, s: number) =>
    `${(x1 + dx * t + nx * s).toFixed(0)},${(y1 + dy * t + ny * s).toFixed(0)}`;
  const r = w / 2;
  const trail = `M${p(0, 0)} Q${p(0.6, r * 0.55)} ${p(1, r * 0.8)} L${p(1, -r * 0.8)} Q${p(0.6, -r * 0.55)} ${p(0, 0)}Z`;
  const stroke = (w * 0.08).toFixed(0);
  return `<path d="${trail}" fill="${fill}" fill-opacity=".85" stroke="${INK}" stroke-width="${stroke}" stroke-linejoin="round"/><circle cx="${x2.toFixed(0)}" cy="${y2.toFixed(0)}" r="${r.toFixed(0)}" fill="${fill}" stroke="${INK}" stroke-width="${stroke}"/><circle cx="${(x2 - nx * r * 0.15 - (dx / len) * r * 0.1).toFixed(0)}" cy="${(y2 - ny * r * 0.15 - (dy / len) * r * 0.1).toFixed(0)}" r="${(r * 0.5).toFixed(0)}" fill="${PAPER}"/>`;
}

/** A zigzag bolt from (x1,y1) to (x2,y2). */
function bolt(x1: number, y1: number, x2: number, y2: number, w: number) {
  const n = 4;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const off = i % 2 ? w * 2.6 : -w * 2.6;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const ox = i && i < n ? (-dy / len) * off : 0;
    const oy = i && i < n ? (dx / len) * off : 0;
    pts.push(
      `${(x1 + dx * t + ox).toFixed(0)},${(y1 + dy * t + oy).toFixed(0)}`,
    );
  }
  const d = `M${pts.join(" L")}`;
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${(w * 1.7).toFixed(0)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${EL("electric")}" stroke-width="${w.toFixed(0)}" stroke-linejoin="round" stroke-linecap="round"/>`;
}

/** One picture. */
export function art(f: Format, guides = false) {
  const W = f.width;
  const H = f.height;
  const s = f.safe;
  const u = H / 100;
  const c: Ctx = {
    shot: "",
    width: W,
    height: H,
    u,
    ipad: false,
    index: 0,
    count: 1,
  };
  // Everything that matters is laid out on the safe area: its centre and
  // its height S.
  const cx = s.x + s.w / 2;
  const S = s.h;
  /** A champion: feet at (x, y) px, height h px. */
  const fighter = (
    id: CharacterId,
    x: number,
    y: number,
    h: number,
    o: Partial<Parameters<typeof champ>[2]> = {},
  ) => champ(c, id, { x: x / W, y: y / H, h: h / u, ...o });
  /** The coloured ring a fighter stands in, as in a match. */
  const ring = (x: number, y: number, r: number, colour: string) =>
    `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${r.toFixed(0)}" ry="${(r * 0.3).toFixed(0)}" fill="${colour}" fill-opacity=".35" stroke="${colour}" stroke-width="${(r * 0.05).toFixed(0)}"/><ellipse cx="${x.toFixed(0)}" cy="${(y + r * 0.02).toFixed(0)}" rx="${(r * 0.55).toFixed(0)}" ry="${(r * 0.15).toFixed(0)}" fill="${INK}" fill-opacity=".35"/>`;

  const top = s.y + S * 0.6; // the floor's far edge under the heroes
  const clash = { x: cx, y: s.y + S * 0.6 };
  const parts: string[] = [];

  // The backdrop: Fire's orange on the left into Water's blue on the right,
  // rays out of the clash, Poster's stripes and halftone, darker at the
  // edges so the middle carries the eye.
  const rays = Array.from({ length: 28 }, (_, i) => {
    const a0 = (i / 28) * 2 * Math.PI;
    const a1 = ((i + 0.5) / 28) * 2 * Math.PI;
    const R = Math.hypot(W, H);
    return `<polygon points="${clash.x},${clash.y} ${clash.x + R * Math.cos(a0)},${clash.y + R * Math.sin(a0)} ${clash.x + R * Math.cos(a1)},${clash.y + R * Math.sin(a1)}" fill="#fff" fill-opacity=".13"/>`;
  }).join("");
  parts.push(`<div style="position:absolute;inset:0;z-index:0;background:
      radial-gradient(circle, ${INK}2e ${px(0.3 * u)}, transparent ${px(0.38 * u)}) 0 0 / ${px(1.5 * u)} ${px(1.5 * u)},
      repeating-linear-gradient(118deg, #ffffff14 0 ${px(3 * u)}, transparent ${px(3 * u)} ${px(9 * u)}),
      linear-gradient(100deg, ${el(HEROES.left)} 0%, color-mix(in srgb, ${el(HEROES.left)} 70%, ${GOLD}) 36%, ${GOLD} 50%, color-mix(in srgb, ${el(HEROES.right)} 75%, ${PAPER}) 64%, ${el(HEROES.right)} 100%)"></div>
    <svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:0">${rays}</svg>`);

  // The court: grass in perspective (the meadow court's green), its lines
  // closing in to the horizon, and the arena's ring round the heroes.
  const lines = Array.from({ length: 10 }, (_, i) => {
    const t = (i + 1) / 10;
    const y = top + (H - top) * t * t;
    return `<path d="M0 ${y.toFixed(0)} Q${cx} ${(y - S * 0.12 * (1 - t)).toFixed(0)} ${W} ${y.toFixed(0)}" fill="none" stroke="#fff" stroke-opacity=".09" stroke-width="${(0.3 * u).toFixed(0)}"/>`;
  }).join("");
  const spokes = Array.from({ length: 15 }, (_, i) => {
    const x = cx + (i - 7) * W * 0.16;
    return `<line x1="${cx + (i - 7) * s.w * 0.12}" y1="${top}" x2="${x}" y2="${H}" stroke="#fff" stroke-opacity=".07" stroke-width="${(0.3 * u).toFixed(0)}"/>`;
  }).join("");
  parts.push(`<svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:1">
    <defs>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="color-mix(in srgb, ${EL("nature")} 80%, ${PAPER})"/>
        <stop offset="1" stop-color="color-mix(in srgb, ${EL("nature")} 50%, ${INK})"/>
      </linearGradient>
      <radialGradient id="vignette" cx="${((cx / W) * 100).toFixed(1)}%" cy="${(((s.y + S * 0.5) / H) * 100).toFixed(1)}%" r="75%">
        <stop offset=".45" stop-color="${INK}" stop-opacity="0"/>
        <stop offset="1" stop-color="${INK}" stop-opacity=".55"/>
      </radialGradient>
    </defs>
    <path d="M0 ${top + S * 0.1} Q${cx} ${top - S * 0.14} ${W} ${top + S * 0.1} L${W} ${H} L0 ${H}Z" fill="url(#floor)" stroke="${INK}" stroke-width="${(0.6 * u).toFixed(0)}"/>
    ${lines}${spokes}
    <ellipse cx="${cx}" cy="${s.y + S * 0.9}" rx="${Math.max(s.w * 0.6, S * 0.95)}" ry="${S * 0.2}" fill="none" stroke="${PAPER}" stroke-opacity=".8" stroke-width="${(0.5 * u).toFixed(0)}" stroke-dasharray="${(2.2 * u).toFixed(0)} ${(1.4 * u).toFixed(0)}"/>
    <rect width="${W}" height="${H}" fill="url(#vignette)"/>
  </svg>`);

  // The crowd: more champions round the heroes, out in the art area (they
  // may be cropped), each in its own element's ring and casting in.
  const room = s.x; // from the safe area's edge to the canvas's edge
  const depth = H - top;
  // As many a side as fit without crowding (three on the wide canvases).
  const perSide = Math.max(1, Math.min(3, Math.round(room / (S * 0.45))));
  const depths = [0.08, 0.42, 0.16];
  const crowdSlots = Array.from({ length: perSide }, (_, k) => ({
    t: (k + 0.45) / perSide,
    d: depths[k],
  }));
  const crowd: string[] = [];
  const crowdFx: string[] = [];
  CROWD.slice(0, perSide * 2).forEach((id, i) => {
    const leftSide = i % 2 === 0;
    const slot = crowdSlots[Math.floor(i / 2)];
    const x = leftSide ? s.x - room * slot.t : s.x + s.w + room * slot.t;
    const y = top + depth * slot.d + S * 0.12;
    const h = S * (0.46 + 0.55 * slot.d);
    const colour = el(id);
    crowdFx.push(ring(x, y, h * 0.42, colour));
    const towards = leftSide ? 1 : -1;
    crowdFx.push(
      streak(
        x + towards * h * 0.3,
        y - h * 0.42,
        x + towards * h * 0.95,
        y - h * 0.5,
        h * 0.15,
        colour,
      ),
    );
    crowd.push(
      fighter(id, x, y, h, {
        facing: "left",
        flip: leftSide,
        mood: Math.floor(i / 2) === 1 ? "happy" : "focus",
        rot: towards * 4,
        z: 4,
      }),
    );
  });
  parts.push(
    `<svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:3;overflow:visible">${crowdFx.join("")}</svg>`,
    ...crowd,
  );

  // The clash: a gold burst where Fire's and Water's casts meet, with
  // Voltkit leaping out of it and bolts flying.
  parts.push(
    burst(c, {
      x: clash.x / W,
      y: clash.y / H,
      r: (S * 0.5) / u,
      fill: GOLD,
      points: 16,
      z: 4,
    }),
    burst(c, {
      x: clash.x / W,
      y: clash.y / H,
      r: (S * 0.28) / u,
      fill: PAPER,
      points: 12,
      z: 4,
    }),
  );
  // A narrow safe area (the universal one) packs the three tighter.
  const narrow = s.w / S < 1.8;
  const side = S * (narrow ? 0.5 : 0.56);
  const lx = cx - s.w * (narrow ? 0.37 : 0.31);
  const rx = cx + s.w * (narrow ? 0.37 : 0.31);
  const feet = s.y + S * 0.99;
  parts.push(`<svg width="${W}" height="${H}" style="position:absolute;inset:0;z-index:5;overflow:visible">
    ${ring(lx, feet, side * 0.45, el(HEROES.left))}
    ${ring(rx, feet, side * 0.45, el(HEROES.right))}
    <ellipse cx="${cx}" cy="${s.y + S * 0.93}" rx="${S * 0.16}" ry="${S * 0.04}" fill="${INK}" fill-opacity=".35"/>
    ${streak(lx + side * 0.2, feet - side * 0.5, clash.x - S * 0.2, clash.y + S * 0.08, S * 0.14, el(HEROES.left))}
    ${streak(rx - side * 0.2, feet - side * 0.5, clash.x + S * 0.2, clash.y + S * 0.08, S * 0.14, el(HEROES.right))}
    ${bolt(cx - S * 0.16, s.y + S * 0.22, cx - S * 0.5, s.y + S * 0.06, S * 0.028)}
    ${bolt(cx + S * 0.16, s.y + S * 0.22, cx + S * 0.5, s.y + S * 0.06, S * 0.028)}
  </svg>`);
  parts.push(
    fighter(HEROES.left, lx, feet, side, {
      facing: "left",
      flip: true,
      mood: "focus",
      rot: 5,
      z: 7,
    }),
    fighter(HEROES.right, rx, feet, side, {
      facing: "left",
      mood: "focus",
      rot: -5,
      z: 7,
    }),
    fighter(
      HEROES.mid,
      cx,
      s.y + S * (narrow ? 0.6 : 0.64),
      S * (narrow ? 0.56 : 0.62),
      {
        mood: "happy",
        glow: el(HEROES.mid),
        z: 8,
      },
    ),
  );

  if (guides)
    parts.push(
      `<div style="position:absolute;left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px;outline:${px(0.4 * u)} dashed #ff00ff;z-index:99"></div>`,
    );

  return `<!doctype html><meta charset="utf-8"><style>
    html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: ${INK}; }
    body { position: relative; }
    img { display: block; }
  </style>${parts.join("")}`;
}

/* ---------- PNG: RGB, no alpha ---------- */

const CRC = new Int32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
function crc32(buf: Buffer) {
  let c = -1;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
function chunk(type: string, data: Buffer) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
/** Playwright's screenshot to an 8-bit RGB PNG (colour type 2). */
export function toRgbPng(shot: Buffer) {
  const { width, height, data } = decodePng(shot) as {
    width: number;
    height: number;
    data: Uint8Array;
  };
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 3 + 1)] = 0;
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const o = y * (width * 3 + 1) + 1 + x * 3;
      raw[o] = data[i];
      raw[o + 1] = data[i + 1];
      raw[o + 2] = data[i + 2];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/** Paints the court (court-entry.ts, the game's court art) in a page. */
async function paintCourt(browser: Browser, scale: number, view: object) {
  const bundle = await build({
    entryPoints: ["scripts/store-art/court-entry.ts"],
    bundle: true,
    format: "iife",
    write: false,
    logLevel: "warning",
  });
  const page = await browser.newPage();
  await page.setContent("<body></body>");
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const url = await page.evaluate(
    ([id, k, v]) => (window as any).paintCourtView(id, k, v) as string,
    [COURT as string, scale, view] as const,
  );
  await page.close();
  return url;
}

async function main() {
  const only = process.argv.slice(2);
  const guides = !!process.env.GUIDES;
  // ART=v1 draws the first version (no court).
  const v1 = process.env.ART === "v1";
  const out = process.env.OUT_DIR ?? OUT;
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.PW_CHROMIUM || undefined,
  });
  // The default is v8, the open-mic night (owner's pick, 15 Dec); ART=v7 the
  // sticker squad, the pick before it; ART=v3,v4
  // draws the earlier court options (v2 to v5; v3 to v5 header and search
  // only).
  const arts = v1 ? ["v1"] : (process.env.ART ?? "v8").split(",");
  for (const a of arts) {
    const v7 = a === "v7";
    const v8 = isV8(a);
    if (!v1 && !v7 && !v8) useScene(a);
    for (const f of FORMATS) {
      if (only.length ? !only.includes(f.name) : f.onRequest) continue;
      if (a !== "v1" && a !== "v2" && f.name === "universal") continue;
      const page = await browser.newPage({
        viewport: { width: f.width, height: f.height },
        deviceScaleFactor: 1,
      });
      const court =
        v1 || v7 || v8 ? "" : await paintCourt(browser, 2, courtView(f));
      await page.setContent(
        v8
          ? doc(f.width, f.height, keyArtV8(f, guides))
          : v7
            ? doc(f.width, f.height, keyArtV7(f, guides))
            : v1
              ? art(f, guides)
              : artV2(f, court, guides),
      );
      await page.waitForLoadState("load");
      await page.evaluate(() =>
        Promise.all(
          [...document.images].map((i) => i.decode().catch(() => {})),
        ),
      );
      const shot = await page.screenshot({ type: "png" });
      const file = `${out}/${f.name}-${f.width}x${f.height}${v1 ? "" : `-${a}`}${guides ? "-guides" : ""}.png`;
      writeFileSync(file, toRgbPng(shot));
      console.log(file);
      await page.close();
    }
  }
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
