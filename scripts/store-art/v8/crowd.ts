/**
 * The crowd of the v8 store art, in the pit below the stage. It stands
 * between us and the singers, so it is the biggest thing in the picture:
 * backs of heads and shoulders, paws up with glow sticks, the frame's
 * bottom edge cutting it off as a photograph from the back of the hall
 * would, and running off both sides. Everyone is seen from behind, and
 * everyone cheers. Who stands where is a list, from the middle outwards, so
 * the narrower search art keeps the middle of the same crowd.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { EL, GOLD, INK, fig, mix } from "../v7/kit";
import type { Fig } from "../v7/kit";
import { token } from "../../app-store/compose";
import { at, type Frame } from "./kit";
import { artPoint, noGroundShadow, reach } from "./perform";
import { neonSticks, type Neon } from "./props";

type Row = {
  /** Every champion's height in this row, in safe heights (the singers are 0.84 to 0.97). */
  size: number;
  /** How far under the stage's ground the top of a head comes, in safe heights. */
  heads: number;
  /** Shoulder to shoulder, in safe heights. */
  spacing: number;
  /** How much of the stage's light reaches this row. */
  lit: number;
  z: number;
};
/**
 * Three rows, from the one by the stage to the one nearest us: nearer is
 * bigger, lower in the frame and darker, and each stands close enough to
 * hide part of its neighbours and of the row behind.
 */
const ROWS: Row[] = [
  { size: 0.8, heads: 0.2, spacing: 0.56, lit: 1, z: 12 },
  { size: 1.02, heads: 0.26, spacing: 0.74, lit: 0.92, z: 14 },
  { size: 1.28, heads: 0.32, spacing: 1.02, lit: 0.84, z: 16 },
];
/** A glow stick, in art units: long enough to stand up past its holder's head, over the row behind. */
const STICK = { length: 118, thick: 7.5 };
/** From behind, a champion's arm on our left and on our right. */
const STICK_ARM = { left: "armL", right: "armR" } as const;

type Fan = { champion: CharacterId; skin?: string; stick?: string };
/**
 * Who is in each row, from its middle out: left, right, left, right. Fans
 * come dressed up, and more than one player brings the same champion.
 */
const FANS: Fan[][] = [
  [
    { champion: "astrabun", skin: "starlight-idol", stick: EL("psychic") },
    { champion: "pangrove", stick: EL("nature") },
    { champion: "auralynx", skin: "neon-campus", stick: EL("aura") },
    { champion: "sunbara", skin: "rainy-day" },
    { champion: "glacelle", skin: "starlight-idol", stick: EL("water") },
    { champion: "wombolder", stick: GOLD },
    { champion: "terradon", skin: "neon-campus" },
    { champion: "pyranda", skin: "wayfarer", stick: EL("fire") },
    { champion: "halcyra", stick: token("hot") },
    { champion: "mossloth", skin: "starlight-idol", stick: EL("nature") },
  ],
  [
    { champion: "coilemur", skin: "starlight-idol", stick: token("hot") },
    { champion: "shadopus", skin: "neon-campus", stick: EL("shadow") },
    { champion: "duskveil", skin: "starlight-idol", stick: EL("psychic") },
    { champion: "sunbara", skin: "neon-campus", stick: GOLD },
    { champion: "auralynx", skin: "starlight-idol" },
    { champion: "pangrove", skin: "rainy-day", stick: EL("water") },
    { champion: "terradon", skin: "starlight-idol", stick: GOLD },
    { champion: "glacelle", skin: "wayfarer", stick: EL("aura") },
  ],
  [
    { champion: "mossloth", stick: EL("nature") },
    { champion: "pyranda", stick: EL("fire") },
    { champion: "halcyra", skin: "neon-campus", stick: EL("fire") },
    { champion: "wombolder", skin: "starlight-idol", stick: GOLD },
    { champion: "astrabun", skin: "neon-campus", stick: EL("psychic") },
    { champion: "coilemur", stick: token("hot") },
  ],
];

