import { fxFor } from "./fx-engine";
import { TAU, type FxKit } from "./fx-kits";
/**
 * Signature physics for every move that has no bespoke rework: what each
 * one really throws about, layered on its own drawing. Liquid fire drips
 * and splatters, ice shatters into chunks that bounce, a lance of
 * lightning leaves ozone and a scorch, and so on. They replace the shared
 * element layer in fx-physics.ts for these moves (see SIGNED).
 *
 * Purely cosmetic; sizes come from the abilities, and the effects engine's
 * particle budget and quality settings apply.
 */
type Fx = ReturnType<typeof fxFor>;
type CastFn = NonNullable<FxKit["cast"]>[string];
type ZoneFn = NonNullable<FxKit["zone"]>[string];
type ImpactFn = NonNullable<FxKit["impact"]>[string];
type ProjectileFn = NonNullable<FxKit["projectile"]>[string];
type ChannelFn = NonNullable<FxKit["channel"]>[string];
type BeamFn = NonNullable<FxKit["beam"]>[string];
const SQ = 0.82;
const WHITE = 0xffffff;

// ───────────── Shared bits ─────────────
const ring = (n: number, f: (a: number, i: number) => void) => {
  for (let i = 0; i < n; i++) f((i / n) * TAU, i);
};
/** Embers drifting up. */
const embers = (fx: Fx, x: number, y: number, n: number, spread = 50) =>
  fx.burst({
    x,
    y,
    z: 8,
    count: n,
    kind: "ember",
    color: [0xffb347, 0xffd76a, 0xff6a2a],
    speed: [10, spread],
    up: [60, 170],
    life: [0.6, 1.2],
    size: [0.9, 1.7],
    grav: -50,
    drag: 1.4,
  });
/** Smoke rising and drifting. */
const smoke = (
  fx: Fx,
  x: number,
  y: number,
  n: number,
  color = [0x4a4240, 0x5e5450],
  size: [number, number] = [10, 18],
) =>
  fx.burst({
    x,
    y,
    z: 14,
    count: n,
    kind: "smoke",
    color,
    speed: [8, 35],
    up: [25, 60],
    life: [0.8, 1.4],
    size,
    grav: -14,
    drag: 1.3,
  });
/** Liquid that splashes up and falls back (water, lava, slush). */
const splash = (
  fx: Fx,
  x: number,
  y: number,
  n: number,
  color: number[],
  power = 1,
  o: { angle?: number; spread?: number; z?: number } = {},
) =>
  fx.burst({
    x,
    y,
    z: o.z ?? 8,
    count: n,
    kind: "drop",
    color,
    speed: [50 * power, 200 * power],
    up: [120 * power, 320 * power],
    life: [0.45, 0.8],
    size: [1.5, 3],
    grav: 1150,
    bounce: 0.12,
    drag: 1,
    angle: o.angle,
    spread: o.spread,
  });
/** Hard bits that fly, fall and bounce (stone, ice, shell, crystal). */
const chunks = (
  fx: Fx,
  x: number,
  y: number,
  n: number,
  color: number[],
  speed: [number, number] = [60, 200],
  size: [number, number] = [1.6, 3.2],
  o: { angle?: number; spread?: number; z?: number } = {},
) =>
  fx.burst({
    x,
    y,
    z: o.z ?? 6,
    count: n,
    kind: "debris",
    color,
    speed,
    up: [140, 320],
    life: [0.5, 0.9],
    size,
    grav: 1100,
    bounce: 0.4,
    angle: o.angle,
    spread: o.spread,
  });
/** Sparks that skitter and bounce. */
const sparks = (
  fx: Fx,
  x: number,
  y: number,
  n: number,
  color = [WHITE, 0xfff6c2, 0x9fe8ff],
  power = 1,
  o: { angle?: number; spread?: number; z?: number } = {},
) =>
  fx.burst({
    x,
    y,
    z: o.z ?? 12,
    count: n,
    kind: "spark",
    color,
    speed: [70 * power, 240 * power],
    up: [80 * power, 260 * power],
    life: [0.3, 0.65],
    size: [0.8, 1.6],
    grav: 1050,
    bounce: 0.45,
    angle: o.angle,
    spread: o.spread,
  });
