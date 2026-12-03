/**
 * A pet in battle (packages/shared/src/pets.ts): its art painted once into
 * a texture (pet-art.ts), then one image that trots after its champion,
 * a little behind and to the side, smaller than the champion (owner,
 * 3 Dec: "hơi nhỏ so với tướng").
 *
 * Per frame it costs one image and one shadow ellipse on the scene's
 * shared graphics. Its skin's particles, glow and trail go through the
 * effects engine (fx-engine.ts), so the graphics levels thin them out
 * like any effect; Low and reduced motion draw none.
 */
import type Phaser from "phaser";
import type { Fx, ParticleKind } from "../fx-engine";
import {
  PET_SKIN_BY_ID,
  type PetEffect,
  type PetPower,
  type PetSkin,
} from "../../../../packages/shared/src/pets";
import { colorNumber, petSvg } from "./pet-art";
import { addCanvasTexture } from "../canvas-texture";

/**
 * The pet's box in world px (the art's 100 units). The drawn pet fills
 * about 80% of it: some 35 px, three fifths of its champion, "a bit
 * smaller" (owner, 3 Dec). 34 px read as a toy at the champion's feet.
 */
export const PET_SIZE = 44;
/**
 * How far behind and beside its champion it stands (world px): just
 * outside the champion's ground ring, never on its feet.
 */
const BEHIND = 44,
  BESIDE = 10;
/** Texture size (px): sharp at the closest zoom on a 3× phone. */
const TEXTURE = 160;

const painting = new Map<string, Promise<HTMLCanvasElement | undefined>>();
/** Paint a skin's art once (shared by every scene). */
function paint(skin: PetSkin) {
  let job = painting.get(skin.id);
  if (!job) {
    job = (async () => {
      const svg = petSvg(skin, { scope: `tex-${skin.id}` }).replace(
        "<svg ",
        `<svg width="${TEXTURE}" height="${TEXTURE}" `,
      );
      const url = URL.createObjectURL(
        new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
      );
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = TEXTURE;
        const ctx = canvas.getContext("2d");
        if (!ctx) return undefined;
        ctx.drawImage(image, 0, 0, TEXTURE, TEXTURE);
        return canvas;
      } catch {
        return undefined;
      } finally {
        URL.revokeObjectURL(url);
      }
    })();
    painting.set(skin.id, job);
    // A failed paint may try again later.
    void job.then((c) => {
      if (!c) painting.delete(skin.id);
    });
  }
  return job;
}
/** Start painting these skins ahead (as soon as a room shows them). */
export function preparePets(skins: readonly string[]) {
  for (const id of skins) {
    const skin = PET_SKIN_BY_ID[id];
    if (skin) void paint(skin);
  }
}

const PARTICLES: Record<
  PetEffect,
  { kind: ParticleKind; colors: (s: PetSkin) => number[] }
> = {
  sparkle: { kind: "spark", colors: () => [0xffffff, 0xfff3a8] },
  hearts: { kind: "mote", colors: () => [0xff6b9a, 0xffb3cc] },
  bubbles: { kind: "mote", colors: () => [0xe6fbff, 0x9fe3ff] },
  leaves: {
    kind: "debris",
    colors: (s) => [colorNumber(s.colors.accent), 0x7cbf3a],
  },
  petals: { kind: "debris", colors: () => [0xffc2dc, 0xfff0f6] },
  embers: { kind: "ember", colors: () => [0xff7b2e, 0xffd166] },
  snow: { kind: "mote", colors: () => [0xffffff, 0xdff3ff] },
  stars: {
    kind: "spark",
    colors: (s) => [0xffffff, colorNumber(s.colors.trim)],
  },
  notes: {
    kind: "mote",
    colors: (s) => [colorNumber(s.colors.trim), 0xffffff],
  },
};
export const PET_POWER_COLORS: Record<PetPower, number> = {
  mend: 0x7dffb0,
  thorns: 0xff8a5b,
  guard: 0x7fd8ff,
};

export interface PetFrame {
  /** The champion's ground point. */
  x: number;
  feetY: number;
  /** Which way the champion faces (radians) and how fast it moves. */
  angle: number;
  speed: number;
  /** Scene clock (ms) and the frame's length (ms). */
  now: number;
  delta: number;
  depth: number;
  alpha: number;
  reduced: boolean;
  /** Effects engine, and whether this pet may give off particles. */
  fx: Fx;
  ambient: boolean;
  /** The scene's shared graphics, for the shadow. */
  ground: Phaser.GameObjects.Graphics;
  /** The ground's flatness (shadow ellipses). */
  flat: number;
}

