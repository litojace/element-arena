import { mixHex } from "../../champion-markings";
import type { Palette } from "../../creature-palette";
import { dot, flat, group, line } from "../kit";
import { sided } from "../limbs";
import { OVER_CLOTHES } from "../over-clothes";
import type {
  Layers,
  RedesignContext,
  RedesignView,
  Sleeve,
} from "../registry";
import { armIn, restingArm, type ArmRest } from "./arm-rest";
import { restingSleeves } from "./sleeve";
import {
  backTicks,
  ball,
  bodyCoat,
  sheen,
  stub,
  TODAY_FIGURE,
  torsoOver,
  underHead,
  type Figure,
  type Fur,
  type Kit,
} from "./soft";

/** The body every champion of direction A starts from: today's, softened. */
export const HEADS = {
  front:
    "M100 54Q125 54 136 70Q143 80 143 92Q143 108 129 117Q117 124 100 124Q83 124 71 117Q57 108 57 92Q57 80 64 70Q75 54 100 54Z",
  /** In profile with a short blunt muzzle, and with a flat round face. */
  muzzle:
    "M100 54Q122 54 133 70Q140 80 139 93Q138 108 125 116Q113 123 96 123Q78 123 66 118Q54 115 52 107Q51 101 57 97Q56 82 65 70Q77 54 100 54Z",
  round:
    "M99 54Q122 54 133 70Q140 80 139 93Q138 108 125 116Q113 123 96 123Q77 123 66 115Q56 107 56 93Q56 80 65 70Q77 54 99 54Z",
} as const;

/**
 * Where a tall ear closes, deep behind the figure's head: the rig sways the
 * ears on their own, and a base cut at the head's edge would show its cut.
 */
export const EAR_ROOT = "L124 88L112 84Z";

/** A coat from a palette: creamy where the light lands, never gray in shade. */
export const furOf = (p: Palette, lift = 0.36): Fur => ({
  lit: mixHex(p.light, p.mid, 0.15),
  coat: mixHex(p.mid, p.light, lift),
  mid: p.mid,
  deep: mixHex(p.mid, p.dark, 0.26),
  ink: p.dark,
});

/** A head: its coat, a shaded chin, what is drawn on it, a sheen on top. */
export const headFrom = (
  k: Kit,
  fur: Fur,
  outline: string,
  [x, y]: readonly [number, number],
  marks: string,
) =>
  k.form(
    outline,
    ball(k, "head", fur, [x, y, 46]),
    flat("M44 108Q100 142 156 108V134H44Z", fur.deep, 0.28) +
      marks +
      sheen(k, "sheen", [81, y - 25, 18, 9]),
  );
/** The same from one of the outlines the cast shares. */
export const headOf = (
  k: Kit,
  fur: Fur,
  shape: keyof typeof HEADS,
  marks: string,
) => headFrom(k, fur, HEADS[shape], [shape === "front" ? 100 : 96, 90], marks);
/** A wet nose: dark, round, with the light on top of it. */
export const glossyNose = (
  k: Kit,
  [x, y, rx, ry]: readonly [number, number, number, number],
  color: string,
) =>
  k.form(
    `M${x - rx} ${y - ry * 0.25}Q${x - rx} ${y - ry} ${x} ${y - ry}Q${x + rx} ${y - ry} ${x + rx} ${y - ry * 0.25}Q${x + rx * 0.7} ${y + ry} ${x} ${y + ry}Q${x - rx * 0.7} ${y + ry} ${x - rx} ${y - ry * 0.25}Z`,
    k.linear(
      "nose",
      [0, y - ry, 0, y + ry],
      [
        [0, mixHex(color, "#ffffff", 0.3)],
        [0.45, color],
        [1, mixHex(color, "#000000", 0.25)],
      ],
    ),
    dot(x - rx * 0.3, y - ry * 0.5, rx * 0.38, ry * 0.26, "#ffffff", 0.8),
  );
/** Digging claws, ivory with a dark edge, along the strokes of `d`. */
export const claws = (d: string, ink: string, width = 2.8) =>
  line(d, ink, width + 3) + line(d, "#fff3d8", width);
/** Fur strokes down the back of a head. */
export const napeTicks = (color: string) =>
  line(
    "M88 70q1 5 0 8M100 67v9M112 70q-1 5 0 8M94 86q.6 4 0 7M106 86q-.6 4 0 7",
    color,
    2,
    0.36,
  );

/**
 * A thing in the hand: its art and how the hand turns it. The art holds no
 * group of its own, since the game takes a held piece off up to the first
 * closing tag when a skin hands the champion something else (SkinArt.heldOff).
 */
