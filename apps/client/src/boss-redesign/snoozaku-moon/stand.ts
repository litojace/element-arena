// The moon's pieces for a stance, back to front, in the rig's units about the
// floor under it.
//
// Far to near, in every view: the whole cloud; the moon, its hollow's floor,
// the lashings and the lamp's arm in one; the cap where its horn is the far
// one; the hammock's far edge and net; the dreams, the far one first; its near
// net and edge; the near horn over them where they pass behind it; the cap
// where its horn is not the far one; the lamp; the cloud's near half, which the
// moon lies in. Its face lies on the moon, under everything that hangs over it.
import type { SnoozakuStand } from "../snoozaku/design";
import type { Placement } from "../../boss-snoozaku";
import { moved, mul, scaled, turned, type Affine } from "../kit/affine";
import { clamp, lerp } from "../kit/color";
import { FACINGS, vec, type Pt, type Vec } from "../kit/view";
import { TIP, type CapWay } from "./cap";
import { DREAMS, type Dream } from "./dreams";
import { eyesIn, lipsAt } from "./features";
import { onNet } from "./hammock";
import {
  BRIM,
  CORD,
  fromBehind,
  HOOK,
  MOON_VIEWS,
  ROCKS_ABOUT,
  SIZE,
  TIED,
} from "./measures";
import { DARKENED, GOLD_LEAF, GOLD_LIGHT } from "./palette";
import { NEAR_HORN } from "./pieces";
import type { MoonStance } from "./stance";

const on = (m: Affine, p: Pt): Pt => ({
  x: m[0] * p.x + m[2] * p.y + m[4],
  y: m[1] * p.x + m[3] * p.y + m[5],
});
function place(key: string, piece: string, m: Affine, alpha = 1): Placement {
  const sx = Math.hypot(m[0], m[1]);
  return {
    key,
    piece,
    x: m[4],
    y: m[5],
    rot: Math.atan2(m[1], m[0]),
    sx,
    sy: (m[0] * m[3] - m[1] * m[2]) / (sx || 1),
    alpha,
  };
}
/** Turned about a point. */
const about = (p: Pt, by: Affine): Affine =>
  mul(moved(p.x, p.y), mul(by, moved(-p.x, -p.y)));

/** Further behind its horn than this, the bob hangs on the cap's far side. */
const CLEAR_OF_THE_CAP = 40;
/** Whether the cap hangs over away from us, and hides some of its bob. */
export const bobIsBehind = (view: number, way: CapWay) =>
  MOON_VIEWS[view].turn(TIP[way]).z <
  MOON_VIEWS[view].turn(BRIM).z - CLEAR_OF_THE_CAP;

/** How each dream lies in the net: along it, how high over its foot, its turn. */
const CAUGHT: Record<Dream, { u: number; up: number; turn: number }> = {
  sheep: { u: -0.52, up: 30, turn: 0.1 },
  fish: { u: 0.05, up: 27, turn: -0.42 },
  boat: { u: 0.55, up: 28, turn: 0.16 },
};
/** Where it drifts once the net is torn, and which way home it goes. */
const LOOSE: Record<Dream, { at: Vec; turn: number; home: Pt }> = {
  sheep: { at: vec(-20, 206, 6), turn: -0.4, home: { x: 56, y: -84 } },
  fish: { at: vec(2, 270, -18), turn: 0.6, home: { x: 34, y: -118 } },
  boat: { at: vec(26, 176, 30), turn: 0.4, home: { x: 14, y: -84 } },
};
/** The calm cloud's color, from white to as dark as it gets. */
const darkened = (k: number) =>
  [16, 8, 0].reduce(
    (color, s) =>
      color | (Math.round(lerp(255, (DARKENED >> s) & 255, k)) << s),
    0,
  );
/** Where its Zs rise: out of the hollow; in profile, over the near horn. */
const zedsFrom = (view: number) =>
  view === 2 ? { x: -36, y: -248, drift: -18 } : { x: -18, y: -222, drift: 40 };
/** Half the width of its cap's brim, in the model's units. */
const BRIM_HALF = 27;
/** How much larger its star burns while it can be hurt. */
const OPEN = 0.14;