export class PetFollower {
  readonly skin: PetSkin;
  private image?: Phaser.GameObjects.Image;
  private x = NaN;
  private y = NaN;
  private side = -1;
  private flip = false;
  private procAt = -Infinity;
  private procColor = 0xffffff;
  private destroyed = false;
  private readonly key: string;
  constructor(
    private scene: Phaser.Scene,
    skinId: string,
    private id: string,
  ) {
    this.skin = PET_SKIN_BY_ID[skinId];
    this.key = `pet-art-${this.skin.id}`;
    this.load();
  }
  /** While painting (or a failed paint's pause before trying again). */
  private waiting = false;
  /**
   * Its picture: at once if the game has it, else once painted. Not tied to
   * the scene having finished starting (a room's first snapshot can come
   * while it still does: the pet then never showed); only to this pet still
   * being wanted. A failed paint tries again a second later.
   */
  private load() {
    if (this.scene.textures.exists(this.key)) return this.build();
    this.waiting = true;
    void paint(this.skin).then((canvas) => {
      if (this.destroyed) return;
      if (!canvas) {
        setTimeout(() => {
          this.waiting = false;
        }, 1000);
        return;
      }
      this.waiting = false;
      if (!this.scene.sys?.game) return;
      if (!this.scene.textures.exists(this.key))
        addCanvasTexture(this.scene.textures, this.key, canvas);
      this.build();
    });
  }
  private build() {
    if (this.image) return;
    this.image = this.scene.add
      .image(0, 0, this.key)
      .setOrigin(0.5, 0.92)
      .setVisible(false);
  }
  hide() {
    this.image?.setVisible(false);
  }
  /** Its power went off: a hop, a flash of the power's colour. */
  proc(power: PetPower, now: number) {
    this.procAt = now;
    this.procColor = PET_POWER_COLORS[power];
  }
  /** Where it stands now (for the power's text), if it is drawn. */
  where() {
    return Number.isFinite(this.x) && this.image?.visible
      ? { x: this.x, y: this.y }
      : undefined;
  }
  update(f: PetFrame) {
    if (!this.image && !this.waiting) this.load();
    const img = this.image;
    if (!img) return;
    // Its place: behind the way the champion faces, a step to the side.
    const facingX = Math.cos(f.angle);
    if (Math.abs(facingX) > 0.3) this.side = facingX > 0 ? -1 : 1;
    const tx = f.x + this.side * BEHIND,
      ty = f.feetY + BESIDE * 0.4;
    if (
      !Number.isFinite(this.x) ||
      Math.hypot(tx - this.x, ty - this.y) > 260
    ) {
      // First sight, a new round or a teleport: just be there.
      this.x = tx;
      this.y = ty;
    }
    const k = 1 - Math.exp(-f.delta / 150);
    const dx = (tx - this.x) * k,
      dy = (ty - this.y) * k;
    this.x += dx;
    this.y += dy;
    const moving = Math.hypot(dx, dy) / Math.max(1, f.delta) > 0.02;
    if (Math.abs(dx) > 0.05) this.flip = dx > 0;
    else if (!moving) this.flip = facingX > 0;
    // Idle and moving motion, by skin.
    const t = f.reduced ? 0 : f.now / 1000;
    const m = this.skin.motion;
    let lift = 0,
      tilt = 0,
      sx = 1,
      sy = 1;
    if (m === "float") lift = 7 + Math.sin(t * 2.4) * 2.5;
    else if (moving) lift = Math.abs(Math.sin(t * 11)) * 4;
    else if (m === "hop") lift = Math.max(0, Math.sin(t * 3.2)) ** 3 * 5;
    else lift = (Math.sin(t * 3) + 1) * 0.8;
    if (m === "sway") tilt = Math.sin(t * 2.2) * 0.09;
    if (m === "wiggle") {
      sx = 1 + Math.sin(t * 5) * 0.04;
      sy = 1 - Math.sin(t * 5) * 0.04;
    }
    if (moving && m !== "float") tilt += (dx > 0 ? 1 : -1) * 0.06;
    // A power: a jump and a pulse of its colour.
    const since = f.now - this.procAt;
    const proc = since >= 0 && since < 520 ? 1 - since / 520 : 0;
    if (proc && !f.reduced) {
      lift += Math.sin(proc * Math.PI) * 14;
      sy *= 1 + Math.sin(proc * Math.PI) * 0.12;
    }
    // The art's 100 units are PET_SIZE world px.
    const scale = PET_SIZE / TEXTURE;
    img
      .setVisible(f.alpha > 0)
      .setAlpha(f.alpha)
      .setPosition(this.x, this.y - lift)
      .setScale((this.flip ? -1 : 1) * sx * scale, sy * scale)
      .setRotation(tilt)
      .setDepth(f.depth);
    if (proc) img.setTint(mixTint(this.procColor, proc * 0.8));
    else img.clearTint();
    // Its shadow on the ground, smaller as it rises.
    const shade = Math.max(0.4, 1 - lift / 30);
    f.ground
      .fillStyle(0x081f19, 0.3 * f.alpha * shade)
      .fillEllipse(
        this.x,
        this.y,
        (this.skin.species === "shellkin" ? 34 : 26) * shade,
        (this.skin.species === "shellkin" ? 34 : 26) * f.flat * 1.6 * shade,
      );
    const cy = this.y - lift - PET_SIZE * 0.4;
    if (proc && !f.reduced)
      f.fx.glow(this.x, cy, 26 + 20 * (1 - proc), this.procColor, 0.5 * proc);
    // Skin effects: only where the battle has room for them.
    if (f.reduced || !f.ambient || f.alpha < 1) return;
    if (this.skin.glow) {
      const pulse = 0.7 + Math.sin(t * 2) * 0.15;
      const color = this.skin.shimmer
        ? lerpColor(
            colorNumber(this.skin.colors.body),
            colorNumber(this.skin.colors.body2 ?? this.skin.glow),
            (Math.sin(t * 1.6) + 1) / 2,
          )
        : colorNumber(this.skin.glow);
      f.fx.glow(this.x, this.y - lift - 6, 21, color, 0.32 * pulse, true);
    }
    const effect = this.skin.effect;
    if (effect) {
      const look = PARTICLES[effect];
      f.fx.trail(
        `pet-fx-${this.id}`,
        this.skin.rarity === "epic" ? 0.7 : 0.5,
        () =>
          f.fx.burst({
            x: this.x + (Math.random() - 0.5) * 22,
            y: this.y - 2,
            z: 10 + lift + Math.random() * 16,
            count: 1,
            kind: look.kind,
            color: look.colors(this.skin),
            speed: [4, 14],
            up: [14, 30],
            life: [0.7, 1.1],
            size: [1.6, 2.6],
            grav: look.kind === "debris" ? 30 : -6,
            drag: 2,
          }),
      );
    }
    if (this.skin.trail && moving && m !== "float") {
      const color = colorNumber(this.skin.glow ?? this.skin.colors.trim);
      f.fx.trail(`pet-trail-${this.id}`, 0.09, () =>
        f.fx.burst({
          x: this.x,
          y: this.y,
          z: 3,
          count: 1,
          kind: "mote",
          color,
          speed: [0, 6],
          up: [2, 8],
          life: [0.35, 0.5],
          size: [1.8, 2.6],
          drag: 4,
        }),
      );
    } else if (this.skin.trail && m === "float" && moving) {
      const color = colorNumber(this.skin.glow ?? this.skin.colors.trim);
      f.fx.trail(`pet-trail-${this.id}`, 0.09, () =>
        f.fx.burst({
          x: this.x,
          y: this.y,
          z: lift + 4,
          count: 1,
          kind: "mote",
          color,
          speed: [0, 6],
          up: [-4, 4],
          life: [0.35, 0.5],
          size: [1.8, 2.6],
          drag: 4,
        }),
      );
    }
  }
  destroy() {
    this.destroyed = true;
    this.image?.destroy();
    this.image = undefined;
  }
}

function lerpColor(a: number, b: number, t: number) {
  const ch = (c: number, s: number) => (c >> s) & 255;
  const m = (s: number) => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * t);
  return (m(16) << 16) | (m(8) << 8) | m(0);
}
/** A tint that pulls the art toward `color` by t (white = no change). */
function mixTint(color: number, t: number) {
  return lerpColor(0xffffff, color, t);
}