export interface Held {
  art: string;
  /** Its head, when a skin's own piece can cover it (SkinArt.weapon.covered). */
  head?: string;
  transform?: string;
  /** How the arm at rest and what it holds go together; the arm lies over it. */
  closed?: (parts: { arm: string; held: string }) => string;
}
export interface BodyDesign {
  fur: Fur;
  /** Another coat for hands and feet. */
  limbs?: Fur;
  belly: string;
  /** Another outline than the shared body's (soft.ts, NECKED). */
  torso?: Figure["body"];
  /** Drawn on the coat, inside its edge: from the front, side and back. */
  marks?: Partial<Record<RedesignView, string>>;
  /** Slung across the torso: over its coat and shade, under the arms. */
  slung?: string;
  /** Held in the hand on the viewer's right; the arm reaches out for it (ArmRest.hold). */
  held?: Held;
  /** Worn on the arms, over them. */
  onArm?: Partial<Record<"left" | "right" | "side" | "far", string>>;
  /** Under the arms: claws of its own that grow from their ends. */
  underArm?: Partial<Record<"left" | "right" | "side", string>>;
  /** Grown on both shoulders, over the arms and what it wears (not in profile). */
  onShoulders?: string;
  /** A costume's sleeves, under what is worn on the arms. */
  sleeve?: Sleeve | null;
  /** Bare arms out of a garment of this cloth (RedesignContext.sleeveless). */
  sleeveless?: string | null;
  /** How its arms rest; left out, they lie folded on the belly. */
  rest?: ArmRest;
}
/** Body, limbs and what they hold, for one view. */
export function bodyOf(
  k: Kit,
  dir: RedesignView,
  {
    fur,
    limbs = fur,
    belly,
    torso: body = TODAY_FIGURE.body,
    marks = {},
    slung = "",
    held,
    onArm = {},
    underArm = {},
    onShoulders = "",
    sleeve,
    sleeveless,
    rest,
  }: BodyDesign,
): Layers {
  const { arm, foot } = TODAY_FIGURE;
  const coat = k.linear(
    "arm",
    [0, 118, 0, 158],
    [
      [0, limbs.mid],
      [0.5, limbs.coat],
      [1, limbs.mid],
    ],
  );
  const folded = (edge: string) =>
    k.form(`${edge}Z`, coat, "", { outline: edge });
  /** Its own pose, if it has one. */
  const pose = (name: "armL" | "armR") =>
    !(held && name === "armR")
      ? rest && armIn(rest, dir, name === "armL")
      : dir === "left"
        ? rest?.holdSide
        : rest?.hold;
  /** One arm with its sleeve: in its own pose, or folded along `edge`. */
  const limb = (edge: string, name: "armL" | "armR") => {
    const own = pose(name);
    if (own)
      return restingArm(k, dir, limbs, own, name, { sleeve, sleeveless });
    const bare = folded(edge);
    return sleeve
      ? restingSleeves(k, dir, sleeve, { [name]: bare })[name]!
      : bare;
  };
  const inHand = held
    ? group(
        `<g data-held="1">${held.art}</g>` +
          (held.head ? `<g data-held="head">${held.head}</g>` : ""),
        held.transform ?? "",
      )
    : "";
  const holding = (arm: string) =>
    held?.closed?.({ arm, held: inHand }) ?? inHand + arm;
  const shade = underHead(k, fur.deep);
  if (dir === "left")
    return {
      legL: stub(k, limbs, 100 - foot.out + 5, foot.half),
      legR: stub(k, limbs, 100 + foot.out - 5, foot.half),
      body: k.form(
        body.side,
        bodyCoat(k, fur, dir),
        dot(80, 149, 16, 22, belly, 0.95) + (marks.left ?? "") + shade + slung,
      ),
      ...(rest?.far && {
        armL:
          restingArm(k, dir, limbs, rest.far, "armL", { sleeve, sleeveless }) +
          (onArm.far ?? ""),
      }),
      armR:
        holding((underArm.side ?? "") + limb(arm.side, "armR")) +
        (onArm.side ?? ""),
    };
  const onFront =
    (dir === "up"
      ? (marks.up ?? backTicks(fur.deep))
      : dot(100, 151, 22, 21, belly, 0.95) + (marks.down ?? "")) +
    shade +
    slung;
  return {
    legL: stub(k, limbs, 100 - foot.out, foot.half),
    legR: stub(k, limbs, 100 + foot.out, foot.half),
    body:
      (rest
        ? torsoOver(k, dir, fur, body, onFront)
        : k.form(body.front, bodyCoat(k, fur, dir), onFront)) +
      (onShoulders && `<g ${OVER_CLOTHES}>${onShoulders}</g>`),
    armL:
      (underArm.left ?? "") +
      limb(sided(-1)(arm.front), "armL") +
      (onArm.left ?? ""),
    armR:
      holding((underArm.right ?? "") + limb(arm.front, "armR")) +
      (onArm.right ?? ""),
  };
}

/**
 * That body with a belt on. An arm that hangs over the belt has it go with the
 * body: always in profile, and from the front where both arms hang. A costume
 * that takes the scarf off takes it too.
 */
export const belted = (
  body: Layers,
  belt: string,
  {
    dir,
    replaced,
    armsHang = false,
  }: Pick<RedesignContext, "dir" | "replaced"> & { armsHang?: boolean },
): Layers =>
  dir === "left" || armsHang
    ? { ...body, body: body.body + (replaced.includes("scarf") ? "" : belt) }
    : { ...body, scarf: belt };

/** A fluffy collar in soft locks, over the neck: worn as the scarf. */
const COLLAR = {
  front:
    "M69 115Q100 106 131 115Q141 121 134 127Q134 134 124 132Q120 140 110 135Q100 142 90 135Q80 140 76 132Q66 134 66 127Q59 121 69 115Z",
  side: "M74 115Q101 107 127 115Q136 121 130 127Q129 134 120 132Q115 139 106 135Q97 141 88 135Q79 138 76 131Q68 131 69 125Q66 119 74 115Z",
};
export const collar = (
  k: Kit,
  dir: RedesignView,
  [lit, shade]: readonly [string, string],
  worn = "",
) => {
  const d = dir === "left" ? COLLAR.side : COLLAR.front;
  return k.form(
    d,
    k.linear(
      "collar",
      [0, 110, 0, 140],
      [
        [0, shade],
        [0.4, lit],
        [0.8, lit],
        [1, shade],
      ],
    ),
    line(
      "M80 129q2.6 3.6 6 4M94 131q3 4 7 4M112 131q3.6 2 7-1",
      shade,
      2,
      0.8,
    ) + worn,
  );
};