/** A shot sheds something behind it, at most every `every` seconds. */
const shed =
  (
    every: number,
    emit: (fx: Fx, x: number, y: number, back: number, r: number) => void,
  ): ProjectileFn =>
  (g, pr) => {
    const fx = fxFor(g.scene);
    fx.trail(`sig-${pr.id}`, every, () =>
      emit(
        fx,
        pr.x,
        pr.y,
        Math.atan2(pr.vy, pr.vx) + Math.PI,
        pr.ability.radius,
      ),
    );
  };
const LAVA = [0xff6a2a, 0xffb347, 0xffd76a];
const CHESTNUT = [0x7a4a24, 0x4a2c14, 0xc98b4a];

// ───────────── Fire ─────────────
const emberLobTrail = shed(0.05, (fx, x, y, back) => {
  embers(fx, x, y, 1, 20);
  fx.burst({
    x,
    y,
    z: 14,
    count: 1,
    kind: "smoke",
    color: [0x5e5450],
    angle: back,
    spread: 0.3,
    speed: [10, 30],
    up: [10, 30],
    life: [0.4, 0.7],
    size: [5, 8],
    grav: -10,
    drag: 1.4,
  });
});
const emberLobHit: ImpactFn = (scene, _a, x, y) => {
  const fx = fxFor(scene);
  embers(fx, x, y, 6, 70);
  sparks(fx, x, y, 4, [0xffd76a, WHITE], 0.7);
  fx.decal({ kind: "scorch", x, y, r: 14, color: 0xff7a2a, life: 2 });
};
const mortarLand: ZoneFn = (g, z, progress) => {
  const fx = fxFor(g.scene),
    a = z.ability;
  if (progress < (a.tickDelay ?? 0.35) / a.duration) return;
  fx.trail(`sig-mortar${z.id}`, 999, () => {
    // The chestnut bursts: shell shards bounce, a lick of flame, a puff of smoke.
    chunks(fx, z.x, z.y, 10, CHESTNUT, [80, 220], [2, 3.6]);
    fx.burst({
      x: z.x,
      y: z.y,
      z: 10,
      count: 10,
      kind: "flame",
      dotCore: true,
      color: [0xff8a3d, 0xffd76a],
      speed: [30, z.radius],
      up: [40, 120],
      life: [0.25, 0.5],
      size: [8, 13],
      drag: 3,
    });
    smoke(fx, z.x, z.y, 5, undefined, [14, 22]);
    embers(fx, z.x, z.y, 10, z.radius);
  });
};
const hotCoals: ZoneFn = (g, z, progress) => {
  const fx = fxFor(g.scene),
    r = z.radius;
  if (progress > 0.96) return;
  // Glowing coals on the floor that pop, throwing sparks and embers.
  fx.trail(`sig-coals${z.id}`, 0.07, () => {
    const aa = Math.random() * TAU,
      d = Math.sqrt(Math.random()) * r * 0.85,
      x = z.x + Math.cos(aa) * d,
      y = z.y + Math.sin(aa) * d * SQ;
    if (Math.random() < 0.3)
      sparks(fx, x, y, 2, [0xffd76a, 0xff8a3d, WHITE], 0.6, { z: 2 });
    else embers(fx, x, y, 1, 15);
  });
  for (let i = 0; i < 4; i++) {
    const aa = i * 1.7 + z.id,
      d = r * (0.25 + (i % 2) * 0.35);
    fx.glow(
      z.x + Math.cos(aa) * d,
      z.y + Math.sin(aa) * d * SQ,
      22,
      0xff7a2a,
      0.35 + 0.15 * Math.sin(progress * 40 + i),
      true,
    );
  }
  // Heat haze above.
  fx.glow(z.x, z.y - 40, r * 0.8, 0xffd76a, 0.08, false, 1.8);
};
const cinderSnap: CastFn = (scene, a, x, y, angle) => {
  const fx = fxFor(scene),
    reach = (a.range || 120) * 0.7;
  // Each rake of the claws throws sparks off along the swing.
  for (const off of [-0.35, 0, 0.35])
    sparks(
      fx,
      x + Math.cos(angle + off) * reach,
      y + Math.sin(angle + off) * reach,
      3,
      [0xffd76a, 0xff8a3d, WHITE],
      0.8,
      { angle: angle + off, spread: 0.5, z: 16 },
    );
  embers(fx, x + Math.cos(angle) * reach, y + Math.sin(angle) * reach, 4, 40);
};
const crestFlare: ChannelFn = (g, a, x, y, angle) => {
  const fx = fxFor(g.scene),
    reach = a.range || 200,
    tx = x + Math.cos(angle) * reach,
    ty = y + Math.sin(angle) * reach;
  // Smoke rolls off the end of the flames, embers ride the heat.
  // (One small puff every 0.2 s: at 0.06 s some 20 big puffs hung in the
  // air at once, more soft cover than any other kit draws.)
  fx.trail(`sig-crest-${Math.round(x)}-${Math.round(y)}`, 0.2, () => {
    smoke(fx, tx, ty, 1, undefined, [8, 13]);
    embers(
      fx,
      x + Math.cos(angle) * reach * Math.random(),
      y + Math.sin(angle) * reach * Math.random(),
      4,
      40,
    );
  });
  // Tongues of flame lick out along the crest, licking upward as they go.
  fx.trail(`sig-crestf-${Math.round(x)}-${Math.round(y)}`, 0.05, () =>
    fx.burst({
      x: x + Math.cos(angle) * 20,
      y: y + Math.sin(angle) * 20,
      z: 14,
      count: 2,
      kind: "flame",
      dotCore: true,
      color: [0xffd76a, 0xff8a3d, 0xe0461f],
      angle,
      spread: 0.35,
      speed: [reach * 1.1, reach * 1.6],
      up: [10, 40],
      life: [0.35, 0.55],
      size: [5, 9],
      grav: -60,
      drag: 1.2,
    }),
  );
  fx.glow(tx, ty, reach * 0.35, 0xff8a3d, 0.25, true);
  fx.glow((x + tx) / 2, (y + ty) / 2, reach * 0.3, 0xffb054, 0.18, true);
};
const magmaSplat: ImpactFn = (scene, a, x, y) => {
  const fx = fxFor(scene),
    r = a.explosion ?? 110;
  // Lava splatters and pools, rock chips fly, smoke rolls up.
  fx.decal({ kind: "molten", x, y, r: r * 0.55, color: 0xff6a2a, life: 4 });
  splash(fx, x, y, 22, LAVA, 1.2);
  chunks(fx, x, y, 8, [0x4a2318, 0x6b5a48], [60, 200]);
  smoke(fx, x, y, 3, undefined, [12, 18]);
  embers(fx, x, y, 10, r);
};
const heatCracks: ZoneFn = (g, z, progress) => {
  const fx = fxFor(g.scene);
  if (progress > 0.95) return;
  // The ground cracks where Cindrake walks, glowing; embers and heat spit out.
  fx.trail(`sig-hc${z.id}`, 0.28, () => {
    fx.decal({
      kind: "crack",
      x: z.x,
      y: z.y,
      r: 26,
      color: 0xff7a2a,
      life: 2.2,
    });
    fx.decal({
      kind: "molten",
      x: z.x,
      y: z.y,
      r: 10,
      color: 0xff6a2a,
      life: 1.6,
    });
  });
  fx.trail(`sig-hce${z.id}`, 0.08, () => {
    const aa = Math.random() * TAU,
      d = Math.random() * z.radius * 0.8;
    embers(fx, z.x + Math.cos(aa) * d, z.y + Math.sin(aa) * d * SQ, 1, 25);
  });
};

