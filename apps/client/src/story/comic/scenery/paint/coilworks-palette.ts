/**
 * Coilworks' colours and light (chapter 7): a town of brick, steel and
 * copper at night, lit by the storm over it. Two lights, never one: blue
 * lightning in the west (left), yellow in the east (right), so every form's
 * left edge is cold and its right edge warm (coilworks-form.ts). Art, not
 * interface: the colour rules for buttons don't reach into a painting.
 */
import { hex, type RGB } from "./brush";

export const COIL = {
  // The storm's two lights, their glow and their core.
  west: hex("#4f86ff"),
  westCore: hex("#bfdcff"),
  east: hex("#ffc53d"),
  eastCore: hex("#fff0b8"),
  /** What night turns every colour toward, near and far. */
  night: hex("#0d1024"),
  haze: hex("#414668"),
  // Walls.
  slate: hex("#565b7c"),
  plum: hex("#6b4f70"),
  rust: hex("#8a5650"),
  teal: hex("#4a7078"),
  stucco: hex("#8d88a4"),
  mortar: hex("#2a2b42"),
  // Roofs and metal.
  copper: hex("#c07a48"),
  copperLit: hex("#f0b07a"),
  copperDeep: hex("#6a3a26"),
  verdigris: hex("#5f9a8a"),
  steel: hex("#66738c"),
  steelLit: hex("#a3b1c8"),
  steelDeep: hex("#2b3246"),
  iron: hex("#383d54"),
  hazard: hex("#d8a93a"),
  hazardDark: hex("#23232e"),
  porcelain: hex("#d8d4de"),
  // Glass: lit from within, or dark with the sky in it.
  glassCore: hex("#fff2c8"),
  glassLit: hex("#ffb657"),
  glassDark: hex("#1c2140"),
  // The ground: wet setts and packed cinders.
  street: hex("#3c4160"),
  streetLit: hex("#6a7196"),
  cinder: hex("#33344e"),
  // Things people own.
  wood: hex("#7c5a4a"),
  woodLit: hex("#b0846a"),
  woodDeep: hex("#3c2a30"),
  cream: hex("#e9dfd0"),
  tram: hex("#b8493f"),
  tramCream: hex("#efe0c2"),
} satisfies Record<string, RGB>;

/** Which half of the town has power: one, the other, or (after) both. */
export type Power = "west" | "east" | "both" | "none";
export const powered = (power: Power, side: "west" | "east") =>
  power === "both" || power === side;

/** How strongly each of the storm's lights reaches a form, 0..1. */
export interface StormLight {
  west: number;
  east: number;
}
export const STORM: StormLight = { west: 1, east: 1 };
