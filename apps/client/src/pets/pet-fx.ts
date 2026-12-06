/**
 * A pet skin's effects on a canvas (owner, 6 Dec 2026: they showed only in
 * the Shop): its glow under it (Legendary and up; a Mythical's turns
 * between its body's two colours) and its particles (Epic and up:
 * sparkles, hearts, petals... pet-art.ts), rising round it one after
 * another as in the Shop. For the pets drawn on a canvas: the Lobby's
 * (lobby-pet-rig.ts) and the Plaza's (plaza/plaza-pets.ts). A match draws
 * its own through the effects engine (pet-follow.ts), the Shop through its
 * svg.
 *
 * Cheap: each skin's glow and particles are painted once into small
 * pictures; a frame draws at most six of them. With Reduce motion or on
 * Low graphics (`still`) they stand still: the glow steady, each particle
 * at its spot.
 */
import type { PetSkin } from "../../../../packages/shared/src/pets";
import {
  PET_PARTICLE_SPOTS,
  petParticleCount,
  petParticleSvg,
} from "./pet-art";

/** A skin's effects, painted. */
export interface PetFx {
  /** Its glow's picture (white to clear: tinted as it is drawn), if any. */
  glow?: HTMLCanvasElement;
  /** Its particles' pictures, in turn. */
  particles: HTMLCanvasElement[];
}

/** Particles' picture size (px; ±6 art units). */
const PARTICLE_PX = 48;
/** Seconds for one particle to rise and fade; they follow each other. */
export const PET_FX_RISE = 2.6;
/** The glow's box in art units, as the Shop's svg draws it. */
const GLOW = { cx: 50, cy: 70, rx: 44, ry: 30 } as const;

const painted = new Map<string, Promise<PetFx | undefined>>();

/** Whether a skin has anything to draw here. */
export const hasPetFx = (skin: PetSkin) =>
  !!skin.glow || petParticleCount(skin) > 0;

/** Paint a skin's effects once (none for a skin without). */
export function paintPetFx(skin: PetSkin): Promise<PetFx | undefined> {
  if (!hasPetFx(skin)) return Promise.resolve(undefined);
  let job = painted.get(skin.id);
  if (!job) {
    job = (async () => {
      const particles: HTMLCanvasElement[] = [];
      for (let i = 0; i < petParticleCount(skin); i++) {
        const c = await paintSvg(petParticleSvg(skin, i), PARTICLE_PX);
        if (!c) return undefined;
        particles.push(c);
      }
      return { glow: skin.glow ? glowPicture() : undefined, particles };
    })();
    painted.set(skin.id, job);
    void job.then((fx) => {
      if (!fx) painted.delete(skin.id);
    });
  }
  return job;
}

let glowPic: HTMLCanvasElement | undefined;
/** A soft white disc, clear at its rim (one for every skin). */
function glowPicture() {
  if (glowPic) return glowPic;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,255,255,0.9)");
  r.addColorStop(0.45, "rgba(255,255,255,0.5)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return (glowPic = c);
}

async function paintSvg(svg: string, px: number) {
  if (!svg) return undefined;
  const url = URL.createObjectURL(
    new Blob([svg.replace("<svg ", `<svg width="${px}" height="${px}" `)], {
      type: "image/svg+xml;charset=utf-8",
    }),
  );
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const c = document.createElement("canvas");
    c.width = c.height = px;
    c.getContext("2d")?.drawImage(image, 0, 0, px, px);
    return c;
  } catch {
    return undefined;
  } finally {
    URL.revokeObjectURL(url);
  }
}

const tinted = new Map<string, HTMLCanvasElement>();
/** The glow in a colour (cached by colour: a Mythical's few steps). */
function glowIn(color: string) {
  let c = tinted.get(color);
  if (!c) {
    c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    g.drawImage(glowPicture(), 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = color;
    g.fillRect(0, 0, 64, 64);
    if (tinted.size > 64) tinted.clear();
    tinted.set(color, c);
  }
  return c;
}

/** A Mythical's glow between its two colours, in 12 steps (cached). */
function glowColor(skin: PetSkin, t: number, still: boolean) {
  const base = skin.glow!;
  if (!skin.shimmer || still) return base;
  const a = hex(skin.colors.body),
    b = hex(skin.colors.body2 ?? base);
  const k = Math.round(((Math.sin(t * 1.6) + 1) / 2) * 12) / 12;
  const mixed = a.map((v, i) => Math.round(v + (b[i] - v) * k));
  return `rgb(${mixed[0]},${mixed[1]},${mixed[2]})`;
}
function hex(c: string) {
  const v = c.replace("#", "");
  const n = parseInt(
    v.length === 3
      ? v
          .split("")
          .map((x) => x + x)
          .join("")
      : v.slice(0, 6),
    16,
  );
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * Its glow, behind it: in the art's units (the canvas set so its box is
 * 100 wide and its ground at y 92), `lift` units up as it hops or flies.
 */
export function drawPetGlow(
  g: CanvasRenderingContext2D,
  skin: PetSkin,
  fx: PetFx | undefined,
  t: number,
  still: boolean,
  lift = 0,
) {
  if (!fx?.glow || !skin.glow) return;
  const pulse = still ? 0.8 : 0.8 + Math.sin(t * 2.2) * 0.12;
  const grow = still ? 1 : 1 + Math.sin(t * 2.2) * 0.04;
  const prev = g.globalAlpha;
  g.globalAlpha = prev * pulse;
  g.drawImage(
    glowIn(glowColor(skin, t, still)),
    GLOW.cx - GLOW.rx * grow,
    GLOW.cy - lift - GLOW.ry * grow,
    GLOW.rx * 2 * grow,
    GLOW.ry * 2 * grow,
  );
  g.globalAlpha = prev;
}

/**
 * Its particles, in front of it, in the art's units: each rises from its
 * spot and fades, one after another; still, each at its spot.
 */
export function drawPetParticles(
  g: CanvasRenderingContext2D,
  fx: PetFx | undefined,
  t: number,
  still: boolean,
  lift = 0,
) {
  const n = fx?.particles.length ?? 0;
  if (!n) return;
  const prev = g.globalAlpha;
  for (let i = 0; i < n; i++) {
    const [x, y] = PET_PARTICLE_SPOTS[i % PET_PARTICLE_SPOTS.length]!;
    // (A little larger than the Shop's: over a lit floor, not a dark
    // stage, they read smaller.)
    let dy = 0,
      a = 0.9,
      s = 1.15;
    if (!still) {
      // As the Shop's: up 22 units over its rise, in at a fifth, out by
      // the end; the next one starts a beat later.
      const q = (t / PET_FX_RISE + i / n) % 1;
      dy = 6 - 22 * easeOut(q);
      a = q < 0.2 ? q / 0.2 : 1 - (q - 0.2) / 0.8;
      s = 0.8 + 0.5 * q;
    }
    if (a <= 0.02) continue;
    g.globalAlpha = prev * a;
    const half = 6 * s;
    g.drawImage(
      fx!.particles[i]!,
      x - half,
      y + dy - lift - half,
      half * 2,
      half * 2,
    );
  }
  g.globalAlpha = prev;
}
const easeOut = (q: number) => 1 - (1 - q) * (1 - q);