// ───────────── Wiring ─────────────
interface Sig {
  cast?: CastFn;
  zone?: ZoneFn;
  impact?: ImpactFn;
  projectile?: ProjectileFn;
  channel?: ChannelFn;
  beam?: BeamFn;
}
// ───────────── Aura ─────────────
/** Little glints of light that flash and fade without falling. */
const glints = (
  fx: Fx,
  x: number,
  y: number,
  n: number,
  color: number[],
  speed: [number, number] = [20, 80],
  o: { angle?: number; spread?: number; z?: number } = {},
) =>
  fx.burst({
    x,
    y,
    z: o.z ?? 14,
    count: n,
    kind: "mote",
    color,
    speed,
    up: [10, 60],
    life: [0.35, 0.7],
    size: [1, 2.2],
    grav: -20,
    drag: 2,
    angle: o.angle,
    spread: o.spread,
  });

// ───────────── Light ─────────────
const SUN = [0xfff2a8, 0xffd76a, 0xffb347];
const glintTrail = shed(0.05, (fx, x, y, back) =>
  glints(fx, x, y, 1, [WHITE, 0xfff6c2], [5, 25], { angle: back, spread: 0.5 }),
);
const glintPop: ImpactFn = (scene, _a, x, y) => {
  const fx = fxFor(scene);
  // A twinkle bursts into a star of tiny sparks.
  sparks(fx, x, y, 5, [WHITE, 0xfff6c2], 0.5);
};
const kindle: CastFn = (scene, _a, x, y) => {
  const fx = fxFor(scene);
  // A small warmth catches: embers rise round it in the heat.
  embers(fx, x, y, 8, 30);
  fx.glow(x, y, 40, 0xffd76a, 0.3, true);
};
const wingDustTrail = shed(0.05, (fx, x, y) =>
  // Wing scales glitter and sift down slowly behind it.
  fx.burst({
    x,
    y,
    z: 18,
    count: 1,
    kind: "mote",
    color: SUN,
    speed: [5, 20],
    up: [-10, 10],
    life: [0.8, 1.2],
    size: [0.8, 1.5],
    grav: 40,
    drag: 2.2,
  }),
);
const wingDustHit: ImpactFn = (scene, _a, x, y) => {
  const fx = fxFor(scene);
  glints(fx, x, y, 6, SUN, [30, 90]);
};
const daybreak: CastFn = (scene, a, x, y) => {
  const fx = fxFor(scene),
    r = a.radius || 150;
  // Dawn breaks: warm air rolls out over the blast and lifts golden dust.
  ring(12, (t) =>
    fx.burst({
      x: x + Math.cos(t) * 20,
      y: y + Math.sin(t) * 12,
      z: 4,
      count: 1,
      kind: "smoke",
      color: [0xfff2c8, 0xffe7a0],
      angle: t,
      spread: 0.1,
      speed: [r * 0.9, r * 1.3],
      up: [5, 25],
      life: [0.5, 0.8],
      size: [12, 18],
      drag: 2.2,
    }),
  );
  glints(fx, x, y, 14, SUN, [r * 0.4, r * 1.1]);
};
const sunseedTrail = shed(0.06, (fx, x, y) => embers(fx, x, y, 1, 15));
const sunseedPop: ImpactFn = (scene, _a, x, y) => {
  const fx = fxFor(scene);
  // The seed cracks open in a puff of sunlit pollen.
  chunks(fx, x, y, 4, [0xc9a46a, 0x8a6a3a], [40, 120], [1, 1.8]);
  glints(fx, x, y, 8, SUN, [20, 70]);
};
const warmSpring: ZoneFn = (g, z) => {
  const fx = fxFor(g.scene),
    r = z.radius;
  // A hot spring: steam curls up off it and bubbles pop at the surface.
  fx.trail(`sig-spring-mark${z.id}`, 999, () =>
    fx.decal({
      kind: "wet",
      x: z.x,
      y: z.y,
      r: r * 0.8,
      color: 0x8fd0e0,
      life: z.ability.duration + 1,
    }),
  );
  fx.trail(`sig-spring${z.id}`, 0.16, () => {
    const t = Math.random() * TAU,
      d = Math.sqrt(Math.random()) * r * 0.8,
      sx = z.x + Math.cos(t) * d,
      sy = z.y + Math.sin(t) * d * SQ;
    smoke(fx, sx, sy, 1, [0xffffff, 0xf2f8ff], [10, 16]);
    if (Math.random() < 0.5)
      splash(fx, sx, sy, 2, [0xdff6ff, WHITE], 0.25, { z: 1 });
  });
};
const JUICE = [0xffd23a, 0xffb020, 0xfff2a8];
const yuzuTrail = shed(0.09, (fx, x, y, back) =>
  splash(fx, x, y, 1, JUICE, 0.2, { angle: back, spread: 0.6, z: 16 }),
);
const yuzuSplat: ImpactFn = (scene, _a, x, y) => {
  const fx = fxFor(scene);
  // The fruit bursts: juice sprays, peel and pith go flying.
  splash(fx, x, y, 12, JUICE, 0.8);
  chunks(fx, x, y, 5, [0xffc21a, 0xf2e6b0], [50, 140], [1.4, 2.6]);
};