/** `facing` 0 towards the camera, 2 screen right. */
export function standMoon(S: MoonStance, facing: number): SnoozakuStand {
  const { view, mirrored } = FACINGS[((facing % 8) + 8) % 8],
    V = MOON_VIEWS[view],
    at = (p: Vec): Pt => {
      const q = V.at(p);
      return { x: q.x * SIZE, y: q.y * SIZE };
    },
    root = scaled(mirrored ? -1 : 1, 1),
    /** Its cloud bears it: it breathes from the floor up. */
    bed = mul(root, scaled(1 + S.puff, 1 + S.puff * 1.4)),
    body = mul(
      root,
      mul(
        moved(0, -S.hop),
        mul(
          about(at(ROCKS_ABOUT), turned(S.rock)),
          scaled(1 + S.wide, 1 + S.tall),
        ),
      ),
    ),
    images: Placement[] = [],
    glows: Placement[] = [],
    lay = (key: string, piece: string, m: Affine, alpha = 1, tint?: number) => {
      if (alpha > 0.01) images.push({ ...place(key, piece, m, alpha), tint });
    },
    leaf = S.gilded ? GOLD_LEAF : undefined,
    /** A piece that changes with the chapter, crossing over from the last one. */
    changing = (key: string, piece: string, m: Affine) => {
      const { chapter, turned: k } = S;
      if (chapter > 1 && k < 1) lay(`${key}was`, `${piece}_${chapter - 1}`, m);
      lay(key, `${piece}_${chapter}`, m, chapter > 1 ? k : 1);
    },
    /** The cloud darkens, then heaps up into a storm. */
    layCloud = (key: string) => {
      const { chapter, turned: k } = S,
        dark = chapter === 1 ? 0 : chapter === 2 ? k : 1,
        storm = chapter === 3 ? k : 0;
      if (storm < 1) lay(key, `${key}_${view}_calm`, bed, 1, darkened(dark));
      lay(`${key}storm`, `${key}_${view}_storm`, bed, storm);
    },
    glow = (key: string, piece: string, p: Pt, r: number, alpha: number) => {
      if (alpha > 0.02)
        glows.push({
          ...place(key, piece, mul(moved(p.x, p.y), scaled(r / 32)), alpha),
          glow: true,
        });
    };

  // The cap turns about its horn; its bob swings from its tip.
  const { way, turn, slip } = S.cap,
    capAt = mul(
      body,
      mul(moved(0, slip * SIZE), about(at(BRIM), turned(turn))),
    ),
    bobAt = on(capAt, at(TIP[way])),
    layCloth = () => lay("cap", `cap_${view}_${way}`, capAt),
    layBob = () =>
      lay(
        "bob",
        "bob",
        mul(moved(bobAt.x, bobAt.y), turned((mirrored ? -1 : 1) * S.bob)),
      ),
    layCap = () => {
      if (bobIsBehind(view, way)) layBob();
      layCloth();
      if (!bobIsBehind(view, way)) layBob();
    };
  const hook = on(body, at(HOOK)),
    big = 1 + OPEN * S.open,
    // Plumb, however its horn tips.
    hung = mul(
      moved(hook.x, hook.y),
      mul(turned((mirrored ? -1 : 1) * S.lamp), scaled(mirrored ? -1 : 1, 1)),
    ),
    star = on(hung, { x: 0, y: CORD * SIZE * big });

  layCloud("cloudB");
  lay("moon", `moon_${view}`, body, 1, leaf);
  if (!fromBehind(view)) {
    lay("mouth", `mouth_${view}_${S.mouth}`, body);
    lay(
      "eyes",
      `eyes_${view}_${S.eyes}`,
      body,
      1,
      S.gilded ? GOLD_LIGHT : undefined,
    );
  }
  const capIsFar = view === 1 || view === 2 || view === 3;
  if (capIsFar) layCap();
  changing("netB", `net_${view}_far`, body);
  for (const dream of farFirst(view)) {
    const { m, alpha } = dreamAt(dream, S, at, body);
    lay(dream, `${dream}_${view}`, m, alpha);
  }
  changing("netF", `net_${view}_near`, body);
  if (NEAR_HORN[view]) lay("horn", `horn_${view}`, body, 1, leaf);
  if (!capIsFar) layCap();
  lay("lamp", `lamp_${view}`, mul(hung, scaled(big)));
  layCloud("cloudF");

  const brim = on(capAt, at(BRIM)),
    above = on(capAt, at(vec(BRIM.x + 1, BRIM.y + 24, 0)));
  const lips = on(body, at0(lipsAt(fromBehind(view) ? 0 : view))),
    /** On the cap's side, away from its lamp. */
    aside = mirrored === fromBehind(view) ? 1 : -1;
  const from = zedsFrom(view);
  if (S.snores > 0.02)
    for (let i = 0; i < 2; i++) {
      const u = (S.clock * 0.32 + i / 2 + 0.3) % 1;
      lay(
        `zed${i}`,
        "zed",
        // Up out of the hollow, between its horns.
        mul(
          moved(
            aside * (from.x + u * from.drift + Math.sin(u * 7) * 4),
            from.y - u * 50,
          ),
          mul(turned(0.12 - 0.3 * u), scaled(0.65 + u * 0.55)),
        ),
        S.snores * Math.sin(u * Math.PI) ** 0.7,
      );
    }
  if (S.stars > 0.02) {
    const over = on(body, at(vec(0, 262, 0)));
    for (let i = 0; i < 3; i++) {
      const a = S.clock * 2.6 + (i * Math.PI * 2) / 3;
      lay(
        `star${i}`,
        "star",
        mul(
          moved(over.x + Math.cos(a) * 38, over.y + Math.sin(a) * 9),
          turned(a * 0.5),
        ),
        S.stars,
      );
    }
  }
  if (S.chapter === 3 && S.fallen < 1) sparks(S, lay, root);
  glow("lampglow", "glow_gold", star, 30 + 22 * S.lit, 0.75 * clamp(S.lit));
  return {
    images,
    glows,
    head: on(body, at(vec(0, 128, 0))),
    eyes: fromBehind(view) ? [] : eyesIn(view).map((e) => on(body, at0(e.at))),
    tip: lips,
    trunk: brim,
    cap: {
      ...brim,
      brim: BRIM_HALF * SIZE,
      way: Math.atan2(above.y - brim.y, above.x - brim.x),
      side: Math.sign(brim.x) || 1,
    },
    net: on(body, at(vec(0, TIED.y - 6, 0))),
    heart: star,
    view,
    mirrored,
    expr: S.eyes,
    dim: S.dim,
  };
}
/** A point already on screen, in the model's units. */
const at0 = (p: Pt): Pt => ({ x: p.x * SIZE, y: p.y * SIZE });

