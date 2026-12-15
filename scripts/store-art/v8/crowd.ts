/**
 * The crowd of the v8 store art, in the pit below the stage. It stands
 * between us and the singers, so it is the biggest thing in the picture:
 * backs of heads and shoulders, paws up with glow sticks, the frame's
 * bottom edge cutting it off as a photograph from the back of the hall
 * would. Everyone is seen from behind. Who stands where is a list, from the
 * middle outwards, so the narrower search art keeps the middle of the same
 * crowd; no one is cut by the sides.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { EL, GOLD, INK, fig, mix } from "../v7/kit";
import type { Fig } from "../v7/kit";
import { token } from "../../app-store/compose";
import { at, type Frame } from "./kit";
import { both, inPaw, noGroundShadow, reach } from "./perform";
import { glowStick } from "./props";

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
  { size: 0.8, heads: 0.2, spacing: 0.5, lit: 1, z: 12 },
  { size: 1.02, heads: 0.3, spacing: 0.64, lit: 0.9, z: 14 },
  { size: 1.28, heads: 0.47, spacing: 0.84, lit: 0.74, z: 16 },
];
/** From behind, how far a champion reaches to each side of its middle, as a share of its height. */
const BACK_REACH = 0.5;
/** A glow stick, in art units: long enough to stand up past its holder's head, over the row behind. */
const STICK = { length: 76, thick: 6 };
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

/** The crowd, lit from the stage ahead of it. */
export function crowd(fr: Frame, spill: string) {
  const { S } = fr;
  const parts: string[] = [];
  /** How many of a row stand whole across this canvas. */
  const fits = (fans: Fan[], r: Row) =>
    Math.min(
      fans.length,
      Math.floor((fr.W / S - 2 * r.size * BACK_REACH) / r.spacing) + 1,
    );
  const row = (fans: Fan[], r: Row, count: number) => {
    const h = r.size * S;
    // The list runs from the middle out, so a narrow canvas keeps its start.
    const places = Array.from(
      { length: count },
      (_, k) => (k - (count - 1) / 2) * r.spacing,
    ).sort((a, b) => Math.abs(a) - Math.abs(b) || a - b);
    places.forEach((x, i) => {
      const fan = fans[i];
      // A head's top is about 0.9 of the figure above its feet.
      const p = at(fr, x, -r.heads - r.size * 0.9);
      const skin = fan.skin ? { skin: `${fan.champion}-${fan.skin}` } : null;
      // A glow stick is held: the arm on that side reaches up and out, and
      // the stick comes out of its paw.
      const side = x < 0 ? -1 : 1;
      const arm = side < 0 ? STICK_ARM.left : STICK_ARM.right;
      const grip = fan.stick
        ? reach(fan.champion, arm, "up", { x: 100 + side * 40, y: 104 }, skin)
        : null;
      const look: Fig = {
        ...p,
        h,
        dir: "up",
        mood: "happy",
        // Only the arm with the stick is raised: a paw swung out with nothing
        // in it stands off the body from behind.
        pose: grip ? { [arm]: grip.turn } : undefined,
        look: skin,
        tweak: grip
          ? both(
              noGroundShadow,
              inPaw(
                arm,
                glowStick(
                  grip.paw.x,
                  grip.paw.y + 5,
                  STICK.length,
                  STICK.thick,
                  side * 9,
                  fan.stick!,
                ),
              ),
            )
          : noGroundShadow,
        // The stage's spill on heads and shoulders.
        edge: "rim",
        light: mix(spill, 70, INK),
        filter: `brightness(${r.lit})`,
        shadow: false,
        z: r.z,
      };
      parts.push(fig(fan.champion, look));
    });
  };
  // Each row takes all it can, one fewer if it would line up with the row
  // behind it, so its heads fall between that row's shoulders.
  let behind = -1;
  ROWS.forEach((r, k) => {
    const most = fits(FANS[k], r);
    const count = behind >= 0 && most % 2 === behind % 2 ? most - 1 : most;
    row(FANS[k], r, count);
    behind = count;
  });
  return parts.join("");
}