const SIGNATURES: Record<string, Sig> = {
  // Fire
  "ember-lob": { projectile: emberLobTrail, impact: emberLobHit },
  "chestnut-mortar": { zone: mortarLand },
  "hot-coals": { zone: hotCoals },
  "cinder-snap": { cast: cinderSnap },
  "crest-flare": { channel: crestFlare },
  "magma-leap": { impact: magmaSplat },
  "heat-cracks": { zone: heatCracks },
  // Electric
  glint: { projectile: glintTrail, impact: glintPop },
  kindle: { cast: kindle },
  "wing-dust": { projectile: wingDustTrail, impact: wingDustHit },
  daybreak: { cast: daybreak },
  sunseed: { projectile: sunseedTrail, impact: sunseedPop },
  "warm-spring": { zone: warmSpring },
  "yuzu-toss": { projectile: yuzuTrail, impact: yuzuSplat },
};
/** The moves drawn with a signature here (the shared physics layer skips them). */
export const SIGNED = new Set(Object.keys(SIGNATURES));

type Scene = Parameters<typeof fxFor>[0];
/**
 * The move's own drawing, then its signature physics on top. Like the shared
 * layer they replace, the physics are left out under reduced motion. A
 * signature only ever adds to a drawing: with none to add to, the move would
 * lose its classic fallback, so it is skipped and listed in `unbacked`.
 */
