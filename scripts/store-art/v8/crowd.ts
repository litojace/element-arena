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
/** The row by the stage, then the row nearest us: nearer is bigger and darker. */
const FAR: Row = {
  size: 1.0,
  heads: 0.16,
  spacing: 0.72,
  lit: 0.95,
  z: 12,
};
const NEAR: Row = {
  size: 1.2,
  heads: 0.42,
  spacing: 0.9,
  lit: 0.72,
  z: 15,
};
/** From behind, how far a champion reaches to each side of its middle, as a share of its height. */
const BACK_REACH = 0.5;
/** From behind, a champion's arm on our left and on our right. */
const STICK_ARM = { left: "armL", right: "armR" } as const;

type Fan = {
  champion: CharacterId;
  skin?: string;
  stick?: string;
};
/** Each row from the middle out: left, right, left, right. */
const FAR_FANS: Fan[] = [
  { champion: "astrabun", skin: "starlight-idol", stick: EL("psychic") },
  { champion: "pangrove", stick: EL("nature") },
  { champion: "auralynx", skin: "starlight-idol", stick: EL("aura") },
  { champion: "sunbara", skin: "neon-campus" },
  { champion: "glacelle", stick: EL("water") },
  { champion: "wombolder", stick: GOLD },
  { champion: "terradon", skin: "starlight-idol", stick: GOLD },
];
const NEAR_FANS: Fan[] = [
  { champion: "mossloth", stick: EL("nature") },
  { champion: "coilemur", skin: "starlight-idol", stick: token("hot") },
  { champion: "pyranda", stick: EL("fire") },
  { champion: "halcyra", skin: "neon-campus", stick: EL("fire") },
  { champion: "shadopus", stick: EL("shadow") },
  { champion: "duskveil", skin: "starlight-idol", stick: EL("psychic") },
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
        ? reach(fan.champion, arm, "up", { x: 100 + side * 44, y: 108 }, skin)
        : null;
      const look: Fig = {
        ...p,
        h,
        dir: "up",
        mood: "happy",
        pose: { armL: 120, armR: -120, ...(grip ? { [arm]: grip.turn } : {}) },
        look: skin,
        tweak: grip
          ? both(
              noGroundShadow,
              inPaw(
                arm,
                glowStick(
                  grip.paw.x,
                  grip.paw.y + 5,
                  40,
                  side * 16,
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
  // The far row takes all it can; the near row one fewer if it would line up
  // with it, so its heads fall between the far row's shoulders.
  const far = fits(FAR_FANS, FAR);
  const near = fits(NEAR_FANS, NEAR);
  row(FAR_FANS, FAR, far);
  row(NEAR_FANS, NEAR, near % 2 === far % 2 ? near - 1 : near);
  return parts.join("");
}