const farFirst = (view: number) => {
  const deep = (d: Dream) => MOON_VIEWS[view].at(onNet(CAUGHT[d].u, 0)).z;
  return [...DREAMS].sort((a, b) => deep(a) - deep(b));
};
/** Where a dream is: in the net, out of it, or on its way home. */
function dreamAt(
  dream: Dream,
  S: MoonStance,
  at: (p: Vec) => Pt,
  body: Affine,
) {
  const { u, up, turn } = CAUGHT[dream],
    out = LOOSE[dream],
    n = DREAMS.indexOf(dream),
    late = n * 1.9,
    foot = onNet(u, 0),
    lies = on(body, at(vec(foot.x, foot.y + up, foot.z))),
    drifts = on(body, at(out.at)),
    stir = S.stir,
    x = lerp(lies.x, drifts.x, S.loose),
    y = lerp(lies.y, drifts.y, S.loose),
    swim = Math.sin(S.clock * 1.3 + late),
    facing = Math.sign(body[0]) || 1;
  return {
    m: mul(
      moved(
        x + S.home * out.home.x * facing + S.loose * swim * 5,
        y +
          S.home * out.home.y -
          (1 - S.loose) * stir * Math.max(0, swim) * 1.8 +
          S.loose * Math.cos(S.clock * 1.7 + late) * 4,
      ),
      mul(
        scaled(facing, 1),
        turned(
          lerp(turn + S.rock, out.turn, S.loose) * (1 - S.home * 0.7) +
            0.05 * stir * swim,
        ),
      ),
    ),
    alpha: 1 - clamp((S.home - 0.55) / 0.45),
  };
}
/** Small bolts under its storm, each fading in and out in its turn. */
const BOLTS: [x: number, y: number, k: number][] = [
  [-104, -30, 0.95],
  [106, -32, 1],
  [-52, -14, 0.7],
];
const EVERY = 2.4,
  LASTS = 0.7;
function sparks(
  S: MoonStance,
  lay: (key: string, piece: string, m: Affine, alpha?: number) => void,
  root: Affine,
) {
  BOLTS.forEach(([x, y, k], i) => {
    // Held still, one of them stays lit.
    const u = S.clock
        ? ((S.clock / EVERY + i / BOLTS.length) % 1) * EVERY
        : i
          ? LASTS
          : LASTS / 2,
      strong = Math.sin(clamp(u / LASTS) * Math.PI);
    lay(
      `bolt${i}`,
      "bolt",
      mul(root, mul(moved(x, y), scaled(k))),
      strong * S.turned * (1 - S.fallen),
    );
  });
}