const then =
  <A extends unknown[]>(
    base: (...a: A) => void,
    extra: (...a: A) => void,
    sceneOf: (...a: A) => Scene | undefined,
  ) =>
  (...a: A) => {
    base(...a);
    const scene = sceneOf(...a);
    if (scene && !fxFor(scene).reduced) extra(...a);
  };
/** Signatures with no drawing under them (for tests: should be empty). */
export const unbacked: string[] = [];
export function withSignatures(kit: Required<FxKit>): Required<FxKit> {
  const out: Required<FxKit> = {
    ...kit,
    cast: { ...kit.cast },
    zone: { ...kit.zone },
    impact: { ...kit.impact },
    projectile: { ...kit.projectile },
    channel: { ...kit.channel },
    beam: { ...kit.beam },
  };
  const add = <A extends unknown[]>(
    map: Record<string, (...a: A) => void>,
    id: string,
    hook: string,
    extra: ((...a: A) => void) | undefined,
    sceneOf: (...a: A) => Scene | undefined,
  ) => {
    if (!extra) return;
    const base = map[id];
    if (base) map[id] = then(base, extra, sceneOf);
    else unbacked.push(`${id} ${hook}`);
  };
  const scene = (s: Scene) => s;
  const ofG = (g: { scene?: Scene }) => g.scene;
  for (const [id, s] of Object.entries(SIGNATURES)) {
    add(out.cast, id, "cast", s.cast, scene);
    add(out.impact, id, "impact", s.impact, scene);
    add(out.beam, id, "beam", s.beam, scene);
    add(out.zone, id, "zone", s.zone, ofG);
    add(out.projectile, id, "projectile", s.projectile, ofG);
    add(out.channel, id, "channel", s.channel, ofG);
  }
  return out;
}
