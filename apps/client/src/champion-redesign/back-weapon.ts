import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import { group } from "./kit";
import { redesignOf, type RedesignView } from "./registry";

type Point = readonly [x: number, y: number];
/** A weapon by the middle of its grip and its far end. */
export interface WeaponLine {
  grip: Point;
  tip: Point;
}
/**
 * A weapon worn on the back, on the layer behind the body ("backpiece"), in
 * the finished picture's units and facing left for the side. A strike's paw
 * takes it from there (animation/drawn-weapon.ts).
 */
export interface BackWeapon {
  /** The hilt out over the shoulder, the tip past the other hip. */
  worn: Record<RedesignView, WeaponLine>;
  /** What a skin carries there on a pole instead: its head up. */
  pole: Record<RedesignView, WeaponLine>;
  /**
   * How far above the arm that holds it out its tip points (degrees): side on
   * it stays below the face.
   */
  raise: Record<RedesignView, number>;
}

/** The layer it is drawn on. */
export const BACK_WEAPON_LAYER = "backpiece" as const;

/** Where a champion's weapon lies on its back in this view, if it wears one. */
export function wornWeapon(
  id: CharacterId,
  dir: Facing,
  on: "worn" | "pole" = "worn",
): WeaponLine | undefined {
  const line = redesignOf(id)?.backWeapon?.[on][dir === "right" ? "left" : dir];
  if (!line || dir !== "right") return line;
  const across = ([x, y]: Point) => [200 - x, y] as const;
  return { grip: across(line.grip), tip: across(line.tip) };
}

const along = ({ grip, tip }: WeaponLine) => ({
  length: Math.hypot(tip[0] - grip[0], tip[1] - grip[1]),
  turn: (Math.atan2(tip[1] - grip[1], tip[0] - grip[0]) * 180) / Math.PI,
});
/** Art drawn along one line, laid along another: moved, turned and sized. */
export function laidAlong(art: string, drawn: WeaponLine, to: WeaponLine) {
  const [was, now] = [along(drawn), along(to)];
  return group(
    art,
    `translate(${to.grip.join(" ")}) rotate(${(now.turn - was.turn).toFixed(1)}) scale(${(now.length / was.length).toFixed(3)}) translate(${drawn.grip.map((v) => -v).join(" ")})`,
  );
}

/** The game draws the parts of a body at this size about its feet (FRAME). */
const FRAMED = 0.86;
/** A point of the finished picture in the body's own art units. */
export const unframed = ([x, y]: Point) =>
  [100 + (x - 100) / FRAMED, 172 - (172 - y) / FRAMED] as const;