/**
 * How a fan cheers, by its place in the row, so the crowd moves: it leans,
 * tips its head, hops (safe heights off the ground), and one in three
 * waves a stick in each paw.
 */
const CHEERS = [
  { lean: -7, head: 6, hop: 0.05 },
  { lean: 5, head: -8, hop: 0 },
  { lean: 0, head: 0, hop: 0.09 },
  { lean: 8, head: -5, hop: 0.02 },
  { lean: -4, head: 9, hop: 0 },
];

/** The crowd, lit from the stage ahead of it. */
export function crowd(fr: Frame, spill: string) {
  const { S } = fr;
  const parts: string[] = [];
  const row = (fans: Fan[], r: Row, shift: number) => {
    const neon: Neon[] = [];
    const h = r.size * S;
    // Enough to run off both sides of the canvas, as a full hall would;
    // every other row stands half a step aside, between the shoulders of
    // the row behind. The list runs from the middle out, so a narrow canvas
    // keeps its start, and past its end the same fans come round again.
    const count = Math.ceil(fr.W / S / r.spacing) + 2;
    const places = Array.from(
      { length: count },
      (_, k) => (k - (count - 1) / 2 + shift) * r.spacing,
    ).sort((a, b) => Math.abs(a) - Math.abs(b) || a - b);
    places.forEach((x, i) => {
      const fan = fans[i % fans.length];
      const cheer = CHEERS[(i + r.z) % CHEERS.length];
      // A head's top is about 0.9 of the figure above its feet.
      const p = at(fr, x, -r.heads - r.size * 0.9 + cheer.hop);
      const skin = fan.skin ? { skin: `${fan.champion}-${fan.skin}` } : null;
      // A glow stick is held: the arm on that side reaches up and out, and
      // the stick comes out of its paw, tipped away from its holder's head.
      // Only an arm with a stick is raised: an empty paw swung out stands
      // off the body from behind.
      const near = x < 0 ? -1 : 1;
      // Every other fan holds one; one in six waves two.
      const sides =
        !fan.stick || i % 2 ? [] : i % 6 === 0 ? [near, -near] : [near];
      const grips = sides.map((side) => {
        const arm = side < 0 ? STICK_ARM.left : STICK_ARM.right;
        const grip = reach(
          fan.champion,
          arm,
          "up",
          { x: 100 + side * 46, y: 108 },
          skin,
        );
        return { arm, grip, side };
      });
      const look: Fig = {
        ...p,
        h,
        dir: "up",
        mood: "happy",
        rot: cheer.lean,
        pose: {
          head: cheer.head,
          ...Object.fromEntries(grips.map((g) => [g.arm, g.grip.turn])),
        },
        look: skin,
        tweak: noGroundShadow,
        whole: true,
        // The stage's spill on heads and shoulders.
        edge: "rim",
        light: mix(spill, 70, INK),
        filter: `brightness(${r.lit})`,
        shadow: false,
        z: r.z,
      };
      parts.push(fig(fan.champion, look));
      // The stick stands in the raised paw, behind its holder's own head
      // and in front of the row behind.
      grips.forEach((g) => {
        const paw = artPoint(look, g.grip.paw.x, g.grip.paw.y);
        const u = h / 202;
        neon.push({
          x: paw.x,
          y: paw.y + 6 * u,
          len: STICK.length * u,
          thick: STICK.thick * u,
          tilt: cheer.lean + g.side * 20,
          colour: fan.stick!,
        });
      });
    });
    if (!neon.length) return;
    // Light over the rows behind and the stage, under this row's own heads.
    const lit = neonSticks(`neon${r.z}`, neon);
    const layer = (body: string, blend: string) =>
      `<svg width="${fr.W}" height="${fr.H}" style="position:absolute;inset:0;z-index:${r.z - 1};overflow:visible;${blend}">${body}</svg>`;
    parts.push(layer(lit.glow, "mix-blend-mode:screen;"), layer(lit.tubes, ""));
  };
  ROWS.forEach((r, k) => row(FANS[k], r, k % 2 ? 0.5 : 0));
  return parts.join("");
}
